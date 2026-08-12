import { createContext, useContext } from 'react'
import type { ResolvedChatConfig } from './config'
import type { ChatApi } from './init'

export const ChatContext = createContext<ResolvedChatConfig | null>(null)
export const ChatApiContext = createContext<{ current: ChatApi } | null>(null)

export const useChatContext = (): ResolvedChatConfig => {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChatContext must be used within a mounted ChatProvider')
  return ctx
}

export const useChatApiRef = (): { current: ChatApi } => {
  const ctx = useContext(ChatApiContext)
  if (!ctx) throw new Error('useChatApiRef must be used within a mounted ChatProvider')
  return ctx
}