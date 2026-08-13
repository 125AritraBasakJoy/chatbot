import { getProfile, recommendCard } from '../profiles'
import {
  findJourney,
  isAffirmative,
  isNegative,
  isRecommendationRequest,
  Journey,
} from '../journeys'
import { prepareSecureAction } from '../secureLinks'
import { RagEngine } from './RagEngine'
import { detectIntent, containsBangla } from '@125aritrabasakjoy/chatbot-sdk'
import type {
  ChatAction,
  ChatEngine,
  ChatEngineRequest,
  ChatEngineResponse,
  ChatLanguage,
} from '@125aritrabasakjoy/chatbot-sdk'

interface JourneySession {
  journey: Journey
  awaiting: boolean
}

const sessions = new Map<string, JourneySession>()

const languageOf = (request: ChatEngineRequest): ChatLanguage =>
  request.language ?? (containsBangla(request.text) ? 'bn' : 'en')

const greetingFor = (request: ChatEngineRequest): ChatEngineResponse => {
  const language = languageOf(request)
  const name = request.user?.displayName ?? 'there'
  return {
    text:
      language === 'bn'
        ? `Welcome back, ${name}! 👋 আমি আপনার ব্যক্তিগত সহায়ক। আপনি আমাকে বলতে পারেন "কার্ড ব্লক", "পিন পরিবর্তন" বা "লিমিট বাড়াই" — আমি অনুরোধ প্রস্তুত করে একটি নিরাপদ লিংক দেব। কোনো সংবেদনশীল কাজ আমি সরাসরি করি না।`
        : `Welcome back, ${name}! 👋 I\u2019m your personal banking assistant. You can ask me to "block my card", "change my PIN" or "raise my limit" — I\u2019ll prepare the request and hand you a secure link to complete it. I never execute sensitive actions directly.`,
    language,
  }
}

const recommendationFor = (request: ChatEngineRequest): ChatEngineResponse => {
  const language = languageOf(request)
  const profile = getProfile(request.user?.username ?? '')
  const card = recommendCard(profile)
  const actions: ChatAction[] = [
    {
      id: `rec-app-${Date.now()}`,
      label: language === 'bn' ? 'কার্ডে আবেদন করুন' : 'Apply for this card',
      kind: 'onboarding',
      url: '/onboarding',
    },
    {
      id: `rec-info-${Date.now()}`,
      label: 'Visa Platinum | Gold | Signature',
      kind: 'external',
      url: 'https://www.tblbd.com/tbl-cards/platinum-card',
    },
  ]
  return {
    text:
      language === 'bn'
        ? `আপনার প্রোফাইলের ভিত্তিতে, ${card} আপনার জন্য সবচেয়ে উপযুক্ত মনে হচ্ছে। আপনি নিচের বাটন থেকে ডিজিটাল কার্ড অনবোর্ডিং শুরু করতে পারেন।`
        : `Based on your profile, I recommend the ${card} for you. You can start the digital card onboarding below.`,
    language,
    actions,
  }
}

const startJourney = (
  request: ChatEngineRequest,
  journey: Journey,
): ChatEngineResponse => {
  const language = languageOf(request)
  const username = request.user?.username ?? 'guest'
  sessions.set(username, { journey, awaiting: true })
  return {
    text: journey.confirmQuestion[language],
    language,
  }
}

const finalizeJourney = (
  request: ChatEngineRequest,
  journey: Journey,
): ChatEngineResponse => {
  const language = languageOf(request)
  const username = request.user?.username ?? 'guest'
  sessions.delete(username)

  if (journey.id === 'applyCard') {
    return {
      text: journey.preparedText[language],
      language,
      actions: [
        { id: `journey-${journey.id}-${Date.now()}`, label: journey.actionLabel[language], kind: 'onboarding', url: '/onboarding' },
      ],
    }
  }

  const { url } = prepareSecureAction(journey.id, username)
  return {
    text: journey.preparedText[language],
    language,
    actions: [
      { id: `journey-${journey.id}-${Date.now()}`, label: journey.actionLabel[language], kind: 'secure', url },
    ],
  }
}

const cancelJourney = (request: ChatEngineRequest): ChatEngineResponse => {
  const language = languageOf(request)
  sessions.delete(request.user?.username ?? 'guest')
  return {
    text:
      language === 'bn'
        ? 'ঠিক আছে, অনুরোধটি বাতিল করলাম। আর কিছুতে সাহায্য করতে পারি কি?'
        : 'Alright, I\u2019ve cancelled that request. Anything else I can help with?',
    language,
  }
}

/**
 * Tier 2 — Authenticated Agentic Assistant.
 * Personalizes replies, detects service journeys (PIN change, card block,
 * replacement, limit change, apply card), confirms with the customer, and —
 * critically — PREPARES the request and hands back a secure authenticated link
 * on the bank's own (mock) channel. It never executes sensitive actions.
 */
export class AuthedEngine implements ChatEngine {
  private readonly rag: RagEngine = new RagEngine()

  async respond(request: ChatEngineRequest): Promise<ChatEngineResponse> {
    const language = languageOf(request)
    const username = request.user?.username ?? 'guest'

    const session = sessions.get(username)
    const intent = detectIntent(request.text)

    // Mid-journey confirmation handling
    if (session?.awaiting) {
      if (isAffirmative(request.text)) return finalizeJourney(request, session.journey)
      if (isNegative(request.text)) return cancelJourney(request)
      return {
        text: session.journey.confirmQuestion[language],
        language,
      }
    }

    // New journey request
    const journey = findJourney(request.text)
    if (journey) return startJourney(request, journey)

    // Personalized recommendation
    if (isRecommendationRequest(request.text)) return recommendationFor(request)

    // Greeting — personalized welcome
    if (intent.id === 'greeting') return greetingFor(request)

    // Everything else: grounded public-information fallback
    return this.rag.respond(request)
  }
}