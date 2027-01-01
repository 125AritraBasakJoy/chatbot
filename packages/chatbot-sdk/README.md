# @125aritrabasakjoy/chatbot-sdk

A self-contained, framework-agnostic, production-ready chatbot widget SDK. Mount it into any web
page — **React, Vue, Angular, Svelte, Next.js, or plain HTML** — and power it with **no-AI
deterministic rules**, **your own backend API**, **Google Gemini**, or **any OpenAI-compatible AI
provider** (OpenAI, Groq, OpenRouter, Ollama, vLLM, etc.).

The SDK ships everything it needs: React is bundled in, the stylesheet is injected and scoped at
runtime, and no framework or CSS setup is required on the host site.

> Published privately to **GitHub Packages**. Your `.npmrc` must authenticate against
> `https://npm.pkg.github.com/` (see "Publishing to GitHub Packages").

---

## Install

```bash
npm install @125aritrabasakjoy/chatbot-sdk
# or, while developing locally:
npm install @125aritrabasakjoy/chatbot-sdk@file:./packages/chatbot-sdk
```

---

## Quick Start

```ts
import { initChat } from '@125aritrabasakjoy/chatbot-sdk'

const chat = initChat({
  container: '#chat-widget',        // CSS selector or HTMLElement
  engineMode: 'mock',               // 'mock' | 'rules' | 'api' | 'gemini' | 'openai'
  branding: {
    name: 'ShopMate Assistant',     // Pass your own bot name
    statusText: 'Online',
    greeting: { en: 'Hi! Ask me anything.' },
    quickReplies: { en: ['Help', 'Pricing', 'Track Order'] },
  },
  theme: {
    vars: { '--chatbot-primary': '#0f62fe', '--chatbot-radius': '14px' },
  },
  languages: ['en', 'bn'],
  features: {
    voice: true,
    languageSelect: true,
    quickReplies: true,
    attachments: true,
    clearChat: true,
  },
  persistence: { enabled: true, storage: 'local', storageKey: 'my_chat' },
  position: 'bottom-right',         // 'bottom-right' | 'bottom-left'
})
```

`initChat()` returns `{ open(), close(), send(text), clearHistory(), destroy() }`.

---

## Engine Modes (With or Without AI)

### 1. Without AI — Deterministic Rules & Admin/E-Commerce Queries (`engineMode: 'rules'` or `'mock'`)

Ideal for **e-commerce admin panels** (e.g., *"what about last month's sales?"*), order lookups,
or structured FAQs without needing any LLM key:

```ts
initChat({
  container: '#chat-widget',
  engineMode: 'rules',
  branding: { name: 'Store Admin Bot' },
  rules: [
    {
      id: 'last-month-sales',
      match: /last\s*month.*(sell|sales|revenue)/i,
      handle: async () => {
        const stats = await fetch('/api/admin/sales?range=last_month').then((r) => r.json())
        return {
          language: 'en',
          text: `Last month's revenue was **$${stats.revenue}** across **${stats.orders}** orders.`,
        }
      },
    },
  ],
})
```

### 2. Connect Your Favorite AI (`engineMode: 'openai'` or `'gemini'`)

**OpenAI / Groq / OpenRouter / Ollama / any OpenAI-compatible API** (supports streaming!):

```ts
initChat({
  container: '#chat-widget',
  engineMode: 'openai',
  baseUrl: 'https://api.openai.com/v1', // or 'https://api.groq.com/openai/v1', 'http://localhost:11434/v1'
  apiKey: import.meta.env.VITE_AI_API_KEY,
  model: 'gpt-4o-mini',
  systemPrompt: 'You are a helpful e-commerce assistant.',
})
```

**Google Gemini** (`engineMode: 'gemini'`):

```ts
initChat({
  container: '#chat-widget',
  engineMode: 'gemini',
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
  model: 'gemini-3.5-flash-lite',
})
```

### 3. Production Backend API (`engineMode: 'api'`)

Supports custom auth headers (static or async), request timeouts, retries, and SSE streaming:

```ts
initChat({
  container: '#chat-widget',
  engineMode: 'api',
  apiUrl: '/api/chat',
  headers: async () => ({ Authorization: `Bearer ${getAuthToken()}` }),
  timeoutMs: 15000,
  retries: 1,
})
```

### 4. Custom Engine (`engine`)

Implement `ChatEngine` (`respond` and optional `respondStream`) for full control:

```ts
import { initChat, type ChatEngine } from '@125aritrabasakjoy/chatbot-sdk'

const myEngine: ChatEngine = {
  async respond(request) {
    return {
      text: 'Here is our top pick:',
      language: request.language ?? 'en',
      cards: [
        {
          id: 'sku-1',
          title: 'AeroRun Pro Sneaker',
          price: '$129.00',
          badge: 'Best Seller',
          actions: [{ id: 'add', label: 'Add to Cart', kind: 'primary', payload: { sku: 'sku-1' } }],
        },
      ],
    }
  },
}

initChat({
  container: '#chat',
  engine: myEngine,
  onActionClick: (action) => console.log('Action clicked:', action.payload),
})
```

---

## Lifecycle & Analytics Callbacks

Pass any of `onOpen`, `onClose`, `onMessageSend`, `onMessageReceive`, `onActionClick`,
`onLanguageChange`, or `onError` to `initChat()`.

---

## Theming & Design Customization

Visual theming uses CSS custom properties applied to the widget's mount element (scoped to `.chatbot`):

| Variable                 | Default   | Purpose                     |
| ------------------------ | --------- | --------------------------- |
| `--chatbot-primary`      | `#00793e` | Primary brand color         |
| `--chatbot-primary-dark` | `#006400` | Darker brand shade          |
| `--chatbot-accent`       | `#8cba00` | Highlights / live badge     |
| `--chatbot-pale`         | `#c9e4c0` | Light brand tint            |
| `--chatbot-surface`      | `#ffffff` | Window & input surface      |
| `--chatbot-bubble-bot`   | `#ffffff` | Bot message bubble surface  |
| `--chatbot-text`         | `#1a1a1a` | Primary text color          |
| `--chatbot-text-muted`   | `#6b7280` | Secondary/muted text        |
| `--chatbot-border`       | `rgba(0,0,0,0.12)` | Window & card borders |
| `--chatbot-gray`         | `#f4f4f4` | Message list background     |
| `--chatbot-danger`       | `#c86303` | Errors / unread badge       |
| `--chatbot-radius`       | `12px`    | Widget window corner radius |
| `--chatbot-window-width` | `380px`   | Widget window width         |
| `--chatbot-window-height`| `550px`   | Widget window height        |
| `--chatbot-fab-radius`   | `50%`     | Launcher shape (`50%` or `16px`) |
| `--chatbot-font`         | Roboto    | Widget font stack           |

---

## Framework Integration (React & Angular)

### React

```tsx
import { useEffect, useRef } from 'react'
import { initChat } from '@125aritrabasakjoy/chatbot-sdk'

export function ChatWidget() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!ref.current) return
    const chat = initChat({ container: ref.current, engineMode: 'gemini', apiKey: '...' })
    return () => chat.destroy()
  }, [])
  return <div ref={ref} />
}
```

### Angular

```ts
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core'
import { initChat, type ChatInstance } from '@125aritrabasakjoy/chatbot-sdk'

@Component({ selector: 'app-chat-widget', standalone: true, template: '<div #chat></div>' })
export class ChatWidgetComponent implements AfterViewInit, OnDestroy {
  @ViewChild('chat', { static: true }) container!: ElementRef<HTMLDivElement>
  private chat?: ChatInstance

  ngAfterViewInit() {
    this.chat = initChat({ container: this.container.nativeElement, engineMode: 'rules', rules: [] })
  }
  ngOnDestroy() {
    this.chat?.destroy()
  }
}
```

---

## Examples

- [`examples/vanilla/index.html`](examples/vanilla/index.html) — Basic plain-HTML IIFE embed.
- [`examples/ecommerce/index.html`](examples/ecommerce/index.html) — E-commerce storefront + admin sales analytics **without AI**, rich product cards, and cart callbacks.

---

## Development, Testing & CI/CD

```bash
npm install
npm run typecheck -w @125aritrabasakjoy/chatbot-sdk
npm run test -w @125aritrabasakjoy/chatbot-sdk        # 100% coverage enforced
npm run build -w @125aritrabasakjoy/chatbot-sdk
```

## Publishing & Versioned Releases

This package follows Semantic Versioning (`MAJOR.MINOR.PATCH`) and publishes to **GitHub Packages** via [.github/workflows/ci.yml](../../.github/workflows/ci.yml) whenever a `v*` tag is pushed:

```bash
# 1. Bump version (patch / minor / major)
npm run release:minor

# 2. Verify lint, typecheck, 100% line coverage, build, and tarball
npm run lint && npm run typecheck:sdk && npm run test && npm run build
npm pack --dry-run -w @125aritrabasakjoy/chatbot-sdk

# 3. Commit, tag, and push to trigger CI/CD publish
git add -A && git commit -m "chore(release): v0.2.0"
git tag v0.2.0
git push origin main --tags
```

---

## Server Proxy Helper (Hide API Keys on Vercel / Next.js / Edge)

Never ship LLM API keys in browser code in production. Use `@125aritrabasakjoy/chatbot-sdk/server`:

```ts
// api/chat.ts (Vercel Function or Next.js App Router)
import { createChatProxyHandler } from '@125aritrabasakjoy/chatbot-sdk/server'

const handler = createChatProxyHandler({
  provider: 'gemini', // or 'openai'
  apiKey: process.env.GEMINI_API_KEY!,
  model: 'gemini-3.5-flash-lite',
})

export const POST = (req: Request) => handler(req)
export const OPTIONS = (req: Request) => handler(req)
```

Then point the widget at your proxy endpoint:

```ts
initChat({
  container: '#chat-widget',
  engineMode: 'api',
  apiUrl: '/api/chat',
})
```
