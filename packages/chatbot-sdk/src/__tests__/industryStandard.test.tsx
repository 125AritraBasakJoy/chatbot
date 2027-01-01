import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { initChat } from '../init'
import { sanitizeUrl } from '../utils/sanitize'
import { ChatSdkError } from '../utils/errors'
import { GeminiEngine } from '../services/chat/engine/GeminiEngine'
import { createChatProxyHandler } from '../server/index'

describe('Industry-standard security, Shadow DOM, streaming, abort, retry & proxy', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('sanitizes URLs and blocks unsafe schemes', () => {
    expect(sanitizeUrl()).toBeUndefined()
    expect(sanitizeUrl('   ')).toBeUndefined()
    expect(sanitizeUrl('https://example.com/a')).toBe('https://example.com/a')
    expect(sanitizeUrl('http://localhost:3000')).toBe('http://localhost:3000')
    expect(sanitizeUrl('mailto:hi@example.com')).toBe('mailto:hi@example.com')
    expect(sanitizeUrl('/products/1')).toBe('/products/1')
    expect(sanitizeUrl('#section')).toBe('#section')
    expect(sanitizeUrl('//evil.com')).toBeUndefined()
    expect(sanitizeUrl('javascript:alert(1)')).toBeUndefined()
    expect(sanitizeUrl('data:text/html,<script>')).toBeUndefined()
    expect(sanitizeUrl('http://[::1')).toBeUndefined()

    const err = new ChatSdkError('AUTH_ERROR', 'Unauthorized', 401)
    expect(err.code).toBe('AUTH_ERROR')
    expect(err.status).toBe(401)
    expect(err.name).toBe('ChatSdkError')
  })

  it('mounts inside Shadow DOM by default and isolates styles', async () => {
    const host = document.createElement('div')
    document.body.appendChild(host)

    const inst = initChat({
      container: host,
      dir: 'rtl',
      theme: { vars: { '--chatbot-primary': '#6366f1' } },
    })

    expect(host.shadowRoot).not.toBeNull()
    expect(host.shadowRoot?.querySelector('style[data-chatbot-sdk]')).not.toBeNull()
    expect(host.style.getPropertyValue('--chatbot-primary')).toBe('#6366f1')

    await waitFor(() => {
      expect(host.shadowRoot?.querySelector('.chatbot')).not.toBeNull()
    })
    expect(host.shadowRoot?.querySelector('.chatbot')?.getAttribute('dir')).toBe('rtl')

    // Re-init reuses existing shadowRoot & style without duplicating
    initChat({ container: host })
    expect(host.shadowRoot?.querySelectorAll('style[data-chatbot-sdk]').length).toBe(1)
    inst.destroy()
  })

  it('covers GeminiEngine.respondStream (unconfigured, error, SSE, grounding)', async () => {
    const unconfigured = new GeminiEngine()
    await expect(
      (async () => {
        for await (const c of unconfigured.respondStream({
          text: 'hi',
          hasAttachments: false,
          attachmentNames: [],
        })) {
          void c
        }
      })(),
    ).rejects.toThrow('not configured')

    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const gemini = new GeminiEngine({ apiKey: 'k', model: 'gemini-3.5-flash-lite' })
    fetchMock.mockResolvedValueOnce({ ok: false, status: 429, text: async () => 'Rate limit' })
    await expect(
      (async () => {
        for await (const c of gemini.respondStream({
          text: 'hi',
          hasAttachments: false,
          attachmentNames: [],
        })) {
          void c
        }
      })(),
    ).rejects.toThrow('Gemini API error (429)')

    const enc = new TextEncoder()
    fetchMock.mockResolvedValueOnce({
      ok: true,
      body: new ReadableStream({
        start(c) {
          c.enqueue(enc.encode('ignore\ndata: \n'))
          c.enqueue(enc.encode('data: {bad}\n'))
          c.enqueue(enc.encode('data: {"candidates":[{"content":{"parts":[{"text":"Hel"}]}}]}\n'))
          c.enqueue(enc.encode('data: {"candidates":[{"content":{"parts":[{"text":"lo"}]}}]}\n'))
          c.enqueue(enc.encode('data: [DONE]\n'))
          c.close()
        },
      }),
    })

    const deltas: string[] = []
    for await (const chunk of gemini.respondStream({
      text: 'hi',
      hasAttachments: false,
      attachmentNames: [],
      context: { chunks: [{ title: 'Doc', body: 'Body', sourceUrl: 'https://a.com' }] },
    })) {
      if (chunk.textDelta) deltas.push(chunk.textDelta)
    }
    expect(deltas.join('')).toBe('Hello')
  })

  it('covers stopGenerating, retry on error, attachment validation, and unsafe link stripping', async () => {
    const el = document.createElement('div')
    document.body.appendChild(el)
    const onError = vi.fn()
    let failNext = true

    const inst = initChat({
      container: el,
      shadowDom: false,
      languages: ['en'],
      features: { languageSelect: false },
      maxAttachmentSizeBytes: 10,
      allowedAttachmentTypes: ['image/*', '.txt'],
      onError,
      engine: {
        async respond(req) {
          if (req.text === 'wait') {
            return new Promise((_resolve, reject) => {
              req.signal?.addEventListener('abort', () => {
                const err = new Error('Aborted')
                err.name = 'AbortError'
                reject(err)
              })
            })
          }
          if (failNext) {
            failNext = false
            throw new Error('temporary error')
          }
          return {
            text: 'Safe [good](https://ok.com) and [bad](javascript:alert(1))',
            language: 'en',
            sources: [{ title: 'BadSrc', url: 'javascript:void(0)' }],
          }
        },
      },
    })

    await waitFor(() => expect(screen.getByLabelText('Open chat')).toBeInTheDocument())
    await act(async () => {})
    inst.open()
    act(() => vi.advanceTimersByTime(650))

    // Attachment size + type validation
    const fileInput = screen.getByLabelText('Attach files') as HTMLInputElement
    fireEvent.change(fileInput, {
      target: { files: [new File(['012345678901234'], 'big.txt', { type: 'text/plain' })] },
    })
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('exceeds'))

    fireEvent.change(fileInput, {
      target: { files: [new File(['1'], 'bad.exe', { type: 'application/x-msdownload' })] },
    })
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('not an allowed'))

    // Error + Retry button
    await act(async () => {
      inst.send('hello')
    })
    await waitFor(() => expect(screen.getByText('Retry')).toBeInTheDocument())
    fireEvent.click(screen.getByText('Retry'))
    await waitFor(() => expect(screen.getByText('good')).toBeInTheDocument())
    expect(screen.getByText('BadSrc').tagName).toBe('SPAN')

    // Stop generating in-flight request
    act(() => {
      inst.send('wait')
    })
    await waitFor(() => expect(screen.getByLabelText('Stop generating')).toBeInTheDocument())
    fireEvent.click(screen.getByLabelText('Stop generating'))
    act(() => inst.stop())

    inst.destroy()
  })

  it('covers createChatProxyHandler for Netlify/Edge functions', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const handler = createChatProxyHandler({
      provider: 'gemini',
      apiKey: 'secret-key',
      allowedOrigins: ['https://myapp.netlify.app'],
    })

    const optRes = await handler(
      new Request('https://x/chat', {
        method: 'OPTIONS',
        headers: { origin: 'https://myapp.netlify.app' },
      }),
    )
    expect(optRes.status).toBe(204)

    const getRes = await handler(new Request('https://x/chat', { method: 'GET' }))
    expect(getRes.status).toBe(405)

    const noKeyHandler = createChatProxyHandler({ provider: 'openai', apiKey: '' })
    const noKeyRes = await noKeyHandler(
      new Request('https://x/chat', { method: 'POST', body: '{}' }),
    )
    expect(noKeyRes.status).toBe(500)

    const badJsonRes = await handler(
      new Request('https://x/chat', { method: 'POST', body: '{bad' }),
    )
    expect(badJsonRes.status).toBe(400)

    // Standard JSON response
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ steps: [{ type: 'model_output', content: [{ text: 'Proxied' }] }] }),
    })
    const okRes = await handler(
      new Request('https://x/chat', {
        method: 'POST',
        body: JSON.stringify({ text: 'hi', hasAttachments: false, attachmentNames: [] }),
      }),
    )
    expect(okRes.status).toBe(200)
    expect((await okRes.json()).text).toBe('Proxied')

    // SSE stream proxy
    const enc = new TextEncoder()
    const openaiProxy = createChatProxyHandler({ provider: 'openai', apiKey: 'sk' })
    fetchMock.mockResolvedValueOnce({
      ok: true,
      body: new ReadableStream({
        start(c) {
          c.enqueue(enc.encode('data: {"choices":[{"delta":{"content":"Hi"}}]}\n'))
          c.enqueue(enc.encode('data: [DONE]\n'))
          c.close()
        },
      }),
    })
    const sseRes = await openaiProxy(
      new Request('https://x/chat', {
        method: 'POST',
        body: JSON.stringify({ text: 'hi', hasAttachments: false, attachmentNames: [], stream: true }),
      }),
    )
    expect(sseRes.headers.get('content-type')).toBe('text/event-stream')
    await sseRes.text()

    // SSE stream upstream error -> writes error chunk & closes
    fetchMock.mockResolvedValueOnce({ ok: false, status: 500, text: async () => 'StreamErr' })
    const sseErrRes = await openaiProxy(
      new Request('https://x/chat', {
        method: 'POST',
        body: JSON.stringify({ text: 'hi', hasAttachments: false, attachmentNames: [], stream: true }),
      }),
    )
    expect(await sseErrRes.text()).toContain('StreamErr')

    // Upstream error -> 502
    fetchMock.mockResolvedValueOnce({ ok: false, status: 500, text: async () => 'Err' })
    const errRes = await openaiProxy(
      new Request('https://x/chat', {
        method: 'POST',
        body: JSON.stringify({ text: 'hi', hasAttachments: false, attachmentNames: [] }),
      }),
    )
    expect(errRes.status).toBe(502)
  })
})
