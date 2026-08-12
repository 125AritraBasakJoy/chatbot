export type ContentType =
  | 'card'
  | 'deposit'
  | 'loan'
  | 'sme'
  | 'branch'
  | 'digital'
  | 'faq'
  | 'onboarding'
  | 'about'

export type ContentStatus = 'draft' | 'pendingReview' | 'published' | 'archived'

export type ContentLang = 'en' | 'bn'

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  card: 'Cards',
  deposit: 'Retail / Deposit',
  loan: 'Loans',
  sme: 'SME Banking',
  branch: 'Branches & ATMs',
  digital: 'Digital Services',
  faq: 'Rates & FAQ',
  onboarding: 'Onboarding',
  about: 'About the Bank',
}

export interface ContentVersion {
  version: number
  title: string
  body: string
  sourceUrl: string
  status: ContentStatus
  changedBy: string
  changedAt: string
  note?: string
}

export interface ContentItem {
  id: string
  type: ContentType
  category: string
  lang: ContentLang
  title: string
  body: string
  sourceUrl: string
  status: ContentStatus
  version: number
  history: ContentVersion[]
  createdBy: string
  createdAt: string
}

export interface NewContentInput {
  type: ContentType
  category: string
  lang: ContentLang
  title: string
  body: string
  sourceUrl: string
}

export interface ContentPatch {
  type?: ContentType
  category?: string
  lang?: ContentLang
  title?: string
  body?: string
  sourceUrl?: string
}