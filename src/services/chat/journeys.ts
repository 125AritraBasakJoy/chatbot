import type { ChatLanguage } from '@125aritrabasakjoy/chatbot-sdk'

export type JourneyId =
  | 'pinChange'
  | 'cardBlock'
  | 'cardReplace'
  | 'limitChange'
  | 'applyCard'

export interface Journey {
  id: JourneyId
  name: Record<ChatLanguage, string>
  keywords: string[]
  confirmQuestion: Record<ChatLanguage, string>
  preparedText: Record<ChatLanguage, string>
  actionLabel: Record<ChatLanguage, string>
}

export const JOURNEYS: Journey[] = [
  {
    id: 'pinChange',
    name: { en: 'Change card PIN', bn: 'কার্ডের পিন পরিবর্তন' },
    keywords: ['pin change', 'change my pin', 'change pin', 'new pin', 'পিন পরিবর্তন', 'পিন চেঞ্জ', 'পিন বদল'],
    confirmQuestion: {
      en: 'I\u2019ll prepare a secure PIN change request for your Trust Bank card. Please confirm you want to proceed (reply "yes" to confirm).',
      bn: 'আমি আপনার ট্রাস্ট ব্যাংক কার্ডের জন্য একটি নিরাপদ পিন পরিবর্তন অনুরোধ প্রস্তুত করব। আপনি এগোতে চান কি, নিশ্চিত করবেন কি? (নিশ্চিত করতে "হ্যাঁ" লিখুন)',
    },
    preparedText: {
      en: 'Your PIN change request is prepared. Complete it on the bank\u2019s secure authenticated channel — it is not executed inside this chat.',
      bn: 'আপনার পিন পরিবর্তন অনুরোধ প্রস্তুত। এটি ব্যাংকের নিরাপদ অথেনটিকেটেড চ্যানেলে সম্পন্ন করুন — চ্যাটের ভেতরে সেটি কার্যকর করা হয়নি।',
    },
    actionLabel: { en: 'Complete PIN change securely', bn: 'নিরাপদে পিন পরিবর্তন সম্পন্ন করুন' },
  },
  {
    id: 'cardBlock',
    name: { en: 'Block card', bn: 'কার্ড ব্লক' },
    keywords: ['block card', 'block my card', 'lost card', 'stolen card', 'card lost', 'card stolen', 'freeze card', 'কার্ড ব্লক', 'কার্ড হারিয়েছি', 'কার্ড চুরি'],
    confirmQuestion: {
      en: 'I\u2019ll prepare a secure card block request for your Trust Bank card. Please confirm you want to proceed (reply "yes" to confirm).',
      bn: 'আমি আপনার ট্রাস্ট ব্যাংক কার্ডের জন্য একটি নিরাপদ ব্লক অনুরোধ প্রস্তুত করব। আপনি এগোতে চান কি, নিশ্চিত করবেন কি? (নিশ্চিত করতে "হ্যাঁ" লিখুন)',
    },
    preparedText: {
      en: 'Your card block request is prepared. Complete it on the bank\u2019s secure authenticated channel — it is not executed inside this chat. In an emergency, call 16201 / 09611016201 immediately.',
      bn: 'আপনার কার্ড ব্লক অনুরোধ প্রস্তুত। এটি ব্যাংকের নিরাপদ অথেনটিকেটেড চ্যানেলে সম্পন্ন করুন — চ্যাটের ভেতরে সেটি কার্যকর করা হয়নি। জরুরি অবস্থায় অবিলম্বে ১৬২০১ / ০৯৬১১০১৬২০১ কল করুন।',
    },
    actionLabel: { en: 'Block card securely', bn: 'নিরাপদে কার্ড ব্লক করুন' },
  },
  {
    id: 'cardReplace',
    name: { en: 'Replace card', bn: 'কার্ড প্রতিস্থাপন' },
    keywords: ['replace card', 'replacement card', 'new card', 'reissue', 'কার্ড প্রতিস্থাপন', 'নতুন কার্ড'],
    confirmQuestion: {
      en: 'I\u2019ll prepare a secure card replacement request for your Trust Bank card. Please confirm you want to proceed (reply "yes" to confirm).',
      bn: 'আমি আপনার ট্রাস্ট ব্যাংক কার্ডের জন্য একটি নিরাপদ প্রতিস্থাপন অনুরোধ প্রস্তুত করব। আপনি এগোতে চান কি, নিশ্চিত করবেন কি? (নিশ্চিত করতে "হ্যাঁ" লিখুন)',
    },
    preparedText: {
      en: 'Your card replacement request is prepared. Complete it on the bank\u2019s secure authenticated channel — it is not executed inside this chat.',
      bn: 'আপনার কার্ড প্রতিস্থাপন অনুরোধ প্রস্তুত। এটি ব্যাংকের নিরাপদ অথেনটিকেটেড চ্যানেলে সম্পন্ন করুন — চ্যাটের ভেতরে সেটি কার্যকর করা হয়নি।',
    },
    actionLabel: { en: 'Request card replacement securely', bn: 'নিরাপদে কার্ড প্রতিস্থাপন অনুরোধ করুন' },
  },
  {
    id: 'limitChange',
    name: { en: 'Change card limit', bn: 'কার্ড লিমিট পরিবর্তন' },
    keywords: ['limit change', 'increase limit', 'decrease limit', 'raise limit', 'lower limit', 'transaction limit', 'লিমিট চেঞ্জ', 'লিমিট বাড়াই', 'লিমিট কমান'],
    confirmQuestion: {
      en: 'I\u2019ll prepare a secure request to change your card limit. Please confirm you want to proceed (reply "yes" to confirm).',
      bn: 'আমি আপনার কার্ডের লিমিট পরিবর্তনের জন্য একটি নিরাপদ অনুরোধ প্রস্তুত করব। আপনি এগোতে চান কি, নিশ্চিত করবেন কি? (নিশ্চিত করতে "হ্যাঁ" লিখুন)',
    },
    preparedText: {
      en: 'Your card limit change request is prepared. Complete it on the bank\u2019s secure authenticated channel — it is not executed inside this chat.',
      bn: 'আপনার কার্ড লিমিট পরিবর্তন অনুরোধ প্রস্তুত। এটি ব্যাংকের নিরাপদ অথেনটিকেটেড চ্যানেলে সম্পন্ন করুন — চ্যাটের ভেতরে সেটি কার্যকর করা হয়নি।',
    },
    actionLabel: { en: 'Submit limit change securely', bn: 'নিরাপদে লিমিট পরিবর্তন জমা দিন' },
  },
  {
    id: 'applyCard',
    name: { en: 'Apply for a card', bn: 'কার্ডের জন্য আবেদন' },
    keywords: ['apply card', 'apply credit card', 'new credit card', 'get a card', 'কার্ডের জন্য আবেদন', 'নতুন কার্ড চাই'],
    confirmQuestion: {
      en: 'I can start a digital card application for you. You\u2019ll run through eligibility, a recommendation, your information, e-KYC and tracking. Shall I take you there? (reply "yes")',
      bn: 'আমি আপনার জন্য ডিজিটাল কার্ড আবেদন শুরু করতে পারি। আপনি এলিজিবিলিটি, রিকমেন্ডেশন, আপনার তথ্য, ই-কেওয়াইসি ও ট্র্যাকিং ধাপগুলো পার করবেন। আপনাকে সেখানে নিয়ে যাবো কি? ("হ্যাঁ" লিখুন)',
    },
    preparedText: {
      en: 'Great — your card application journey is ready. It is a public journey on this demo; no sensitive data is needed to start.',
      bn: 'দারুণ — আপনার কার্ড আবেদন যাত্রা প্রস্তুত। এটি একটি পাবলিক যাত্রা; শুরু করতে কোনো সংবেদনশীল তথ্য লাগবে না।',
    },
    actionLabel: { en: 'Start card onboarding', bn: 'কার্ড অনবোর্ডিং শুরু করুন' },
  },
]

export const findJourney = (text: string): Journey | undefined => {
  const lower = text.toLowerCase()
  return JOURNEYS.find((journey) =>
    journey.keywords.some((keyword) => lower.includes(keyword.toLowerCase())),
  )
}

export const getJourney = (id: JourneyId): Journey | undefined =>
  JOURNEYS.find((journey) => journey.id === id)

const AFFIRMATIVE = /^(yes|y|yeah|sure|ok|okay|confirm|proceed|han|হ্যাঁ|জি|ঠিক|ঠিক আছে|হুম)\b/i
const NEGATIVE = /^(no|n|না|নেই)\b/i

export const isAffirmative = (text: string): boolean => AFFIRMATIVE.test(text.trim())
export const isNegative = (text: string): boolean => NEGATIVE.test(text.trim())

const RECOMMEND_KEYWORDS = [
  'recommend', 'recommendation', 'suggest', 'best card', 'which card', 'কার্ড রিকমেন্ড', 'কোন কার্ড', 'রিকমেন্ড',
]

export const isRecommendationRequest = (text: string): boolean => {
  const lower = text.toLowerCase()
  return RECOMMEND_KEYWORDS.some((k) => lower.includes(k))
}