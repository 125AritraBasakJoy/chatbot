import { ContentItem } from '../../content/types'

const LATIN = /[a-z0-9]+/g
const BANGLA = /[\u0980-\u09FF]+/g

const tokenize = (text: string): string[] => {
  const lower = (text ?? '').toLowerCase()
  return [...(lower.match(LATIN) ?? []), ...(lower.match(BANGLA) ?? [])]
}

export interface RetrievedDoc {
  item: ContentItem
  score: number
}

const termFrequency = (terms: string[]): Map<string, number> => {
  const tf = new Map<string, number>()
  for (const term of terms) tf.set(term, (tf.get(term) ?? 0) + 1)
  return tf
}

const COMPETITOR_BANKS = [
  'brac',
  'city bank',
  'citybank',
  'ebl',
  'eastern bank',
  'dbbl',
  'dutch bangla',
  'pubali',
  'prime bank',
  'sonali',
  'janata',
  'agrani',
  'rupali',
  'standard chartered',
  'hsbc',
  'mutual trust',
  'mtb',
  'ucb',
  'exim',
  'al-arafah',
  'al arafah',
  'islami bank',
  'islamic bank of bangladesh',
]

export const isCompetitorBankQuery = (query: string): boolean => {
  const lower = (query ?? '').toLowerCase()
  return COMPETITOR_BANKS.some((bank) => lower.includes(bank))
}

/**
 * BM25-lite retrieval over the published content corpus. Client-side, works for
 * English, Bangla and Banglish input. Returns top scoring documents.
 */
export const retrieveDocuments = (
  query: string,
  docs: ContentItem[],
  topN = 3,
): RetrievedDoc[] => {
  if (isCompetitorBankQuery(query)) return []

  const queryTerms = tokenize(query)
  if (queryTerms.length === 0 || docs.length === 0) return []

  const df = new Map<string, number>()
  for (const doc of docs) {
    const seen = new Set([...tokenize(doc.title), ...tokenize(doc.body)])
    for (const term of seen) df.set(term, (df.get(term) ?? 0) + 1)
  }

  const idf = (term: string): number =>
    Math.log(1 + (docs.length - (df.get(term) ?? 0) + 0.5) / ((df.get(term) ?? 0) + 0.5))

  const scored: RetrievedDoc[] = []
  for (const doc of docs) {
    const titleTf = termFrequency(tokenize(doc.title))
    const bodyTf = termFrequency(tokenize(doc.body))
    let score = 0
    for (const term of queryTerms) {
      const tfTitle = titleTf.get(term) ?? 0
      const tfBody = (bodyTf.get(term) ?? 0) * 1.5
      if (tfTitle + tfBody === 0) continue
      score += idf(term) * (tfTitle * 2 + tfBody)
    }
    if (score > 0) scored.push({ item: doc, score })
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, topN)
}

export const snippet = (text: string, max = 280): string => {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max)
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`
}