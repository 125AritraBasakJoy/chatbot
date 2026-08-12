import { EligibilityAnswers, EligibilityResult } from './types'

/**
 * Mock eligibility rules for digital credit-card onboarding.
 * In production these come from the bank's credit policy engine.
 */
export const evaluateEligibility = (answers: EligibilityAnswers): EligibilityResult => {
  const reasons: string[] = []
  let score = 0

  if (answers.age >= 18) {
    score += 15
  } else {
    reasons.push('You must be at least 18 years old to apply for a card.')
  }

  if (answers.hasNid) {
    score += 15
  } else {
    reasons.push('A valid Bangladeshi National ID (NID) is required.')
  }

  if (answers.employment === 'student' || answers.employment === 'unemployed') {
    reasons.push('A stable income (employment or self-employment) is required for a standard card.')
  } else {
    score += 30
  }

  if (answers.monthlyIncome >= 15000) {
    score += 30 + Math.min(Math.round(answers.monthlyIncome / 15000) * 2, 10)
  } else {
    reasons.push('Minimum monthly income should be above BDT 15,000 for the entry card.')
  }

  return {
    eligible: reasons.length === 0,
    score: Math.min(100, score),
    reasons,
  }
}