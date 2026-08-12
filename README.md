# Trust Bank Chatbot Demo

A demo front-end that reproduces the **Trust Bank PLC.** landing page (tblbd.com) and adds a
Messenger-style customer-support chatbot, themed with the bank's brand colors.

> **Disclaimer**: This is an unofficial demo built for evaluation/learning. The TBL logo and most
> images are hot-linked from `tblbd.com` for convenience — replace them with your own assets before
> any production use.

## Tech stack

- **React 18** + **Vite** + **TypeScript**
- **PrimeReact** (UI library) + **primeicons**
- **SCSS** with brand color tokens (extracted from tblbd.com's `color-lime.css`)

## Branches

- `main` — initial GitLab template
- `develop` — integration base (empty, derived from `main`)
- `demo` — the working demo (all source + configs)

## Getting started

```bash
npm install
npm run dev        # start dev server
npm run build      # type-check + production build
npm run lint       # ESLint (flat config, typescript-eslint)
npm run preview    # serve the production build
```

## Features

- Landing page replica: utility bar, mega-menu header, hero slider, quick links, TBL products
  carousel, trusted partners, Trust Money app, animated "Bank at a Glance" counters, footer,
  scroll-to-top button.
- Chatbot widget:
  - Floating action button (bottom-right) with spin animation on open/close + unread badge.
  - Messenger-style window: bot/user bubbles, timestamps, typing indicator, online status.
  - Quick-reply chips and attachment preview (remove before send).
  - Image / file upload (shown as previews or file cards in the chat).
  - **Bilingual** replies — English, Bangla, and Banglish intent detection.
  - Voice input slot via the Web Speech API (falls back to a "coming soon" reply).

## Architecture

```
src/
  services/chat/            # reply engine layer (pluggable)
    types.ts                # shared types + ChatEngine contract
    ChatService.ts          # picks the engine (env: VITE_CHAT_ENGINE)
    engine/MockEngine.ts    # rule-based bilingual engine
    engine/ApiEngine.ts     # stub for future backend/LLM API
    intents/classifier.ts   # intent + language detection (en / bn / banglish)
    replies.en.ts           # English reply dataset
    replies.bn.ts           # Bangla reply dataset
  hooks/
    useChat.ts              # all chat state/logic
    useVoiceRecognition.ts  # browser speech-to-text slot
  components/
    chatbot/                # ChatLauncher, ChatWindow, ChatHeader, MessageList,
                            # MessageBubble, ChatInput, QuickReplies,
                            # TypingIndicator, AttachmentPreview
    home/                   # landing page sections
    layout/                 # TopBar, Header, Footer
  data/trustBankData.ts     # content extracted from tblbd.com
  styles/theme.scss         # brand tokens + global styles
```

### Enabling live answers (Google Gemini)

By default the chatbot uses a rule-based `MockEngine` (bilingual but limited). To answer any
question live, point it at the Gemini API:

1. Get a free API key: https://aistudio.google.com/apikey
2. Create `.env` from the template: `cp .env.example .env`
3. Paste your key: `VITE_GEMINI_API_KEY=...` (engine auto-switches to Gemini)
4. Restart the dev server: `npm run dev`, then ask the bot anything.

```bash
VITE_GEMINI_API_KEY=your_key   # enables Gemini automatically
VITE_GEMINI_MODEL=gemini-3.6-flash
VITE_CHAT_ENGINE=gemini        # explicit (optional; auto when the key is set)
```

> ⚠️ **Demo only**: In this browser-direct setup the key is embedded and visible in the browser.
> Before any production deployment, move calls behind a backend or switch to your own API engine
> (`VITE_CHAT_ENGINE=api` + `VITE_CHAT_API_URL`) and remove `VITE_GEMINI_API_KEY`.

### Future: swap in your own model/backend

The UI only talks to `chatService`, which delegates to a `ChatEngine`. To use your own backend,
implement `ApiEngine` and run with:

```bash
VITE_CHAT_ENGINE=api
VITE_CHAT_API_URL=/api/chat   # your endpoint
```

When the time comes to drop Gemini entirely, just remove `src/services/chat/engine/GeminiEngine.ts`
and `geminiPrompt.ts` and stop setting `VITE_GEMINI_API_KEY`.

The voice mic button already delegates to `useVoiceRecognition`; a real speech backend (or the
browser Web Speech API) can be wired in there without UI changes.

## Roadmap

- [x] Landing page replica
- [x] Chat, quick replies, attachment upload
- [x] Bilingual (EN / BN / Banglish) replies
- [x] Live answers via Google Gemini (temporary; own model planned)
- [ ] Own backend / in-house model (replaces Gemini)
- [ ] Voice input (speech-to-text + audio sending)