# @125aritrabasakjoy/chatbot-sdk

A self-contained, framework-agnostic chatbot widget. Mount it into any web page — React, Vue,
Angular, Svelte, or plain HTML — and drive its behavior with a per-project engine and theme.
Originally extracted from the **Trust Bank** demo (this monorepo's root app).

The SDK ships everything it needs: React is bundled in, the stylesheet is injected and scoped at
runtime, and no framework or CSS setup is required on the host site.

> Published privately to **GitHub Packages**. Install with the scoped name below; your `.npmrc`
> must authenticate against `https://npm.pkg.github.com/` (see "Publishing to GitHub Packages").

## Install

```bash
npm install @125aritrabasakjoy/chatbot-sdk   # private GitHub Packages registry
# or, while developing locally:
npm install @125aritrabasakjoy/chatbot-sdk@file:./packages/chatbot-sdk
```

## Quick start

```ts
import { initChat } from '@125aritrabasakjoy/chatbot-sdk'

const chat = initChat({
  container: '#chat-widget',        // CSS selector or HTMLElement
  engineMode: 'mock',               // 'mock' | 'api' | 'gemini' — ignored if engine is set
  branding: {
    name: 'Support Bot',
    statusText: 'Online',
    greeting: { en: 'Hi! Ask me anything.', bn: 'হাই! কিছু জিজ্ঞাসা করুন।' },
  },
  theme: {
    vars: { '--chatbot-primary': '#0f62fe', '--chatbot-radius': '14px' },
  },
  languages: ['en', 'bn'],
  features: { voice: true, languageSelect: true, quickReplies: true },
  position: 'bottom-right',         // 'bottom-right' | 'bottom-left'
})
```

`initChat` returns `{ open(), close(), send(text), destroy() }` for programmatic control.

## Public API

- `initChat(config): ChatInstance` — mount the widget. Returns `{ open, close, send, destroy }`.
- `createChatService({ engine })` — wrap any engine into a service.
- Engines: `MockEngine`, `ApiEngine`, `GeminiEngine` (or pass your own `ChatEngine`).
- Helpers: `detectIntent` / `isLanguageSelectionRequest` (intent + language detection),
  `enIntents` / `bnIntents` and fallback reply datasets, `DEFAULT_THEME`.

## Custom engine (your logic)

The widget is a shell — all bank/product-specific answers come from an engine you provide. The
engine is an async function receiving a full request and returning a reply:

```ts
import { initChat } from '@125aritrabasakjoy/chatbot-sdk'
import type { ChatEngine } from '@125aritrabasakjoy/chatbot-sdk'

const myEngine: ChatEngine = {
  async respond(request) {
    // request: { text, language, history, user, context, ... }
    return { text: 'My project-specific answer', language: request.language ?? 'en' }
  },
}

initChat({ container: '#chat', engine: myEngine })
```

The request includes the resolved `ChatUser` (from the config's `getUser` callback) and any
retrieved document `context` — so replies can be personalized and grounded per project. A complete
real-world engine (RAG + authenticated journeys) lives at `src/services/chat/engine/*` in this
repo's root app; see `src/chat/tblChatService.ts` for how it's injected.

## Theming

Branding text is per-language (keys are `'en' | 'bn'`). Visual theming uses CSS custom properties
applied to the widget's mount element (scoped to `.chatbot`):

| Variable                  | Default     | Purpose                        |
| ------------------------- | ----------- | ------------------------------ |
| `--chatbot-primary`       | `#00793e`   | Brand color (TBL green)        |
| `--chatbot-primary-dark`  | `#006400`   | Darker brand shade             |
| `--chatbot-accent`        | `#8cba00`   | Highlights / accents           |
| `--chatbot-pale`          | `#c9e4c0`   | Light brand tint               |
| `--chatbot-dark`          | `#1a1a1a`   | Dark text / headers            |
| `--chatbot-white`         | `#ffffff`   | Surfaces / bubbles             |
| `--chatbot-gray`          | `#f4f4f4`   | Muted backgrounds              |
| `--chatbot-danger`        | `#c86303`   | Errors / warnings              |
| `--chatbot-radius`        | `12px`      | Widget window corner radius    |
| `--chatbot-font`          | Roboto      | Widget font stack              |

Or restyle the scoped `.chatbot` / `.chatbot__*` classes directly for a structural redesign —
no widget internals need changing.

## Integrate into your project

### React

```tsx
import { useEffect, useRef } from 'react'
import { initChat } from '@125aritrabasakjoy/chatbot-sdk'

export default function ChatWidget() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = containerRef.current
    if (!element) return
    const chat = initChat({ container: element, engineMode: 'mock' })
    return () => chat.destroy()
  }, [])

  return <div ref={containerRef} />
}
```

### Any other framework / plain HTML (IIFE)

The standalone bundle needs no bundler and no framework:

```html
<div id="chat-widget"></div>
<script src="/dist/chatbot-sdk.iife.js"></script>
<script>
  window.ChatbotSdk.initChat({
    container: '#chat-widget',
    engineMode: 'mock',
    branding: { name: 'Support Bot' },
    theme: { vars: { '--chatbot-primary': '#0f62fe' } },
  })
</script>
```

You can host `chatbot-sdk.iife.js` on any static CDN and load it like any other script tag.
For Vue / Angular / Svelte, mount it the same way as the React example — inside a lifecycle hook
that calls `destroy()` on teardown.

See [`examples/vanilla/index.html`](examples/vanilla/index.html) for a runnable plain-HTML demo.

## Publishing to GitHub Packages

The package is scoped to the GitHub owner (`@125aritrabasakjoy/chatbot-sdk`) and its
`publishConfig.registry` points at GitHub Packages, so publishing is a normal `npm publish`:

```bash
npm run build -w @125aritrabasakjoy/chatbot-sdk                       # build dist/ (JS + types)
npm pack --dry-run -w @125aritrabasakjoy/chatbot-sdk                  # preview the tarball contents
npm publish -w @125aritrabasakjoy/chatbot-sdk                         # publish (runs prepublishOnly build first)
```

Consumers must point their `.npmrc` (or `~/.npmrc`) at GitHub Packages with a token that has
`read:packages` for this repo:

```ini
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
@125aritrabasakjoy:registry=https://npm.pkg.github.com/
```

Notes:

- The package `files` field ships only `dist/` (ESM bundle + `.iife.js` + `types/`).
- `prepublishOnly` runs the build automatically, so the published tarball is always up to date.
- The GitHub token used to publish needs the `write:packages` scope.
- Bump `version` before each publish (`npm version patch -w @125aritrabasakjoy/chatbot-sdk`).

## Build

```bash
npm run build -w @125aritrabasakjoy/chatbot-sdk      # outputs dist/chatbot-sdk.js (ESM) + .iife.js + types/
```

## API reference

Full types live in `src/config.ts` and `src/services/chat/types.ts`.
