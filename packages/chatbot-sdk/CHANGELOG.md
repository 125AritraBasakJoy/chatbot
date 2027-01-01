# Changelog

All notable changes to `@125aritrabasakjoy/chatbot-sdk` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2027-01-01

### Added
- **Shadow DOM Isolation** (`shadowDom: true` by default) to prevent host CSS resets from affecting the widget.
- **Server Proxy Helper** (`@125aritrabasakjoy/chatbot-sdk/server` exporting `createChatProxyHandler`) for Netlify Functions, Next.js App Router, Cloudflare Workers, and Node/Edge runtimes.
- **Zero-AI `RuleEngine`** & handler-enabled `MockEngine` for deterministic e-commerce/admin queries.
- **`OpenAICompatibleEngine`** supporting OpenAI, Groq, OpenRouter, and Ollama with SSE streaming.
- **`GeminiEngine.respondStream`** (`gemini-3.5-flash-lite` default, `streamGenerateContent?alt=sse`) and `AbortSignal` cancellation (`stopGenerating()` / `instance.stop()`).
- **Rich E-Commerce UI**: product/analytics `cards`, `onActionClick` callbacks, safe inline Markdown, file/image attachment previews with size/type validation, and **Retry** button on failed messages.
- **Session Persistence** (`localStorage` / `sessionStorage`) and `clearHistory()`.
- **Accessibility & RTL**: `dir="ltr" | "rtl" | "auto"`, `aria-live="polite"`, `Escape`-to-close, and `prefers-reduced-motion`.
- **Security**: `sanitizeUrl()` to strip `javascript:` / `data:` links and `ChatSdkError` typed error codes.
- **100% Line-Coverage Vitest Suite** (34 tests across 8 files).

### Changed
- Removed all domain-specific (Trust Bank / TBL Nondini) defaults from `config.ts`, `replies.en.ts`, and `replies.bn.ts` in favor of neutral, user-configurable defaults.

## [0.1.0] - 2026-12-01

### Added
- Initial extraction of `@125aritrabasakjoy/chatbot-sdk` with `initChat()`, `MockEngine`, `ApiEngine`, `GeminiEngine`, bilingual EN/BN support, and voice input.
