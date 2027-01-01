import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, renderHook, screen, waitFor } from '@testing-library/react'
import { initChat } from '../init'
import { useChatContext, useChatApiRef } from '../context'
import { useVoiceRecognition } from '../hooks/useVoiceRecognition'
import { useMicrophoneVolume } from '../hooks/useMicrophoneVolume'
import type { ChatEngine } from '../services/chat/types'

describe('Widget UI, initChat, streaming, attachments, and hooks', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('throws when container selector is not found', () => {
    expect(() => initChat({ container: '#missing' })).toThrow('Container not found')
  })

  it('throws when context hooks are used outside provider', () => {
    expect(() => renderHook(() => useChatContext())).toThrow('useChatContext')
    expect(() => renderHook(() => useChatApiRef())).toThrow('useChatApiRef')
  })

  it('mounts widget, supports language select, quick replies, cards, actions, markdown, attachments, and clearHistory', async () => {
    const el = document.createElement('div')
    el.id = 'chat-root'
    document.body.appendChild(el)

    const onActionClick = vi.fn()
    const onOpen = vi.fn()
    const onClose = vi.fn()

    const customEngine: ChatEngine = {
      async respond(req) {
        if (req.text === 'fail') throw new Error('boom')
        return {
          text: '**Bold** `code` [link](https://example.com)',
          language: req.language ?? 'en',
          cards: [
            {
              id: 'c1',
              title: 'Sneaker',
              subtitle: 'Size 10',
              price: '$99',
              badge: 'Hot',
              imageUrl: 'https://example.com/shoe.png',
              actions: [
                { id: 'a1', label: 'Add to Cart', kind: 'primary', payload: { id: 'c1' } },
              ],
            },
          ],
          actions: [{ id: 'a2', label: 'View Site', kind: 'external', url: 'https://example.com' }],
          sources: [{ title: 'Catalog', url: 'https://example.com/cat' }],
        }
      },
    }

    const instance = initChat({
      container: '#chat-root',
      shadowDom: false,
      engine: customEngine,
      branding: { name: 'ShopBot', quickReplies: { en: ['Show sneakers'] } },
      persistence: { enabled: true, storageKey: 'widget_test' },
      onActionClick,
      onOpen,
      onClose,
    })

    // Re-init on same container (StrictMode reuse)
    initChat({
      container: el,
      shadowDom: false,
      engine: customEngine,
      branding: { name: 'ShopBot', quickReplies: { en: ['Show sneakers'] } },
      persistence: { enabled: true, storageKey: 'widget_test' },
      onActionClick,
      onOpen,
      onClose,
    })

    await waitFor(() => {
      expect(screen.getByLabelText('Open chat')).toBeInTheDocument()
    })
    await act(async () => {})

    act(() => {
      instance.open()
      vi.advanceTimersByTime(650)
    })
    expect(onOpen).toHaveBeenCalled()

    // Select English
    const enBtn = screen.getAllByText('English')[0].closest('button')!
    fireEvent.click(enBtn)

    // Quick reply
    const qrBtn = await screen.findByText('Show sneakers')
    fireEvent.click(qrBtn)

    await waitFor(() => {
      expect(screen.getByText('Sneaker')).toBeInTheDocument()
    })
    expect(screen.getByText('Bold')).toBeInTheDocument()
    expect(screen.getByText('code')).toBeInTheDocument()

    // Click card action
    fireEvent.click(screen.getByText('Add to Cart'))
    expect(onActionClick).toHaveBeenCalledWith(expect.objectContaining({ id: 'a1' }))

    // Attach file and remove, then attach and send
    const fileInput = screen.getByLabelText('Attach files') as HTMLInputElement
    const file = new File(['hello'], 'receipt.txt', { type: 'text/plain' })
    fireEvent.change(fileInput, { target: { files: [file] } })
    await screen.findByText('receipt.txt')
    fireEvent.click(screen.getByLabelText('Remove receipt.txt'))
    expect(screen.queryByText('receipt.txt')).not.toBeInTheDocument()

    const imgFile = new File(['img'], 'photo.png', { type: 'image/png' })
    fireEvent.change(fileInput, { target: { files: [imgFile] } })
    await screen.findByText('photo.png')

    const input = screen.getByPlaceholderText('Type your message...')
    fireEvent.change(input, { target: { value: 'check this' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    await waitFor(() => {
      expect(screen.getAllByText('Sneaker').length).toBeGreaterThanOrEqual(1)
    })

    // Error handling
    fireEvent.change(input, { target: { value: 'fail' } })
    fireEvent.click(screen.getByLabelText('Send message'))
    await waitFor(() => {
      expect(screen.getByText(/temporarily unavailable/i)).toBeInTheDocument()
    })

    // Clear history
    fireEvent.click(screen.getByLabelText('Clear chat'))
    expect(screen.queryByText(/temporarily unavailable/i)).not.toBeInTheDocument()

    // Escape key closes chat
    fireEvent.keyDown(window, { key: 'Escape' })
    act(() => {
      vi.advanceTimersByTime(450)
    })
    expect(onClose).toHaveBeenCalled()

    instance.destroy()
    act(() => {
      vi.advanceTimersByTime(10)
    })
  })

  it('supports streaming engines and voice fallback', async () => {
    const el = document.createElement('div')
    document.body.appendChild(el)

    const streamEngine: ChatEngine = {
      async respond() {
        return { text: 'unused', language: 'en' }
      },
      async *respondStream() {
        yield { textDelta: 'Streamed ', done: false }
        yield { textDelta: 'reply!', done: true }
      },
    }

    const instance = initChat({
      container: el,
      shadowDom: false,
      engine: streamEngine,
      languages: ['en'],
      features: { languageSelect: false },
      branding: { name: 'StreamBot', avatarUrl: 'https://example.com/bot.png' },
    })

    await waitFor(() => {
      expect(screen.getByLabelText('Open chat')).toBeInTheDocument()
    })
    await act(async () => {})

    act(() => {
      instance.open()
      vi.advanceTimersByTime(650)
    })

    await act(async () => {
      instance.send('hello')
    })

    await waitFor(() => {
      expect(screen.getByText('Streamed reply!')).toBeInTheDocument()
    })

    // Voice button when unsupported
    fireEvent.click(screen.getByLabelText('Voice input'))
    await waitFor(() => {
      expect(screen.getByText(/Voice input is not supported/i)).toBeInTheDocument()
    })

    instance.destroy()
  })

  it('covers useVoiceRecognition and useMicrophoneVolume hooks', async () => {
    const onResult = vi.fn()
    const onEnd = vi.fn()

    class MockRecognition {
      lang = 'en-US'
      interimResults = true
      continuous = true
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null = null
      onend: (() => void) | null = null
      onerror: ((e: { error?: string }) => void) | null = null
      start = vi.fn(() => {
        this.onresult?.({ results: [[{ transcript: 'hello' }]] })
      })
      stop = vi.fn(() => {
        this.onend?.()
      })
      abort = vi.fn()
    }

    ;(window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition = MockRecognition

    const { result, unmount } = renderHook(() =>
      useVoiceRecognition({ lang: 'bn', onResult, onEnd }),
    )
    expect(result.current.supported).toBe(true)
    act(() => result.current.start())
    expect(onResult).toHaveBeenCalledWith('hello')
    act(() => result.current.stop())
    expect(onEnd).toHaveBeenCalled()
    unmount()

    delete (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition

    // useMicrophoneVolume inactive & active error fallback
    const { result: volResult, rerender } = renderHook(
      ({ active }) => useMicrophoneVolume(active),
      { initialProps: { active: false } },
    )
    expect(volResult.current.volume).toBe(0)
    rerender({ active: true })
  })
})
