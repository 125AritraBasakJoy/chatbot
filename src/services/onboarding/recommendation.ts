import { contentRepository } from '../content/ContentRepository'
import { EligibilityAnswers, CardRecommendation } from './types'
import { retrieveDocuments } from '../chat/retrieval/retrieval'

const CARD_INFO: Record<string, { name: string; highlights: string[] }> = {
  'visa-signature-plus': {
    name: 'Visa Signature Plus',
    highlights: ['Premium travel & lifestyle benefits', 'Airport lounge access (Lounge Key)', 'Higher limit with elevated rewards'],
  },
  'visa-platinum': {
    name: 'Visa Platinum',
    highlights: ['Everyday rewards & air miles', 'Purchase protection', 'Gold-standard acceptance'],
  },
  'visa-gold': {
    name: 'Visa Gold',
    highlights: ['Dual currency support', 'Reward points on every spend', 'Widely accepted worldwide'],
  },
}

const pickTier = (income: number): keyof typeof CARD_INFO => {
  if (income >= 250000) return 'visa-signature-plus'
  if (income >= 120000) return 'visa-platinum'
  return 'visa-gold'
}

/**
 * Recommends a card tier from the eligibility answers and grounds the summary
 * on the content corpus when a matching card document exists.
 */
export const recommendCardFor = (answers: EligibilityAnswers): CardRecommendation => {
  const tier = pickTier(answers.monthlyIncome || 1)
  const info = CARD_INFO[tier]

  const hits = retrieveDocuments(info.name, contentRepository.published().filter((d) => d.type === 'card'), 1)
  const summary =
    hits.length > 0
      ? hits[0].item.body
      : `${info.name} is matched to your profile. Exact terms and charges are on the card product page.`

  return {
    cardName: info.name,
    summary,
    highlights: info.highlights,
  }
}