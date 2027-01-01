export type DocTabId = 'react' | 'angular' | 'vanilla' | 'gemini' | 'server' | 'rules'

export interface DocTab {
  id: DocTabId
  label: string
  filename: string
  description: string
  code: string
}

export const DOC_TABS: DocTab[] = [
  {
    id: 'react',
    label: 'React',
    filename: 'ChatWidget.tsx',
    description:
      'Mount the widget inside a ref with useEffect and clean it up on unmount with destroy(). Works with Vite, Next.js (client component), or CRA.',
    code: `import { useEffect, useRef } from 'react'
import { initChat } from '@125aritrabasakjoy/chatbot-sdk'

export function ChatWidget() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const chat = initChat({
      container: containerRef.current,
      engineMode: 'gemini', // or 'rules' | 'openai' | 'api'
      apiKey: import.meta.env.VITE_GEMINI_API_KEY,
      branding: { name: 'My Store Assistant' },
      theme: {
        vars: {
          '--chatbot-primary': '#6366f1',
          '--chatbot-surface': '#0f172a',
          '--chatbot-text': '#f8fafc',
          '--chatbot-radius': '16px',
        },
      },
      persistence: { enabled: true },
      onActionClick: (action) => {
        console.log('Action:', action.payload)
      },
    })

    return () => chat.destroy()
  }, [])

  return <div ref={containerRef} />
}`,
  },
  {
    id: 'angular',
    label: 'Angular',
    filename: 'chat-widget.component.ts',
    description:
      'Use AfterViewInit and OnDestroy in any Angular standalone or NgModule component. React is bundled inside the SDK—no extra setup needed.',
    code: `import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core'
import { initChat, type ChatInstance } from '@125aritrabasakjoy/chatbot-sdk'

@Component({
  selector: 'app-chat-widget',
  standalone: true,
  template: '<div #chatContainer></div>',
})
export class ChatWidgetComponent implements AfterViewInit, OnDestroy {
  @ViewChild('chatContainer', { static: true })
  container!: ElementRef<HTMLDivElement>

  private chat?: ChatInstance

  ngAfterViewInit(): void {
    this.chat = initChat({
      container: this.container.nativeElement,
      engineMode: 'api',
      apiUrl: '/api/chat',
      branding: { name: 'Angular Support Bot' },
      theme: {
        vars: {
          '--chatbot-primary': '#dd0031',
          '--chatbot-accent': '#10b981',
        },
      },
      features: { voice: true, attachments: true, clearChat: true },
    })
  }

  ngOnDestroy(): void {
    this.chat?.destroy()
  }
}`,
  },
  {
    id: 'vanilla',
    label: 'HTML / CDN',
    filename: 'index.html',
    description:
      'Drop the standalone IIFE bundle into any static HTML, Shopify, WordPress, or Vue/Svelte page with zero build tools.',
    code: `<div id="chat-widget"></div>
<script src="https://your-cdn.example.com/chatbot-sdk.iife.js"></script>
<script>
  const chat = window.ChatbotSdk.initChat({
    container: '#chat-widget',
    engineMode: 'mock',
    branding: {
      name: 'ShopMate',
      greeting: { en: 'Hi! How can I help?' },
    },
    theme: {
      vars: {
        '--chatbot-primary': '#0f62fe',
        '--chatbot-fab-radius': '16px',
      },
    },
  })

  // Programmatic control:
  // chat.open(); chat.send('Show sneakers'); chat.clearHistory();
</script>`,
  },
  {
    id: 'gemini',
    label: 'Gemini & AI',
    filename: 'aiEngine.ts',
    description:
      'Connect Google Gemini (gemini-3.5-flash-lite) or any OpenAI-compatible endpoint (OpenAI, Groq, OpenRouter, Ollama) for full general Q&A.',
    code: `import { initChat } from '@125aritrabasakjoy/chatbot-sdk'

// Option A: Google Gemini
initChat({
  container: '#chat',
  engineMode: 'gemini',
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
  model: 'gemini-3.5-flash-lite',
  systemPrompt: 'You are a helpful assistant.',
})

// Option B: OpenAI / Groq / Ollama (with SSE streaming)
initChat({
  container: '#chat',
  engineMode: 'openai',
  baseUrl: 'https://api.groq.com/openai/v1',
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  model: 'llama-3.3-70b-versatile',
})`,
  },
  {
    id: 'server',
    label: 'Vercel / Server Proxy',
    filename: 'api/chat.ts',
    description:
      'Keep your Gemini or OpenAI API keys strictly on the server using @125aritrabasakjoy/chatbot-sdk/server (works on Vercel Functions, Next.js App Router, and Cloudflare Workers).',
    code: `// 1. Server handler (api/chat.ts on Vercel)
import { createChatProxyHandler } from '@125aritrabasakjoy/chatbot-sdk/server'

const handler = createChatProxyHandler({
  provider: 'gemini', // or 'openai'
  apiKey: process.env.GEMINI_API_KEY!,
  model: 'gemini-3.5-flash-lite',
})

export const POST = (req: Request) => handler(req)
export const OPTIONS = (req: Request) => handler(req)

// 2. Frontend widget (no API key in browser!)
import { initChat } from '@125aritrabasakjoy/chatbot-sdk'

initChat({
  container: '#chat-widget',
  engineMode: 'api',
  apiUrl: '/api/chat',
})`,
  },
  {
    id: 'rules',
    label: 'Zero-AI Rules',
    filename: 'storeRules.ts',
    description:
      'Run deterministic queries (e-commerce catalog cards, order tracking, admin sales analytics) with zero AI API keys.',
    code: `import { initChat } from '@125aritrabasakjoy/chatbot-sdk'

initChat({
  container: '#chat',
  engineMode: 'rules',
  branding: { name: 'Store & Admin Bot' },
  rules: [
    {
      id: 'sales-analytics',
      match: /last\\s*month.*sales/i,
      handle: async () => ({
        language: 'en',
        text: 'Last month revenue: **$48,920** (+14.2% MoM)',
      }),
    },
    {
      id: 'sneakers',
      match: ['sneakers', 'shoes'],
      handle: () => ({
        language: 'en',
        text: 'Top pick:',
        cards: [{
          id: 'sku-1',
          title: 'AeroRun Pro Sneaker',
          price: '$129.00',
          badge: 'Best Seller',
          actions: [{ id: 'add', label: 'Add to Cart', kind: 'primary', payload: { sku: 'sku-1' } }],
        }],
      }),
    },
  ],
  onActionClick: (action) => console.log('Cart action:', action.payload),
})`,
  },
]
