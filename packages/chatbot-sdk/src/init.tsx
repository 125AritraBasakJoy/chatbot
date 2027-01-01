import { createRoot, type Root } from 'react-dom/client'
import { ChatContext, ChatApiContext } from './context'
import { resolveConfig, type ChatSdkConfig } from './config'
import { injectStyles } from './styles'
import { applyTheme } from './theme'
import Chatbot from './components/chatbot/Chatbot'

/** Programmatic control surface exposed after initChat(). */
export interface ChatApi {
  open(): void
  close(): void
  send(text: string): void
  clearHistory(): void
}

export interface ChatInstance {
  destroy(): void
  open(): void
  close(): void
  send(text: string): void
  clearHistory(): void
}

const resolveContainer = (target: string | HTMLElement): HTMLElement => {
  const element =
    typeof target === 'string' ? (document.querySelector(target) as HTMLElement | null) : target
  if (!element) {
    throw new Error(`[chatbot-sdk] Container not found: ${String(target)}`)
  }
  return element
}

interface RootRecord {
  root: Root
  alive: boolean
  api: ChatApi
}

const roots = new WeakMap<HTMLElement, RootRecord>()

/**
 * Mounts the chat widget into any DOM element (React, Vue, Angular, plain
 * HTML — any host). Returns a handle for destroy/programmatic control.
 */
export const initChat = (config: ChatSdkConfig): ChatInstance => {
  const container = resolveContainer(config.container)
  const resolved = resolveConfig(config)

  // Scoped styles + theme vars on the widget's own element — no host leakage.
  injectStyles()
  applyTheme(container, resolved.theme.vars)

  let record = roots.get(container)
  if (!record) {
    record = {
      root: createRoot(container),
      alive: true,
      api: {
        open: () => {},
        close: () => {},
        send: () => {},
        clearHistory: () => {},
      },
    }
    roots.set(container, record)
  }
  record.alive = true
  const api = record.api

  record.root.render(
    <ChatContext.Provider value={resolved}>
      <ChatApiContext.Provider value={{ current: api }}>
        <Chatbot />
      </ChatApiContext.Provider>
    </ChatContext.Provider>,
  )

  return {
    destroy: () => {
      if (!record.alive) return
      record.alive = false
      void Promise.resolve().then(() => {
        if (!record.alive) {
          record.root.unmount()
          roots.delete(container)
        }
      })
    },
    open: () => api.open(),
    close: () => api.close(),
    send: (text) => api.send(text),
    clearHistory: () => api.clearHistory(),
  }
}
