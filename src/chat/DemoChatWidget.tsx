import { useEffect, useRef } from 'react'
import {
  GeminiEngine,
  MockEngine,
  OpenAICompatibleEngine,
  containsBangla,
  initChat,
  type ChatAction,
  type ChatEngine,
  type ChatInstance,
  type ChatRule,
} from '@125aritrabasakjoy/chatbot-sdk'
import {
  DEMO_PRODUCTS,
  PRODUCT_IMAGES,
  SALES_METRICS,
  type DemoProduct,
} from '../data/demoStoreData'

export interface WidgetDesignConfig {
  primary: string
  primaryDark: string
  accent: string
  pale: string
  surfaceMode: 'light' | 'dark'
  sizePreset: 'compact' | 'default' | 'tall'
  radius: number
  fabShape: 'circle' | 'squircle'
}

export interface DemoWidgetProps {
  botName: string
  design: WidgetDesignConfig
  position: 'bottom-right' | 'bottom-left'
  engineMode: 'rules' | 'gemini' | 'openai'
  apiKey: string
  baseUrl: string
  geminiModel: string
  openaiModel: string
  onAddToCart: (product: DemoProduct) => void
  onReady: (instance: ChatInstance) => void
}

const BANGLISH_HINT =
  /\b(kivabe|koto|dam|bikri|juta|order\s*korbo|delivery\s*koto|amar|apnar|bhalo|bangla|shesh\s*mas)\b/i

const isBnRequest = (text: string, lang?: string): boolean =>
  lang === 'bn' || containsBangla(text) || BANGLISH_HINT.test(text)

const buildStoreRules = (): ChatRule[] => [
  {
    id: 'last-month-sales',
    match: /last\s*month.*(sell|sale|sales|revenue)|monthly\s*sales|analytics|গত\s*মাস|বিক্রি|আয়|bikri|shesh\s*mas/i,
    handle: (req) => {
      const bn = isBnRequest(req.text, req.language)
      return {
        language: bn ? 'bn' : 'en',
        text: bn
          ? `**গত মাসের স্টোর রিপোর্ট (Zero-AI Rule Engine)**\n• মোট আয়: **${SALES_METRICS.lastMonthRevenue}** (${SALES_METRICS.growthMom} MoM)\n• সম্পন্ন অর্ডার: **${SALES_METRICS.lastMonthOrders}টি**\n• শীর্ষ ক্যাটাগরি: **${SALES_METRICS.topCategory}**`
          : `**Last Month Store Analytics (Zero-AI Rule Engine)**\n• Total Revenue: **${SALES_METRICS.lastMonthRevenue}** (${SALES_METRICS.growthMom} MoM)\n• Completed Orders: **${SALES_METRICS.lastMonthOrders}**\n• Top Category: **${SALES_METRICS.topCategory}**`,
        cards: [
          {
            id: 'kpi-report',
            title: bn ? 'মাসিক বিক্রয় রিপোর্ট' : 'Monthly Revenue Report',
            subtitle: `${SALES_METRICS.lastMonthOrders} orders · Avg ${SALES_METRICS.avgOrderValue}`,
            price: SALES_METRICS.lastMonthRevenue,
            badge: SALES_METRICS.growthMom,
          },
        ],
      }
    },
  },
  {
    id: 'catalog-sneakers',
    match: /sneaker|shoe|watch|headphone|backpack|pack|product|catalog|shop|জুতা|স্নিকার|ঘড়ি|পণ্য|juta|dam|koto/i,
    handle: (req) => {
      const bn = isBnRequest(req.text, req.language)
      const q = req.text.toLowerCase()
      const matched = DEMO_PRODUCTS.filter(
        (p) =>
          q.includes(p.category.toLowerCase()) ||
          p.name.toLowerCase().split(' ').some((w) => w.length > 3 && q.includes(w)),
      )
      const list = matched.length > 0 ? matched : DEMO_PRODUCTS.slice(0, 2)
      return {
        language: bn ? 'bn' : 'en',
        text: bn
          ? '**PulseStore**-এর জনপ্রিয় পণ্যগুলো দেখুন। **Add to Cart** ক্লিক করে লাইভ কার্টে যোগ করুন:'
          : 'Here are matching products from **PulseStore**. Click **Add to Cart** to update your live cart:',
        cards: list.map((p) => ({
          id: p.id,
          title: p.name,
          subtitle: p.description,
          price: p.priceLabel,
          badge: p.badge,
          imageUrl: PRODUCT_IMAGES[p.id],
          actions: [
            {
              id: `add-${p.id}`,
              label: bn ? 'কার্টে যোগ করুন' : 'Add to Cart',
              kind: 'primary',
              payload: { type: 'add_to_cart', productId: p.id },
            },
          ],
        })),
      }
    },
  },
  {
    id: 'shipping-policy',
    match: /ship|shipping|deliver|delivery|শিপিং|ডেলিভারি/i,
    handle: (req) => {
      const bn = isBnRequest(req.text, req.language)
      return {
        language: bn ? 'bn' : 'en',
        text: bn
          ? '**PulseStore ডেলিভারি**: **$75**-এর বেশি অর্ডারে ফ্রি এক্সপ্রেস ডেলিভারি (২–৩ কার্যদিবস)। স্ট্যান্ডার্ড চার্জ **$6.99**।'
          : '**PulseStore Shipping**: Free express shipping on orders over **$75** (2–3 business days). Standard shipping is **$6.99**.',
      }
    },
  },
  {
    id: 'return-policy',
    match: /return|refund|exchange|warranty|রিটার্ন|রিফান্ড|ফেরত/i,
    handle: (req) => {
      const bn = isBnRequest(req.text, req.language)
      return {
        language: bn ? 'bn' : 'en',
        text: bn
          ? '**রিটার্ন ও ওয়ারেন্টি**: অব্যবহৃত পণ্যে ৩০ দিনের সহজ রিটার্ন সুবিধা এবং ইলেকট্রনিক্সে **১ বছরের ওয়ারেন্টি**।'
          : '**Returns & Warranty**: 30-day hassle-free returns on all unworn/unused items, plus a **1-year hardware warranty** on wearables and audio.',
      }
    },
  },
  {
    id: 'order-status',
    match: /order\s*#?\d+|track|অর্ডার|ট্র্যাক/i,
    handle: (req) => {
      const bn = isBnRequest(req.text, req.language)
      return {
        language: bn ? 'bn' : 'en',
        text: bn
          ? `**${req.text}**-এর স্ট্যাটাস: এক্সপ্রেস কুরিয়ারে ডেলিভারির পথে আছে (আজ সন্ধ্যা ৬টার মধ্যে পৌঁছাবে)।`
          : `Order status for **${req.text}**: Out for delivery with Express Courier (ETA today by 6:00 PM).`,
      }
    },
  },
  {
    id: 'store-contact',
    match: /contact|support|email|phone|hours|about\s*store|যোগাযোগ|সাপোর্ট/i,
    handle: (req) => {
      const bn = isBnRequest(req.text, req.language)
      return {
        language: bn ? 'bn' : 'en',
        text: bn
          ? '**PulseStore সাপোর্ট**: `support@pulsestore.demo` · সোম–শনি সকাল ৯টা–রাত ৮টা। পণ্য, ডেলিভারি বা গত মাসের বিক্রি সম্পর্কে জিজ্ঞাসা করুন!'
          : '**PulseStore Support**: Reach us at `support@pulsestore.demo` · Mon–Sat 9 AM–8 PM. Ask about products, shipping, returns, or last month’s sales!',
      }
    },
  },
]

const STORE_FALLBACKS = {
  en: [
    'I am currently in **Store-Only (No-AI) Mode**. Ask me about **PulseStore products** (`show sneakers`), **shipping**, **returns**, **order tracking**, or **last month’s sales** — or connect a Gemini key in the Customizer for any general question!',
  ],
  bn: [
    'আমি এখন **Store-Only (No-AI) মোডে** আছি। আপনি **পণ্য** (`show sneakers`), **ডেলিভারি**, **রিটার্ন**, **অর্ডার ট্র্যাকিং** বা **গত মাসের বিক্রি** সম্পর্কে বাংলায় বা Banglish-এ জিজ্ঞাসা করতে পারেন!',
  ],
}

const SIZE_MAP = {
  compact: { width: '330px', height: '460px' },
  default: { width: '380px', height: '540px' },
  tall: { width: '420px', height: '620px' },
}

export const DemoChatWidget = ({
  botName,
  design,
  position,
  engineMode,
  apiKey,
  baseUrl,
  geminiModel,
  openaiModel,
  onAddToCart,
  onReady,
}: DemoWidgetProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const addToCartRef = useRef(onAddToCart)
  addToCartRef.current = onAddToCart
  const onReadyRef = useRef(onReady)
  onReadyRef.current = onReady

  useEffect(() => {
    const element = containerRef.current
    if (!element) return

    const trimmedKey = apiKey.trim()
    const isAiActive = engineMode !== 'rules' && trimmedKey.length > 0
    const storeRules = buildStoreRules()
    const storeOnlyEngine = new MockEngine({
      rules: storeRules,
      fallbackReplies: STORE_FALLBACKS,
    })

    const generalSystemPrompt =
      `You are ${botName || 'PulseBot'}, a versatile, intelligent AI assistant embedded on PulseStore. ` +
      `You understand English, Bangla (Bengali script), and Banglish (Bangla written in Latin letters like "kivabe", "last month er bikri koto"). ` +
      `If the user writes in Bangla or Banglish, reply in natural Bangla (Bengali script). Otherwise reply in English. ` +
      `Answer ANY question the user asks—general knowledge, coding, math, writing, or advice—clearly and concisely. ` +
      `If asked about PulseStore: products are AeroRun Pro Sneaker ($129), PulseWatch S4 ($249), EchoStudio ANC ($179), Nomad Tech Pack 24L ($98); last month revenue was $48,920 across 612 orders (+14.2% MoM); free shipping over $75; 30-day returns.`

    const hybridEngine: ChatEngine = {
      async respond(request) {
        if (!isAiActive) {
          return storeOnlyEngine.respond(request)
        }

        const q = request.text.trim()
        const explicitCardMatch =
          /^(show\s+sneakers|last\s+month\s+sales|show\s+products|show\s+catalog|জুতা\s+দেখাও|গত\s*মাসের\s*বিক্রি)$/i.test(
            q,
          )
        if (explicitCardMatch) {
          return storeOnlyEngine.respond(request)
        }

        try {
          if (engineMode === 'gemini') {
            const gemini = new GeminiEngine({
              apiKey: trimmedKey,
              model: geminiModel.trim() || 'gemini-3.5-flash-lite',
              systemPrompt: generalSystemPrompt,
            })
            return await gemini.respond(request)
          }

          const openai = new OpenAICompatibleEngine({
            apiKey: trimmedKey,
            baseUrl: baseUrl.trim() || 'https://api.openai.com/v1',
            model: openaiModel.trim() || 'gpt-4o-mini',
            systemPrompt: generalSystemPrompt,
          })
          return await openai.respond(request)
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'AI request failed'
          return {
            language: request.language ?? 'en',
            text: `**AI Provider Error:** ${msg}\n\nCheck your API key/model in the Customizer, or switch to **Zero-AI Store Mode** for instant store answers.`,
          }
        }
      },
    }

    const isDark = design.surfaceMode === 'dark'
    const dims = SIZE_MAP[design.sizePreset]

    const instance = initChat({
      container: element,
      engine: hybridEngine,
      branding: {
        name: botName || 'PulseBot',
        statusText: isAiActive
          ? `${engineMode === 'gemini' ? 'Gemini' : 'AI'} Live`
          : 'Store Info Mode',
        greeting: {
          en: isAiActive
            ? `Hi! I'm **${botName || 'PulseBot'}** (${engineMode === 'gemini' ? 'Gemini' : 'AI'} connected). Ask me **any question** (English, Bangla, or Banglish) or try **show sneakers**!`
            : `Hi! I'm **${botName || 'PulseBot'}**. Ask me anything about **PulseStore** (products, shipping, returns, **last month's sales**) in English, Bangla, or Banglish!`,
          bn: isAiActive
            ? `হ্যালো! আমি **${botName || 'PulseBot'}** (${engineMode === 'gemini' ? 'Gemini' : 'AI'} সংযুক্ত)। বাংলা, Banglish বা ইংরেজিতে **যেকোনো প্রশ্ন** করুন!`
            : `হ্যালো! আমি **${botName || 'PulseBot'}**। **PulseStore**-এর পণ্য, ডেলিভারি, রিটার্ন বা **গত মাসের বিক্রি** সম্পর্কে বাংলা বা Banglish-এ জিজ্ঞাসা করুন!`,
        },
        quickReplies: {
          en: isAiActive
            ? ['Explain quantum computing', 'Show sneakers', 'Last month sales']
            : ['Show sneakers', 'Last month sales', 'Shipping policy', 'Returns'],
          bn: ['জুতা দেখাও', 'গত মাসের বিক্রি', 'ডেলিভারি চার্জ', 'রিটার্ন নীতি'],
        },
      },
      theme: {
        vars: {
          '--chatbot-primary': design.primary,
          '--chatbot-primary-dark': design.primaryDark,
          '--chatbot-accent': design.accent,
          '--chatbot-pale': design.pale,
          '--chatbot-surface': isDark ? '#0f172a' : '#ffffff',
          '--chatbot-gray': isDark ? '#111827' : '#f4f4f4',
          '--chatbot-bubble-bot': isDark ? '#1e293b' : '#ffffff',
          '--chatbot-text': isDark ? '#f8fafc' : '#1a1a1a',
          '--chatbot-text-muted': isDark ? '#94a3b8' : '#6b7280',
          '--chatbot-border': isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)',
          '--chatbot-radius': `${design.radius}px`,
          '--chatbot-window-width': dims.width,
          '--chatbot-window-height': dims.height,
          '--chatbot-fab-radius': design.fabShape === 'circle' ? '50%' : '16px',
        },
      },
      languages: ['en', 'bn'],
      features: {
        languageSelect: true,
        voice: true,
        quickReplies: true,
        attachments: true,
        clearChat: true,
      },
      persistence: {
        enabled: true,
        storageKey: 'pulsestore_sdk_demo',
      },
      position,
      isLive: isAiActive,
      onActionClick: (action: ChatAction) => {
        const productId = action.payload?.productId
        if (action.payload?.type === 'add_to_cart' && typeof productId === 'string') {
          const found = DEMO_PRODUCTS.find((p) => p.id === productId)
          if (found) addToCartRef.current(found)
        }
      },
    })

    onReadyRef.current(instance)
    return () => instance.destroy()
  }, [
    botName,
    design,
    position,
    engineMode,
    apiKey,
    baseUrl,
    geminiModel,
    openaiModel,
  ])

  return <div ref={containerRef} />
}
