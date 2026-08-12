import { storageGet, storageSet } from '../lib/persistence'
import { CardApplication, OnboardingStatus, OnboardingStep } from './types'

const STORAGE_KEY = 'onboarding-applications'

const load = (): Record<string, CardApplication> =>
  storageGet<Record<string, CardApplication>>(STORAGE_KEY) ?? {}

const persist = (apps: Record<string, CardApplication>) => storageSet(STORAGE_KEY, apps)

const createRef = (): string =>
  `TBL${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`

/**
 * Mock onboarding store — persists applications locally (swap point for the
 * bank's retail onboarding / CRM system later).
 */
export const OnboardingService = {
  createApplication(): CardApplication {
    const apps = load()
    const app: CardApplication = {
      refId: createRef(),
      status: 'draft',
      step: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    apps[app.refId] = app
    persist(apps)
    return app
  },

  save(refId: string, patch: Partial<CardApplication>): CardApplication {
    const apps = load()
    const app = apps[refId]
    if (!app) throw new Error('Application not found')
    const next: CardApplication = {
      ...app,
      ...patch,
      updatedAt: new Date().toISOString(),
    }
    apps[refId] = next
    persist(apps)
    return next
  },

  submit(refId: string): CardApplication {
    const apps = load()
    const app = apps[refId]
    if (!app) throw new Error('Application not found')
    app.status = 'submitted'
    app.updatedAt = new Date().toISOString()
    persist(apps)
    return app
  },

  /** Advances the (mock) lifecycle after submission. Demo only. */
  advanceOnce(refId: string): CardApplication {
    const apps = load()
    const app = apps[refId]
    if (!app) throw new Error('Application not found')
    const nextStatus: Record<string, string> = {
      submitted: 'underReview',
      underReview: 'approved',
      approved: 'cardIssued',
    }
    const status = nextStatus[app.status] as OnboardingStatus | undefined
    if (status) {
      app.status = status
      app.updatedAt = new Date().toISOString()
      persist(apps)
    }
    return app
  },

  get(refId: string): CardApplication | undefined {
    return load()[refId]
  },

  latest(): CardApplication | undefined {
    const apps = Object.values(load())
    if (apps.length === 0) return undefined
    return apps.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
  },
}

export const ONBOARDING_STEP_LABELS: Record<OnboardingStep, string> = {
  0: 'Eligibility',
  1: 'Recommendation',
  2: 'Information',
  3: 'e-KYC',
  4: 'Review & submit',
}

export const ONBOARDING_STATUS_STEPS: { from: OnboardingStatus; to: OnboardingStatus; done: string }[] = [
  { from: 'submitted', to: 'underReview', done: 'Submitted' },
  { from: 'underReview', to: 'approved', done: 'Under review' },
  { from: 'approved', to: 'cardIssued', done: 'Approved' },
  { from: 'cardIssued', to: 'cardIssued', done: 'Card issued' },
]