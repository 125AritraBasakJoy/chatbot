# Trust Bank Chatbot Demo

A demo front-end that reproduces the **Trust Bank PLC.** landing page (tblbd.com) and adds a
Messenger-style, bilingual customer-support chatbot, themed with the bank's brand colors.

The chat widget itself lives in **`packages/chatbot-sdk`** — a self-contained, framework-agnostic
package — so it can be embedded in *any* project, while all Trust-Bank-specific logic (knowledge
corpus, response engines, secure-link journeys) stays in this app.

> **Disclaimer**: This is an unofficial demo built for evaluation/learning. The TBL logo and most
> images are hot-linked from `tblbd.com` for convenience — replace them with your own assets before
> any production use.

## What's in the repo

```
.
├── src/                          # the demo app (this repo's host)
│   ├── chat/
│   │   ├── TblChatWidget.tsx     # mounts the SDK widget for this site (branding, theme, engine)
│   │   └── tblChatService.ts     # TBL engine selector: Tier-2 for logged-in customers, Tier-1 RAG otherwise
│   ├── services/
│   │   ├── chat/
│   │   │   ├── engine/           # RagEngine, AuthedEngine, DocumentAnswerEngine, geminiPrompt
│   │   │   ├── journeys.ts       # service journeys (block card, PIN change, limit, apply card)
│   │   │   ├── profiles.ts       # persona data for card recommendations
│   │   │   ├── secureLinks.ts    # prepare trusted secure-action links (never executed in chat)
│   │   │   └── retrieval/        # client-side RAG retrieval over the content corpus
│   │   ├── content/              # admin-managed knowledge corpus that feeds the RAG answers
│   │   ├── auth/                 # mock auth (admin / user roles)
│   │   └── onboarding/           # digital card application + e-KYC mock + tracking
│   ├── pages/                    # Home, Login, AdminDashboard(+Cockpit), UserDashboard,
│   │                             # SecureAction, Onboarding, ApplicationStatus
│   └── components/               # layout, home, cockpit, onboarding, ui
└── packages/
    └── chatbot-sdk/              # reusable chat widget (see its own README) — publishable
```

## Tech stack

- **React 18** + **Vite** + **TypeScript** (npm workspaces monorepo)
- **PrimeReact** (UI library) + **primeicons**
- **SCSS** with brand color tokens (extracted from tblbd.com's `color-lime.css`)
- **@125aritrabasakjoy/chatbot-sdk** workspace package — the embeddable chat widget (React bundled in)

## Getting started

```bash
npm install
npm run dev        # start dev server
npm run build      # build the SDK + type-check + production build
npm run lint       # ESLint (flat config, typescript-eslint)
npm run preview    # serve the production build
```

### Demo accounts (mock auth)

| Role  | Username | Password  | See                                      |
| ----- | -------- | --------- | ---------------------------------------- |
| Admin | `admin`  | `admin`   | `src/services/auth/mockUsers.ts`         |
| User  | `joy`    | `joy2436` | `src/services/auth/mockUsers.ts`         |

## Features

- Landing page replica: utility bar, mega-menu header, hero slider, quick links, TBL products
  carousel, trusted partners, Trust Money app, animated "Bank at a Glance" counters, footer,
  scroll-to-top button.
- Chatbot widget (via the SDK):
  - Floating action button (bottom-right) with spin animation on open/close + unread badge.
  - Messenger-style window: bot/user bubbles, timestamps, typing indicator, online status.
  - Quick-reply chips, attachment preview, image/file upload.
  - **Bilingual** replies — English, Bangla, and Banglish intent detection, with a language picker.
  - Voice input slot via the Web Speech API (falls back to a "coming soon" reply).
  - Fully themeable with CSS custom properties (no host CSS leakage).
- **Two-tier assistant** (`src/chat/tblChatService.ts`):
  - **Tier-1 (public)** — grounded RAG answers from the bank's own documents; Gemini generates the
    reply live when a key is configured, otherwise a cited document excerpt is returned.
  - **Tier-2 (authenticated)** — personalizes replies for the logged-in customer, detects service
    journeys (block card, PIN change, replacement, limit change, apply card), confirms with the
    customer, and hands back a **secure link** to a trusted channel — it never executes sensitive
    actions inside the chat.

## Architecture

The chat widget talks to a `ChatEngine`:

```ts
interface ChatEngine {
  respond(request: ChatEngineRequest): Promise<ChatEngineResponse>
}
```

All UI/state lives in the SDK (`packages/chatbot-sdk`); this app only supplies an **engine**,
**identity** (`getUser`), **branding** and **theme** via `initChat()` — see
`src/chat/TblChatWidget.tsx`.

```
src/chat/TblChatWidget.tsx  ──initChat──▶  chatbot-sdk (React + components + styles)
        │  engine: createTblChatService()
        ▼
src/services/chat/
  ├── engine/RagEngine.ts        Tier 1 · retrieval + grounding (Gemini or offline excerpts)
  ├── engine/AuthedEngine.ts     Tier 2 · journeys + secure links + personalization
  ├── journeys.ts                journey definitions & keyword/intent matching
  ├── profiles.ts                customer persona → card recommendations
  └── secureLinks.ts             prepare secure actions (stored locally, never performed in chat)
```

## Enabling live answers (Google Gemini)

The Tier-1 assistant can ground answers on the bank's documents and generate a live reply:

1. Get a free API key: https://aistudio.google.com/apikey
2. Create `.env` from the template: `cp .env.example .env`
3. Paste your key: `VITE_GEMINI_API_KEY=...`
4. Restart the dev server: `npm run dev`, then ask the bot anything.

```bash
VITE_GEMINI_API_KEY=your_key      # enables Gemini automatically
VITE_GEMINI_MODEL=gemini-3.6-flash  # optional; defaults to gemini-2.5-flash when unset
```

> ⚠️ **Demo only**: In this browser-direct setup the key is embedded and visible in the browser.
> Before any production deployment, move calls behind a backend.

## Use the chatbot in your own project

The chat widget is published privately on **GitHub Packages** as
`@125aritrabasakjoy/chatbot-sdk`. See
[`packages/chatbot-sdk/README.md`](packages/chatbot-sdk/README.md) for install, integration
(React / vanilla-IIFE / CDN), custom engines, and publishing instructions. A runnable plain-HTML
example is at `packages/chatbot-sdk/examples/vanilla/index.html`.

## Roadmap

- [x] Landing page replica
- [x] Chat widget extracted into a reusable SDK (`packages/chatbot-sdk`)
- [x] Chat, quick replies, attachment upload
- [x] Bilingual (EN / BN / Banglish) replies
- [x] Tier-1 grounded answers (Gemini or offline RAG excerpts)
- [x] Tier-2 authenticated journeys + secure links
- [x] Admin content cockpit feeding the RAG corpus
- [x] Digital card onboarding + e-KYC mock + tracking
- [ ] Own backend / in-house model (replaces browser-direct Gemini)
- [ ] Voice input (speech-to-text + audio sending)
- [x] Publish `@125aritrabasakjoy/chatbot-sdk` to GitHub Packages (private)