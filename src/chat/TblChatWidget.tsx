import { useEffect, useRef } from 'react'
import { initChat } from '@125aritrabasakjoy/chatbot-sdk'
import { createTblChatService } from './tblChatService'
import { TBL_ICON_URL } from '../data/trustBankData'
import { useAuth } from '../hooks/useAuth'

const TBL_BRANDING = {
  name: 'TBL Nondini',
  avatarUrl: TBL_ICON_URL,
  statusText: 'Online',
  quickReplies: {
    en: ['Account opening', 'Loan', 'Credit card', 'Branch / ATM', 'Rates', 'Call Center'],
    bn: ['একাউন্ট খোলা', 'লোন', 'ক্রেডিট কার্ড', 'ব্রাঞ্চ / এটিএম', 'রেট', 'কল সেন্টার'],
  },
  voiceWelcome: {
    en: 'Hello! I am TBL Nondini, your virtual assistant for Trust Bank. How can I help you today?',
    bn: 'হ্যালো! আমি টিবিএল নন্দিনী, ট্রাস্ট ব্যাংকের ভার্চুয়াল সহকারী। আপনাকে কীভাবে সাহায্য করতে পারি?',
  },
}

const TBL_THEME = {
  vars: {
    '--chatbot-primary': '#00793e',
    '--chatbot-primary-dark': '#006400',
    '--chatbot-accent': '#8cba00',
    '--chatbot-pale': '#c9e4c0',
    '--chatbot-danger': '#c86303',
  },
}

/**
 * Mounts the SDK chat widget for this host app. Demonstrates the per-host
 * config surface: engine (bank logic), identity (auth), branding, theme.
 */
export const TblChatWidget = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const { user } = useAuth()
  const userRef = useRef(user)
  userRef.current = user

  useEffect(() => {
    const element = containerRef.current
    if (!element) return

    const engine = createTblChatService()
    const instance = initChat({
      container: element,
      engine,
      getUser: () => userRef.current ?? null,
      branding: TBL_BRANDING,
      theme: TBL_THEME,
      isLive: true,
    })

    return () => instance.destroy()
  }, [])

  return <div ref={containerRef} />
}