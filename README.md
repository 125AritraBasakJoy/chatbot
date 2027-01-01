# @125aritrabasakjoy/chatbot-sdk & PulseStore Demo

A production-ready, framework-agnostic chatbot widget SDK (**`packages/chatbot-sdk`**) paired with **PulseStore**—an interactive, GSAP-animated e-commerce & analytics demo website.

---

## What's in This Repository

```text
.
├── src/                               # PulseStore GSAP demo website
│   ├── App.tsx                        # Storefront, No-AI analytics, live customizer & docs
│   ├── chat/DemoChatWidget.tsx        # Hybrid AI (Gemini/OpenAI) + Store RuleEngine wiring
│   ├── data/
│   │   ├── demoStoreData.ts           # Products, SVG artwork, sales metrics, theme presets
│   │   └── docsSnippets.ts            # React, Angular, HTML/CDN, Gemini, Rules snippets
│   └── styles/demo.scss               # Dark-mode studio styling
├── packages/
│   └── chatbot-sdk/                   # Publishable, self-contained widget SDK
│       ├── src/                       # React core, engines, hooks, persistence, scoped SCSS
│       ├── examples/
│       │   ├── vanilla/index.html     # Plain HTML IIFE embed
│       │   └── ecommerce/index.html   # Zero-AI e-commerce & admin sales demo
│       └── README.md                  # Full SDK API & theming reference
└── .github/workflows/ci.yml           # Lint, typecheck, 100% line coverage gate, build & publish
```

---

## Running Commands

```bash
# 1. Install workspace dependencies
npm install

# 2. Start the PulseStore GSAP demo app (with local SDK HMR)
npm run dev        # or: npm start

# 3. Run SDK unit & component tests (100% line coverage enforced)
npm run test

# 4. Type-check the SDK & lint the monorepo
npm run typecheck:sdk
npm run lint

# 5. Build the SDK (ESM + IIFE + .d.ts) and the demo app
npm run build:sdk
npm run build

# 6. Open the standalone SDK e-commerce example
npm run demo:sdk
```

---

## Key Features

- **Zero-AI Store / Admin Mode (`engineMode: 'rules'` or `'mock'`)**: Answer product queries, shipping/return policies, order tracking, and admin sales analytics (*"What about last month's sales?"*) without any AI API key.
- **Bring Your Favorite AI**:
  - **Google Gemini** (`engineMode: 'gemini'`, default `gemini-3.5-flash-lite`) for all general Q&A + hybrid store cards.
  - **OpenAI-Compatible** (`engineMode: 'openai'`) for OpenAI, Groq, OpenRouter, or local Ollama with SSE streaming.
  - **Production Backend** (`engineMode: 'api'`) with custom auth headers, timeouts, retries, and SSE streaming.
- **Bilingual (English, Bangla & Banglish)**: Built-in language picker (`languageSelect: true`), Bangla script & Banglish intent detection, and customizable `languageLabels`.
- **Rich UI & Callbacks**: Product/analytics cards, inline Markdown, file/image attachments, voice input/TTS, `localStorage`/`sessionStorage` persistence, and `onActionClick` callbacks.
- **Full Theme & Design Customization**: Override `--chatbot-primary`, `--chatbot-accent`, `--chatbot-surface` (Light/Dark), `--chatbot-text`, `--chatbot-radius`, `--chatbot-window-width`, `--chatbot-window-height`, and `--chatbot-fab-radius`.

---

## Framework Quick Start (React & Angular)

### React

```tsx
import { useEffect, useRef } from 'react'
import { initChat } from '@125aritrabasakjoy/chatbot-sdk'

export function ChatWidget() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    const chat = initChat({
      container: ref.current,
      engineMode: 'gemini',
      apiKey: import.meta.env.VITE_GEMINI_API_KEY,
      model: 'gemini-3.5-flash-lite',
      branding: { name: 'PulseBot' },
      theme: { vars: { '--chatbot-primary': '#6366f1', '--chatbot-radius': '16px' } },
      persistence: { enabled: true },
    })
    return () => chat.destroy()
  }, [])

  return <div ref={ref} />
}
```

### Angular

```ts
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core'
import { initChat, type ChatInstance } from '@125aritrabasakjoy/chatbot-sdk'

@Component({
  selector: 'app-chat-widget',
  standalone: true,
  template: '<div #chatContainer></div>',
})
export class ChatWidgetComponent implements AfterViewInit, OnDestroy {
  @ViewChild('chatContainer', { static: true }) container!: ElementRef<HTMLDivElement>
  private chat?: ChatInstance

  ngAfterViewInit(): void {
    this.chat = initChat({
      container: this.container.nativeElement,
      engineMode: 'rules',
      branding: { name: 'Angular Assistant' },
      rules: [],
    })
  }

  ngOnDestroy(): void {
    this.chat?.destroy()
  }
}
```

## Deploying to Netlify (Hide API Keys Safely)

This repo includes [netlify.toml](file:///home/joy/chatbot/netlify.toml) and [netlify/functions/chat.ts](file:///home/joy/chatbot/netlify/functions/chat.ts) powered by `@125aritrabasakjoy/chatbot-sdk/server`:

1. Deploy this repo to Netlify (build command: `npm run build`, publish dir: `dist`).
2. Add `GEMINI_API_KEY` (or `OPENAI_API_KEY`) in **Netlify Site Settings → Environment variables**.
3. On your frontend, point `initChat` to the serverless proxy:

```ts
initChat({
  container: '#chat-widget',
  engineMode: 'api',
  apiUrl: '/.netlify/functions/chat',
})
```

---

## Releasing a New SDK Version

```bash
npm run release:minor   # bumps packages/chatbot-sdk/package.json (e.g. 0.2.0)
git add -A && git commit -m "chore(release): v0.2.0"
git tag v0.2.0
git push origin main --tags   # triggers .github/workflows/ci.yml publish job
```

See [`packages/chatbot-sdk/README.md`](packages/chatbot-sdk/README.md) for the full API and CSS variable reference.
