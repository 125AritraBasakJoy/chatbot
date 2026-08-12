export interface CustomerProfile {
  displayName: string
  employment: 'salaried' | 'selfEmployed' | 'student'
  monthlyIncome: number
  existingProducts: string[]
  heldCards: string[]
}

const DEFAULT_PROFILE: CustomerProfile = {
  displayName: 'Customer',
  employment: 'salaried',
  monthlyIncome: 50000,
  existingProducts: ['savings'],
  heldCards: [],
}

const profiles: Record<string, CustomerProfile> = {
  joy: {
    displayName: 'Joy',
    employment: 'salaried',
    monthlyIncome: 85000,
    existingProducts: ['savings'],
    heldCards: ['Visa Gold'],
  },
  admin: {
    displayName: 'Admin',
    employment: 'salaried',
    monthlyIncome: 400000,
    existingProducts: ['current', 'savings'],
    heldCards: ['Visa Signature Plus'],
  },
}

/** Mock customer profile keyed by username. */
export const getProfile = (username: string): CustomerProfile =>
  profiles[username.toLowerCase()] ?? DEFAULT_PROFILE

export const recommendCard = (profile: CustomerProfile): string => {
  if (profile.monthlyIncome >= 200000) return 'Visa Signature Plus credit card'
  if (profile.monthlyIncome >= 80000) return 'Visa Platinum credit card'
  return 'Visa Gold credit card'
}