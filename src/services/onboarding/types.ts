export type OnboardingStatus =
  | 'draft'
  | 'submitted'
  | 'underReview'
  | 'approved'
  | 'cardIssued'

export type EmploymentType = 'employed' | 'selfEmployed' | 'student' | 'unemployed'

export interface EligibilityAnswers {
  age: number
  employment: EmploymentType
  monthlyIncome: number
  hasNid: boolean
}

export interface EligibilityResult {
  eligible: boolean
  score: number
  reasons: string[]
}

export interface CardRecommendation {
  cardName: string
  summary: string
  highlights: string[]
}

export interface ApplicationInfo {
  fullName: string
  email: string
  phone: string
  nid: string
  address: string
  employer: string
}

export interface EKycInput {
  nidNumber: string
  nidFront?: string
  selfie?: string
}

export interface EKycResult {
  nidValid: boolean
  selfieMatched: boolean
  livenessPass: boolean
  verified: boolean
}

export type OnboardingStep = 0 | 1 | 2 | 3 | 4

export interface CardApplication {
  refId: string
  status: OnboardingStatus
  step: OnboardingStep
  answers?: EligibilityAnswers
  eligibility?: EligibilityResult
  recommendation?: CardRecommendation
  info?: ApplicationInfo
  ekyc?: EKycResult
  createdAt: string
  updatedAt: string
}