import { useState } from 'react'
import { OnboardingService } from '../../services/onboarding/OnboardingService'
import { CardApplication, OnboardingStatus } from '../../services/onboarding/types'
import StatusPill from '../ui/StatusPill'
import SectionCard from '../ui/SectionCard'

const STATUS_LABELS: Record<OnboardingStatus, string> = {
  draft: 'Draft',
  submitted: 'Submitted',
  underReview: 'Under Review',
  approved: 'Approved',
  cardIssued: 'Card Issued',
}

const NEXT_ACTION: Record<string, string> = {
  submitted: 'Move to Review',
  underReview: 'Approve Application',
  approved: 'Issue Card',
}

const ApplicationList = () => {
  const [apps, setApps] = useState<CardApplication[]>(() => {
    // Load stored applications or generate initial mock application if empty
    const latest = OnboardingService.latest()
    if (!latest) {
      const app = OnboardingService.createApplication()
      app.info = {
        fullName: 'Tonmoy Saha',
        email: 'kingdom@gmail.com',
        phone: '01865828694',
        nid: '12345678901',
        address: 'Gulshan, Dhaka',
        employer: 'Senior Software Engineer',
      }
      app.answers = { age: 28, employment: 'employed', monthlyIncome: 85000, hasNid: true }
      app.eligibility = { eligible: true, score: 92, reasons: [] }
      app.ekyc = { verified: true, nidValid: true, selfieMatched: true, livenessPass: true }
      app.status = 'submitted'
      app.step = 4
      OnboardingService.save(app.refId, app)
    }
    const store = window.localStorage.getItem('onboarding-applications')
      ? JSON.parse(window.localStorage.getItem('onboarding-applications')!)
      : {}
    return Object.values(store) as CardApplication[]
  })

  const handleAdvance = (refId: string) => {
    const next = OnboardingService.advanceOnce(refId)
    setApps((prev) => prev.map((a) => (a.refId === refId ? next : a)))
  }

  return (
    <SectionCard title="Card Applications Queue">
      <p className="cockpit-review__hint" style={{ marginBottom: '16px', fontSize: '13px', color: '#555' }}>
        Authorized TBL Admin staff review e-KYC documents, verify credit eligibility, and advance applicant card lifecycles.
      </p>

      {apps.length === 0 ? (
        <p className="cockpit-review__empty">No card applications submitted yet.</p>
      ) : (
        <div className="tbl-table-wrapper" style={{ overflowX: 'auto' }}>
          <table className="tbl-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>
                <th style={{ padding: '12px' }}>Ref ID</th>
                <th style={{ padding: '12px' }}>Applicant</th>
                <th style={{ padding: '12px' }}>Contact</th>
                <th style={{ padding: '12px' }}>NID</th>
                <th style={{ padding: '12px' }}>Score</th>
                <th style={{ padding: '12px' }}>e-KYC</th>
                <th style={{ padding: '12px' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Admin Action</th>
              </tr>
            </thead>
            <tbody>
              {apps.map((item) => (
                <tr key={item.refId} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: '600', fontFamily: 'monospace' }}>
                    {item.refId}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <strong>{item.info?.fullName || 'Prospect Applicant'}</strong>
                    {item.info?.employer && <div style={{ fontSize: '12px', color: '#64748b' }}>{item.info.employer}</div>}
                  </td>
                  <td style={{ padding: '12px', fontSize: '13px' }}>
                    <div>{item.info?.phone || '—'}</div>
                    <div style={{ color: '#64748b' }}>{item.info?.email || '—'}</div>
                  </td>
                  <td style={{ padding: '12px', fontFamily: 'monospace', fontSize: '13px' }}>
                    {item.info?.nid || '—'}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <span className="badge badge-success" style={{ background: '#e8f5e9', color: '#005a3f', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' }}>
                      {item.eligibility?.score ?? 85}/100
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    {item.ekyc?.verified ? (
                      <span style={{ color: '#00875a', fontWeight: '600', fontSize: '13px' }}>Verified ✓</span>
                    ) : (
                      <span style={{ color: '#94a3b8', fontSize: '13px' }}>Pending</span>
                    )}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <StatusPill status={item.status === 'cardIssued' ? 'published' : item.status === 'approved' ? 'published' : item.status === 'underReview' ? 'pendingReview' : 'draft'} />
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                      {STATUS_LABELS[item.status] ?? item.status}
                    </div>
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right' }}>
                    {NEXT_ACTION[item.status] ? (
                      <button
                        type="button"
                        className="button cockpit-btn"
                        style={{ padding: '6px 14px', fontSize: '12px' }}
                        onClick={() => handleAdvance(item.refId)}
                      >
                        {NEXT_ACTION[item.status]} →
                      </button>
                    ) : item.status === 'cardIssued' ? (
                      <span style={{ color: '#006a4e', fontWeight: '600', fontSize: '12px' }}>Card Issued ✓</span>
                    ) : (
                      <span style={{ color: '#94a3b8', fontSize: '12px' }}>In Progress</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  )
}

export default ApplicationList
