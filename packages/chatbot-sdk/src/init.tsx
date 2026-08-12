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
}

export interface ChatInstance {
  destroy(): void
  open(): void
  close(): void
  send(text: string): void
}

const resolveContainer = (target: string | HTMLElement): HTMLElement => {
  const element =
    typeof target === 'string' ? (document.querySelector(target) as HTMLElement | null) : target
  if (!element) {
    throw new Error(`[chatbot-sdk] Container not found: ${String(target)}`)
  }
  return element
}

/**
 * Mounts the chat widget into any DOM element (React, Vue, Angular, plain
 * HTML — any host). Returns a handle for destroy/programmatic control.
 *
 * @example
 * const chat = initChat({
 *   container: '#chat-widget',
 *   engine: myEngine,
 *   branding: { name: 'Brac Assistant', avatarUrl: '/bot.png' },
 *   theme: { vars: { '--chatbot-primary': '#af1e2d' } },
 * })
 */
interface RootRecord {
  root: Root
  alive: boolean
}

const roots = new WeakMap<HTMLElement, RootRecord>()

export const initChat = (config: ChatSdkConfig): ChatInstance => {
  const container = resolveContainer(config.container)
  const resolved = resolveConfig(config)

  // Scoped styles + theme vars on the widget's own element — no host leakage.
  injectStyles()
  applyTheme(container, resolved.theme.vars)

  const api: ChatApi = { open: () => {}, close: () => {}, send: () => {} }

  // Reuse a live root when the host re-initializes (e.g. React 18 StrictMode
  // mounts the same effect twice). Creating a second root on the same container
  // while one is still attached — or unmounting synchronously mid-render —
  // races React's commit and leaves an empty widget.
  let record = roots.get(container)
  if (!record) {
    record = { root: createRoot(container), alive: true }
    roots.set(container, record)
  }
  record.alive = true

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
      // Defer the unmount so it never runs while React is still working on this
      // root. StrictMode's immediate re-mount flips `alive` back to true before
      // the task runs; a real teardown goes through and releases the container.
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
  }
}