import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { ChatInstance } from '@125aritrabasakjoy/chatbot-sdk'
import {
  BarChart3,
  BookOpen,
  Bot,
  Check,
  Copy,
  Cpu,
  Layers,
  MessageSquare,
  Palette,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
  Zap,
} from 'lucide-react'
import { DemoChatWidget, type WidgetDesignConfig } from './chat/DemoChatWidget'
import { CustomSelect } from './components/CustomSelect'
import { DOC_TABS, type DocTabId } from './data/docsSnippets'
import {
  DEMO_PRODUCTS,
  PRODUCT_IMAGES,
  SALES_METRICS,
  THEME_PRESETS,
  type DemoProduct,
} from './data/demoStoreData'

gsap.registerPlugin(ScrollTrigger)

interface CartItem {
  product: DemoProduct
  qty: number
}

export function App() {
  const rootRef = useRef<HTMLDivElement>(null)
  const chatRef = useRef<ChatInstance | null>(null)

  const [botName, setBotName] = useState('PulseBot')
  const [design, setDesign] = useState<WidgetDesignConfig>({
    primary: THEME_PRESETS[0].primary,
    primaryDark: THEME_PRESETS[0].primaryDark,
    accent: THEME_PRESETS[0].accent,
    pale: THEME_PRESETS[0].pale,
    surfaceMode: 'dark',
    sizePreset: 'default',
    radius: 16,
    fabShape: 'circle',
  })
  const [position, setPosition] = useState<'bottom-right' | 'bottom-left'>('bottom-right')
  const [engineMode, setEngineMode] = useState<'rules' | 'gemini' | 'openai'>('rules')
  const [apiKey, setApiKey] = useState('')
  const [baseUrl, setBaseUrl] = useState('https://api.openai.com/v1')
  const [geminiModel, setGeminiModel] = useState('gemini-3.5-flash-lite')
  const [openaiModel, setOpenaiModel] = useState('gpt-4o-mini')

  const [activeDoc, setActiveDoc] = useState<DocTabId>('react')
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const totalItems = useMemo(() => cart.reduce((sum, i) => sum + i.qty, 0), [cart])
  const totalPrice = useMemo(
    () => cart.reduce((sum, i) => sum + i.product.price * i.qty, 0),
    [cart],
  )

  const handleAddToCart = useCallback((product: DemoProduct) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, qty: item.qty + 1 } : item,
        )
      }
      return [...prev, { product, qty: 1 }]
    })
    setToast(`Added ${product.name} to cart`)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    const el = rootRef.current
    if (!el) return

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('[data-hero]', {
          y: 28,
          opacity: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
        })

        gsap.to('[data-float]', {
          y: -10,
          duration: 2.6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })

        const animateGroup = (selector: string) => {
          gsap.from(selector, {
            y: 30,
            opacity: 0,
            duration: 0.65,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: selector,
              start: 'top 85%',
              once: true,
            },
          })
        }

        animateGroup('[data-bento-card]')
        animateGroup('[data-product-card]')
        animateGroup('[data-kpi-card]')
        animateGroup('[data-customizer]')
        animateGroup('[data-docs]')

        gsap.to('.scroll-progress', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.25,
          },
        })

        gsap.to('.demo-glow--indigo', {
          y: 90,
          x: 40,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1,
          },
        })

        const revCounter = { val: 0 }
        const revEl = el.querySelector('[data-kpi-revenue]')
        if (revEl) {
          gsap.to(revCounter, {
            val: 48920,
            duration: 1.4,
            ease: 'power2.out',
            scrollTrigger: { trigger: revEl, start: 'top 88%', once: true },
            onUpdate: () => {
              revEl.textContent = `$${Math.round(revCounter.val).toLocaleString()}`
            },
          })
        }

        const ordCounter = { val: 0 }
        const ordEl = el.querySelector('[data-kpi-orders]')
        if (ordEl) {
          gsap.to(ordCounter, {
            val: 612,
            duration: 1.2,
            ease: 'power2.out',
            scrollTrigger: { trigger: ordEl, start: 'top 88%', once: true },
            onUpdate: () => {
              ordEl.textContent = `${Math.round(ordCounter.val)}`
            },
          })
        }
      }, el)

      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [])

  const triggerPrompt = (prompt: string) => {
    chatRef.current?.open()
    window.setTimeout(() => {
      chatRef.current?.send(prompt)
    }, 120)
  }

  const isDark = design.surfaceMode === 'dark'
  const codeSnippet = `initChat({
  container: '#chat-widget',
  engineMode: '${engineMode}',${
    engineMode !== 'rules'
      ? `\n  apiKey: 'YOUR_API_KEY',\n  model: '${engineMode === 'gemini' ? geminiModel : openaiModel}',`
      : ''
  }
  branding: { name: '${botName || 'PulseBot'}' },
  theme: {
    vars: {
      '--chatbot-primary': '${design.primary}',
      '--chatbot-accent': '${design.accent}',
      '--chatbot-surface': '${isDark ? '#0f172a' : '#ffffff'}',
      '--chatbot-text': '${isDark ? '#f8fafc' : '#1a1a1a'}',
      '--chatbot-radius': '${design.radius}px',
      '--chatbot-fab-radius': '${design.fabShape === 'circle' ? '50%' : '16px'}',
    },
  },
  position: '${position}',
  persistence: { enabled: true },
})`

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(id)
      window.setTimeout(() => setCopiedKey(null), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  const currentDoc = DOC_TABS.find((t) => t.id === activeDoc) ?? DOC_TABS[0]

  return (
    <div ref={rootRef} className="demo-shell">
      <div className="scroll-progress" aria-hidden="true" />
      <div className="demo-glow demo-glow--indigo" aria-hidden="true" />
      <div className="demo-glow demo-glow--emerald" aria-hidden="true" />

      <header className="demo-nav">
        <div className="demo-container demo-nav__inner">
          <a href="#top" className="demo-brand">
            <span className="demo-brand__mark">
              <Bot size={18} />
            </span>
            <span>PulseStore</span>
            <span className="demo-brand__tag">SDK Demo</span>
          </a>

          <nav className="demo-nav__links" aria-label="Primary">
            <a href="#features">Features</a>
            <a href="#storefront">Storefront</a>
            <a href="#customizer">Theme &amp; AI</a>
            <a href="#docs">Docs (React / Angular)</a>
          </nav>

          <div className="demo-nav__actions">
            <button
              type="button"
              className="demo-btn demo-btn--ghost"
              onClick={() => setCartOpen(true)}
              aria-label="Open shopping cart"
            >
              <ShoppingBag size={16} />
              <span>Cart</span>
              {totalItems > 0 && <span className="demo-pill">{totalItems}</span>}
            </button>
            <button
              type="button"
              className="demo-btn demo-btn--primary"
              onClick={() => chatRef.current?.open()}
            >
              <MessageSquare size={16} />
              <span>Launch Bot</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="demo-hero demo-container">
          <div className="demo-hero__content">
            <div className="demo-badge" data-hero>
              <Sparkles size={14} />
              <span>@125aritrabasakjoy/chatbot-sdk · Framework-Agnostic</span>
            </div>

            <h1 className="demo-hero__title" data-hero>
              Drop-in AI &amp; Rule-Driven{' '}
              <span className="demo-gradient-text">Chat SDK</span> for Any Product.
            </h1>

            <p className="demo-hero__subtitle" data-hero>
              Connect a <strong>Gemini API key</strong> to answer any question across the web,
              or run in <strong>Store-Only Mode</strong> with zero AI keys for product cards,
              shipping, returns, and last month&apos;s sales analytics.
            </p>

            <div className="demo-hero__cta" data-hero>
              <button
                type="button"
                className="demo-btn demo-btn--primary demo-btn--lg"
                onClick={() => triggerPrompt('Show sneakers')}
              >
                <ShoppingBag size={18} />
                <span>Try E-Commerce Cards</span>
              </button>
              <button
                type="button"
                className="demo-btn demo-btn--outline demo-btn--lg"
                onClick={() => triggerPrompt('What about last month sales?')}
              >
                <BarChart3 size={18} />
                <span>Ask Last Month&apos;s Sales (No AI)</span>
              </button>
            </div>
          </div>

          <div className="demo-hero__preview" data-hero>
            <div className="preview-card" data-float>
              <div className="preview-card__top">
                <span className="preview-dot preview-dot--red" />
                <span className="preview-dot preview-dot--amber" />
                <span className="preview-dot preview-dot--green" />
                <span className="preview-card__title">Hybrid AI + Store Rules</span>
              </div>
              <div className="preview-card__body">
                <div className="preview-msg preview-msg--user">
                  What about last month&apos;s sales?
                </div>
                <div className="preview-msg preview-msg--bot">
                  <strong>Last Month Store Analytics</strong>
                  <span>Revenue: {SALES_METRICS.lastMonthRevenue} ({SALES_METRICS.growthMom})</span>
                  <span>Orders: {SALES_METRICS.lastMonthOrders} · {SALES_METRICS.topCategory}</span>
                </div>
                <div className="preview-msg preview-msg--user">Show sneakers</div>
                <div className="preview-mini-card">
                  <div>
                    <strong>AeroRun Pro Sneaker</strong>
                    <span>$129.00 · Best Seller</span>
                  </div>
                  <button
                    type="button"
                    className="demo-btn demo-btn--primary demo-btn--sm"
                    onClick={() => triggerPrompt('Show sneakers')}
                  >
                    Test Live
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="demo-section demo-container">
          <div className="section-head">
            <span className="section-kicker">All Features · Interactive</span>
            <h2>Built for Every Framework &amp; Theme</h2>
          </div>

          <div className="bento-grid">
            <article className="bento-card" data-bento-card>
              <div className="bento-icon"><Zap size={20} /></div>
              <h3>Zero-AI Store Mode</h3>
              <p>
                Without an API key, answers all store info: products, shipping, returns,
                order tracking, and monthly sales analytics.
              </p>
              <button type="button" className="bento-try" onClick={() => triggerPrompt('Shipping policy')}>
                Try: Shipping policy →
              </button>
            </article>

            <article className="bento-card" data-bento-card>
              <div className="bento-icon"><Cpu size={20} /></div>
              <h3>Gemini &amp; OpenAI Q&amp;A</h3>
              <p>
                Connect Gemini (`gemini-3.5-flash-lite`) or OpenAI/Groq/Ollama to answer any general
                question while keeping rich store cards.
              </p>
              <a href="#customizer" className="bento-try">Connect API key →</a>
            </article>

            <article className="bento-card" data-bento-card>
              <div className="bento-icon"><Layers size={20} /></div>
              <h3>Rich Cards &amp; Callbacks</h3>
              <p>
                Render product cards, badges, attachments, and trigger host JS callbacks
                like <code>Add to Cart</code> live.
              </p>
              <button type="button" className="bento-try" onClick={() => triggerPrompt('Show sneakers')}>
                Try: Product cards →
              </button>
            </article>

            <article className="bento-card" data-bento-card>
              <div className="bento-icon"><Palette size={20} /></div>
              <h3>Full Theme &amp; Shape</h3>
              <p>
                Match any site with Light/Dark surface, custom color pickers, corner radius,
                window size, and launcher shape.
              </p>
              <a href="#customizer" className="bento-try">Customize theme →</a>
            </article>
          </div>
        </section>

        <section id="storefront" className="demo-section demo-container">
          <div className="section-head section-head--row">
            <div>
              <span className="section-kicker">Interactive E-Commerce Demo</span>
              <h2>Synced Storefront &amp; Chat Cart</h2>
            </div>
            <p className="section-note">
              Add items here or directly from the chatbot&apos;s product cards.
            </p>
          </div>

          <div className="product-grid">
            {DEMO_PRODUCTS.map((product) => (
              <article key={product.id} className="product-card" data-product-card>
                <div className="product-card__media">
                  <img src={PRODUCT_IMAGES[product.id]} alt={product.name} />
                  <span className="product-card__badge">{product.badge}</span>
                </div>
                <div className="product-card__body">
                  <span className="product-card__cat">{product.category}</span>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <div className="product-card__footer">
                    <span className="product-card__price">{product.priceLabel}</span>
                    <button
                      type="button"
                      className="demo-btn demo-btn--primary demo-btn--sm"
                      onClick={() => handleAddToCart(product)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="analytics" className="demo-section demo-container">
          <div className="section-head section-head--row">
            <div>
              <span className="section-kicker">No-AI Admin Panel Mode</span>
              <h2>Query Live Store Metrics Without an LLM</h2>
            </div>
            <button
              type="button"
              className="demo-btn demo-btn--outline"
              onClick={() => triggerPrompt('What about last month sales?')}
            >
              <BarChart3 size={16} />
              <span>Run Sales Query in Bot</span>
            </button>
          </div>

          <div className="kpi-grid">
            <div className="kpi-card" data-kpi-card>
              <span className="kpi-label">Last Month Revenue</span>
              <strong className="kpi-value" data-kpi-revenue>
                {SALES_METRICS.lastMonthRevenue}
              </strong>
              <span className="kpi-delta">{SALES_METRICS.growthMom} vs prior month</span>
            </div>
            <div className="kpi-card" data-kpi-card>
              <span className="kpi-label">Completed Orders</span>
              <strong className="kpi-value" data-kpi-orders>
                {SALES_METRICS.lastMonthOrders}
              </strong>
              <span className="kpi-delta">Avg {SALES_METRICS.avgOrderValue} / order</span>
            </div>
            <div className="kpi-card" data-kpi-card>
              <span className="kpi-label">Top Category</span>
              <strong className="kpi-value">{SALES_METRICS.topCategory}</strong>
              <span className="kpi-delta">Conversion {SALES_METRICS.conversionRate}</span>
            </div>
          </div>
        </section>

        <section id="customizer" className="demo-section demo-container">
          <div className="section-head">
            <span className="section-kicker">Live Theme, Design &amp; AI Playground</span>
            <h2>Match Your Brand &amp; Connect Your AI</h2>
          </div>

          <div className="customizer-grid" data-customizer>
            <div className="customizer-panel">
              <div className="field-row">
                <div className="field">
                  <label htmlFor="bot-name">Chatbot Name</label>
                  <input
                    id="bot-name"
                    type="text"
                    value={botName}
                    onChange={(e) => setBotName(e.target.value)}
                    placeholder="Enter bot name..."
                  />
                </div>
                <CustomSelect
                  label="Widget Surface"
                  value={design.surfaceMode}
                  options={[
                    { value: 'dark', label: 'Dark Mode' },
                    { value: 'light', label: 'Light Mode' },
                  ]}
                  onChange={(val) => setDesign((d) => ({ ...d, surfaceMode: val }))}
                />
              </div>

              <div className="field">
                <span className="field-label">Theme Presets &amp; Custom Colors</span>
                <div className="swatch-row">
                  {THEME_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className={`swatch-btn ${design.primary === preset.primary ? 'is-active' : ''}`}
                      onClick={() =>
                        setDesign((d) => ({
                          ...d,
                          primary: preset.primary,
                          primaryDark: preset.primaryDark,
                          accent: preset.accent,
                          pale: preset.pale,
                        }))
                      }
                    >
                      <span className="swatch-dot" style={{ backgroundColor: preset.primary }} />
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="pick-primary">Primary Color</label>
                  <div className="color-input">
                    <input
                      id="pick-primary"
                      type="color"
                      value={design.primary}
                      onChange={(e) =>
                        setDesign((d) => ({
                          ...d,
                          primary: e.target.value,
                          primaryDark: e.target.value,
                        }))
                      }
                    />
                    <span>{design.primary}</span>
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="pick-accent">Accent Color</label>
                  <div className="color-input">
                    <input
                      id="pick-accent"
                      type="color"
                      value={design.accent}
                      onChange={(e) =>
                        setDesign((d) => ({ ...d, accent: e.target.value }))
                      }
                    />
                    <span>{design.accent}</span>
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="radius-range">Radius ({design.radius}px)</label>
                  <input
                    id="radius-range"
                    type="range"
                    min={4}
                    max={24}
                    value={design.radius}
                    onChange={(e) =>
                      setDesign((d) => ({ ...d, radius: Number(e.target.value) }))
                    }
                  />
                </div>
              </div>

              <div className="field-row">
                <CustomSelect
                  label="Window Size"
                  value={design.sizePreset}
                  options={[
                    { value: 'compact', label: 'Compact (330×460)' },
                    { value: 'default', label: 'Default (380×540)' },
                    { value: 'tall', label: 'Tall (420×620)' },
                  ]}
                  onChange={(val) => setDesign((d) => ({ ...d, sizePreset: val }))}
                />
                <CustomSelect
                  label="Launcher Shape"
                  value={design.fabShape}
                  options={[
                    { value: 'circle', label: 'Circle Bubble' },
                    { value: 'squircle', label: 'Rounded Squircle' },
                  ]}
                  onChange={(val) => setDesign((d) => ({ ...d, fabShape: val }))}
                />
                <CustomSelect
                  label="Position"
                  value={position}
                  options={[
                    { value: 'bottom-right', label: 'Bottom Right' },
                    { value: 'bottom-left', label: 'Bottom Left' },
                  ]}
                  onChange={setPosition}
                />
              </div>

              <div className="field-row">
                <CustomSelect
                  label="Engine Mode"
                  value={engineMode}
                  options={[
                    { value: 'rules', label: 'Store-Only Mode (No AI Key)' },
                    { value: 'gemini', label: 'Google Gemini (All Q&A + Store)' },
                    { value: 'openai', label: 'OpenAI-Compatible (OpenAI / Groq / Ollama)' },
                  ]}
                  onChange={setEngineMode}
                />
              </div>

              {engineMode !== 'rules' && (
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="ai-key">
                      {engineMode === 'gemini' ? 'Gemini API Key' : 'API Key'}
                    </label>
                    <input
                      id="ai-key"
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="Paste key (blank = Store-Only fallback)"
                    />
                  </div>
                  {engineMode === 'gemini' ? (
                    <div className="field">
                      <label htmlFor="gemini-model">Gemini Model</label>
                      <input
                        id="gemini-model"
                        type="text"
                        value={geminiModel}
                        onChange={(e) => setGeminiModel(e.target.value)}
                      />
                    </div>
                  ) : (
                    <>
                      <div className="field">
                        <label htmlFor="ai-base">Base URL</label>
                        <input
                          id="ai-base"
                          type="text"
                          value={baseUrl}
                          onChange={(e) => setBaseUrl(e.target.value)}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="ai-model">Model</label>
                        <input
                          id="ai-model"
                          type="text"
                          value={openaiModel}
                          onChange={(e) => setOpenaiModel(e.target.value)}
                        />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="code-panel">
              <div className="code-panel__bar">
                <span>Live Config · initChat.ts</span>
                <button
                  type="button"
                  className="demo-btn demo-btn--ghost demo-btn--sm"
                  onClick={() => copyText(codeSnippet, 'live')}
                >
                  {copiedKey === 'live' ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedKey === 'live' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre>
                <code>{codeSnippet}</code>
              </pre>
            </div>
          </div>
        </section>

        <section id="docs" className="demo-section demo-container">
          <div className="section-head section-head--row">
            <div>
              <span className="section-kicker">Developer Documentation</span>
              <h2>Use in React, Angular, or Any Stack</h2>
            </div>
            <div className="docs-install">
              <BookOpen size={15} />
              <code>npm install @125aritrabasakjoy/chatbot-sdk</code>
            </div>
          </div>

          <div className="docs-card" data-docs>
            <div className="docs-tabs" role="tablist" aria-label="Framework integration">
              {DOC_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeDoc === tab.id}
                  className={`docs-tab ${activeDoc === tab.id ? 'is-active' : ''}`}
                  onClick={() => setActiveDoc(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="docs-body">
              <div className="docs-meta">
                <p>{currentDoc.description}</p>
                <button
                  type="button"
                  className="demo-btn demo-btn--ghost demo-btn--sm"
                  onClick={() => copyText(currentDoc.code, currentDoc.id)}
                >
                  {copiedKey === currentDoc.id ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedKey === currentDoc.id ? 'Copied' : `Copy ${currentDoc.filename}`}</span>
                </button>
              </div>
              <pre className="docs-code">
                <code>{currentDoc.code}</code>
              </pre>
            </div>
          </div>
        </section>
      </main>

      <footer className="demo-footer">
        <div className="demo-container demo-footer__inner">
          <span>PulseStore · Interactive Showcase for @125aritrabasakjoy/chatbot-sdk</span>
          <span>React · Angular · Vanilla HTML · GSAP ScrollTrigger</span>
        </div>
      </footer>

      {cartOpen && (
        <div className="cart-backdrop" onClick={() => setCartOpen(false)}>
          <aside
            className="cart-drawer"
            aria-label="Shopping cart"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cart-drawer__head">
              <h3>Your Cart ({totalItems})</h3>
              <button
                type="button"
                className="demo-icon-btn"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
              >
                <X size={18} />
              </button>
            </div>
            <div className="cart-drawer__body">
              {cart.length === 0 ? (
                <p className="cart-empty">
                  Your cart is empty. Add an item from the storefront or from the
                  chatbot&apos;s product cards!
                </p>
              ) : (
                cart.map((item) => (
                  <div key={item.product.id} className="cart-item">
                    <div>
                      <strong>{item.product.name}</strong>
                      <span>
                        {item.qty} × {item.product.priceLabel}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="demo-icon-btn"
                      onClick={() =>
                        setCart((prev) =>
                          prev.filter((i) => i.product.id !== item.product.id),
                        )
                      }
                      aria-label={`Remove ${item.product.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))
              )}
            </div>
            {cart.length > 0 && (
              <div className="cart-drawer__foot">
                <div className="cart-total">
                  <span>Total</span>
                  <strong>${totalPrice.toFixed(2)}</strong>
                </div>
                <button
                  type="button"
                  className="demo-btn demo-btn--primary"
                  onClick={() => {
                    setCart([])
                    setCartOpen(false)
                    setToast('Demo order placed!')
                  }}
                >
                  Checkout Demo
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {toast && <div className="demo-toast">{toast}</div>}

      <DemoChatWidget
        botName={botName}
        design={design}
        position={position}
        engineMode={engineMode}
        apiKey={apiKey}
        baseUrl={baseUrl}
        geminiModel={geminiModel}
        openaiModel={openaiModel}
        onAddToCart={handleAddToCart}
        onReady={(inst) => {
          chatRef.current = inst
        }}
      />
    </div>
  )
}

export default App
