import { useState } from 'react'
import { Link } from 'react-router-dom'
import Stepper from '../components/onboarding/Stepper'
import ApplicationStatusCard from '../components/onboarding/ApplicationStatusCard'
import PageHeader from '../components/ui/PageHeader'
import {
  CardApplication,
  EKycResult,
  EligibilityAnswers,
  OnboardingStep,
} from '../services/onboarding/types'
import { evaluateEligibility } from '../services/onboarding/eligibility'
import { recommendCardFor } from '../services/onboarding/recommendation'
import { verifyEKyc } from '../services/onboarding/ekycMock'
import { OnboardingService } from '../services/onboarding/OnboardingService'
import './Onboarding.scss'

const readAsDataUrl = (file?: File): Promise<string | undefined> =>
  new Promise((resolve) => {
    if (!file) return resolve(undefined)
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => resolve(undefined)
    reader.readAsDataURL(file)
  })

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="onboarding-field">
    <label>{label}</label>
    {children}
  </div>
)

const Onboarding = () => {
  const [app, setApp] = useState<CardApplication>(() => {
    const latest = OnboardingService.latest()
    return latest && latest.status === 'draft' ? latest : OnboardingService.createApplication()
  })
  const [maxVisited, setMaxVisited] = useState<OnboardingStep>(app.step)
  const [submitted, setSubmitted] = useState(false)
  const [verifying, setVerifying] = useState(false)

  const persist = (patch: Partial<CardApplication>) => {
    const next = OnboardingService.save(app.refId, patch)
    setApp(next)
    return next
  }

  const goTo = (step: OnboardingStep) => {
    setApp((prev) => ({ ...prev, step }))
    setMaxVisited((prev) => Math.max(prev, step) as OnboardingStep)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // ----- Step 0: Eligibility -----
  const [age, setAge] = useState(25)
  const [employment, setEmployment] = useState<EligibilityAnswers['employment']>('employed')
  const [income, setIncome] = useState(70000)
  const [hasNid, setHasNid] = useState(true)

  const runEligibility = () => {
    const answers: EligibilityAnswers = { age, employment, monthlyIncome: income, hasNid }
    const result = evaluateEligibility(answers)
    if (result.eligible) {
      persist({ answers, eligibility: result, step: 1 })
      setMaxVisited(1)
      goTo(1)
    } else {
      setApp((prev) => ({ ...prev, eligibility: result }))
    }
  }

  // ----- Step 1: Recommendation -----
  const recommendation = app.answers ? recommendCardFor(app.answers) : undefined

  // ----- Step 2: Information -----
  const [info, setInfo] = useState(app.info ?? {
    fullName: '', email: '', phone: '', nid: '', address: '', employer: '',
  })

  const saveInfo = () => {
    if (!info.fullName.trim() || !info.phone.trim() || !info.nid.trim()) return
    persist({ info, step: 3 })
    goTo(3)
  }

  // ----- Step 3: e-KYC -----
  const [nidFront, setNidFront] = useState<string | undefined>(undefined)
  const [selfie, setSelfie] = useState<string | undefined>(undefined)
  const [kycResult, setKycResult] = useState<EKycResult | undefined>(app.ekyc)

  const runKyc = async () => {
    if (!app.info) return
    setVerifying(true)
    const result = await verifyEKyc({ nidNumber: app.info.nid, nidFront, selfie })
    setKycResult(result)
    setVerifying(false)
    persist({ ekyc: result })
  }

  // ----- Step 4: Review & submit -----
  const handleSubmit = () => {
    OnboardingService.submit(app.refId)
    setSubmitted(true)
  }

  if (submitted || (app.status !== 'draft')) {
    return (
      <div className="onboarding">
        <div className="container">
          <div className="onboarding__done">
            <PageHeader
              title="Application submitted"
              badge="Card Onboarding"
              subtitle="Your application has been received. Save your reference number to track progress."
            />
            <ApplicationStatusCard
              app={OnboardingService.get(app.refId) ?? app}
              onAdvance={() => {
                const next = OnboardingService.advanceOnce(app.refId)
                setApp(next)
              }}
            />
            <div className="onboarding__done-actions">
              <Link to={`/onboarding/track?ref=${app.refId}`} className="button onboarding__track-link">
                Open tracking page
              </Link>
              <Link to="/onboarding/?new=1" className="button onboarding__ghost">
                Start a new application
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="onboarding">
      <div className="container">
        <PageHeader
          title="Digital credit-card onboarding"
          badge="Public journey"
          subtitle="A guided journey: eligibility → recommendation → your information → e-KYC → submit & track. e-KYC and status updates are mocked for this demo."
        />

        <Stepper current={app.step} maxVisited={maxVisited} onChange={goTo} />

        <div className="onboarding__body">
          {app.step === 0 && (
            <div className="onboarding-step">
              <div className="onboarding-step__icon">
                <i className="pi pi-check-circle" aria-hidden="true" />
              </div>
              <h3 className="onboarding-step__title">Check your eligibility</h3>
              <div className="onboarding-step__form">
                <Field label="Age">
                  <input type="number" min={18} max={80} value={age} onChange={(e) => setAge(Number(e.target.value))} />
                </Field>
                <Field label="Employment">
                  <select value={employment} onChange={(e) => setEmployment(e.target.value as EligibilityAnswers['employment'])}>
                    <option value="employed">Employed</option>
                    <option value="selfEmployed">Self-employed</option>
                    <option value="student">Student</option>
                    <option value="unemployed">Unemployed</option>
                  </select>
                </Field>
                <Field label="Monthly income (BDT)">
                  <input type="number" min={0} step={5000} value={income} onChange={(e) => setIncome(Number(e.target.value))} />
                </Field>
                <label className="onboarding-check">
                  <input type="checkbox" checked={hasNid} onChange={(e) => setHasNid(e.target.checked)} />
                  I have a valid Bangladeshi National ID (NID)
                </label>
              </div>

              {app.eligibility && !app.eligibility.eligible && (
                <div className="onboarding-step__error" role="alert">
                  <strong>Not eligible at the moment:</strong>
                  <ul>{app.eligibility.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
                </div>
              )}

              <div className="onboarding-step__nav">
                <button type="button" className="button" onClick={runEligibility}>
                  Check eligibility
                </button>
              </div>
            </div>
          )}

          {app.step === 1 && recommendation && (
            <div className="onboarding-step">
              <div className="onboarding-step__icon">
                <i className="pi pi-star" aria-hidden="true" />
              </div>
              <h3 className="onboarding-step__title">Your recommended card</h3>
              <div className="onboarding-rec">
                <h4>{recommendation.cardName}</h4>
                <p>{recommendation.summary}</p>
                <ul>
                  {recommendation.highlights.map((h) => <li key={h}>{h}</li>)}
                </ul>
              </div>
              <div className="onboarding-step__nav">
                <button type="button" className="button" onClick={() => goTo(2)}>Continue</button>
              </div>
            </div>
          )}

          {app.step === 2 && (
            <div className="onboarding-step">
              <div className="onboarding-step__icon">
                <i className="pi pi-user" aria-hidden="true" />
              </div>
              <h3 className="onboarding-step__title">Your information</h3>
              <div className="onboarding-step__form">
                <Field label="Full name">
                  <input value={info.fullName} onChange={(e) => setInfo({ ...info, fullName: e.target.value })} placeholder="As on NID" />
                </Field>
                <Field label="Email">
                  <input type="email" value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} placeholder="you@example.com" />
                </Field>
                <Field label="Mobile number">
                  <input value={info.phone} onChange={(e) => setInfo({ ...info, phone: e.target.value })} placeholder="01XXXXXXXXX" />
                </Field>
                <Field label="NID number">
                  <input value={info.nid} onChange={(e) => setInfo({ ...info, nid: e.target.value })} placeholder="10–17 digits" />
                </Field>
                <Field label="Address">
                  <input value={info.address} onChange={(e) => setInfo({ ...info, address: e.target.value })} />
                </Field>
                <Field label="Employer (if any)">
                  <input value={info.employer} onChange={(e) => setInfo({ ...info, employer: e.target.value })} />
                </Field>
              </div>
              <div className="onboarding-step__nav">
                <button type="button" className="button" onClick={saveInfo}>Continue</button>
              </div>
            </div>
          )}

          {app.step === 3 && (
            <div className="onboarding-step">
              <div className="onboarding-step__icon">
                <i className="pi pi-shield" aria-hidden="true" />
              </div>
              <h3 className="onboarding-step__title">e-KYC / identity verification</h3>
              <p className="onboarding-step__hint">
                Upload your NID (front) and a selfie. Verification is <strong>mocked</strong> for
                this demo.
              </p>
              <div className="onboarding-step__form">
                <Field label="NID front">
                  <input type="file" accept="image/*" onChange={async (e) => setNidFront(await readAsDataUrl(e.target.files?.[0]))} />
                </Field>
                <Field label="Selfie">
                  <input type="file" accept="image/*" onChange={async (e) => setSelfie(await readAsDataUrl(e.target.files?.[0]))} />
                </Field>
              </div>

              {kycResult && (
                <div className={`onboarding-step__kyc ${kycResult.verified ? 'is-ok' : 'is-fail'}`}>
                  <strong>{kycResult.verified ? 'Identity verified ✓' : 'Verification incomplete'}</strong>
                  <ul>
                    <li>NID format: {kycResult.nidValid ? 'valid' : 'invalid'}</li>
                    <li>Selfie matched: {kycResult.selfieMatched ? 'yes' : 'no'}</li>
                    <li>Liveness pass: {kycResult.livenessPass ? 'yes' : 'no'}</li>
                  </ul>
                </div>
              )}

              <div className="onboarding-step__nav">
                <button type="button" className="button" onClick={runKyc} disabled={verifying}>
                  {verifying ? 'Verifying…' : 'Verify identity'}
                </button>
                <button
                  type="button"
                  className="button"
                  disabled={!kycResult?.verified}
                  onClick={() => goTo(4)}
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {app.step === 4 && (
            <div className="onboarding-step">
              <div className="onboarding-step__icon">
                <i className="pi pi-check-square" aria-hidden="true" />
              </div>
              <h3 className="onboarding-step__title">Review & submit</h3>
              <div className="onboarding-review">
                <div>
                  <span>Applicant</span><strong>{info.fullName || '—'}</strong>
                </div>
                <div>
                  <span>Mobile</span><strong>{info.phone || '—'}</strong>
                </div>
                <div>
                  <span>Card</span><strong>{recommendation?.cardName ?? '—'}</strong>
                </div>
                <div>
                  <span>Eligibility score</span><strong>{app.eligibility?.score ?? 0}/100</strong>
                </div>
                <div>
                  <span>e-KYC</span><strong>{app.ekyc?.verified ? 'Verified' : '—'}</strong>
                </div>
              </div>
              <div className="onboarding-step__nav">
                <button type="button" className="button onboarding-step__submit" onClick={handleSubmit}>
                  Submit application
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="tbl-compliance-banner">
          <i className="pi pi-shield" aria-hidden="true" />
          Your data stays in-country per Bangladesh Bank Cloud Computing Guidelines and BFIU e-KYC/AML rules.
        </div>
      </div>
    </div>
  )
}

export default Onboarding