import { useEffect, useRef, useState } from 'react'

export interface MicrophoneAudioState {
  isAudioDetected: boolean
  volume: number
  audioData: number[]
}

const EMPTY_BARS: number[] = Array(35).fill(0)

export const useMicrophoneVolume = (isActive: boolean): MicrophoneAudioState => {
  const [audioState, setAudioState] = useState<MicrophoneAudioState>({
    isAudioDetected: false,
    volume: 0,
    audioData: EMPTY_BARS,
  })

  const streamRef = useRef<MediaStream | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const animationFrameRef = useRef<number | null>(null)
  const smoothedBarsRef = useRef<number[]>(Array(35).fill(0))

  useEffect(() => {
    if (!isActive) {
      setAudioState({ isAudioDetected: false, volume: 0, audioData: EMPTY_BARS })
      smoothedBarsRef.current = Array(35).fill(0)
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close()
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }
      return
    }

    const startAnalysis = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        streamRef.current = stream

        const AudioContextCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        const audioContext = new AudioContextCtor()
        audioCtxRef.current = audioContext

        const analyser = audioContext.createAnalyser()
        analyser.fftSize = 128
        analyser.smoothingTimeConstant = 0.5
        const source = audioContext.createMediaStreamSource(stream)
        source.connect(analyser)

        const bufferLength = analyser.frequencyBinCount
        const dataArray = new Uint8Array(bufferLength)

        const checkVolume = () => {
          analyser.getByteFrequencyData(dataArray)
          let sum = 0
          for (let i = 0; i < bufferLength; i++) {
            sum += dataArray[i]
          }
          const average = sum / bufferLength
          const isDetected = average > 16
          const normalizedVol = Math.min(1, Math.max(0, (average - 12) / 80))

          const newBars = new Array(35)
          const smoothed = smoothedBarsRef.current

          for (let i = 0; i < 35; i++) {
            let target = 0
            if (isDetected) {
              const centerDist = Math.abs(i - 17) / 17
              const binIndex = Math.min(bufferLength - 1, Math.floor(Math.abs(i - 17) * 1.2) + 1)
              const rawFreq = dataArray[binIndex] || 0
              const normalizedFreq = Math.min(1, rawFreq / 200)
              const weight = Math.cos(centerDist * (Math.PI / 2.2))
              target = normalizedFreq * weight * (0.4 + normalizedVol * 0.6)
            }

            smoothed[i] = smoothed[i] * 0.65 + target * 0.35
            newBars[i] = Math.round(smoothed[i] * 100) / 100
          }

          smoothedBarsRef.current = smoothed
          setAudioState({
            isAudioDetected: isDetected,
            volume: normalizedVol,
            audioData: newBars,
          })

          animationFrameRef.current = requestAnimationFrame(checkVolume)
        }

        checkVolume()
      } catch (err) {
        console.error('Error starting audio analyzer:', err)
        setAudioState({ isAudioDetected: false, volume: 0, audioData: EMPTY_BARS })
      }
    }

    startAnalysis()

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close()
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }
    }
  }, [isActive])

  return audioState
}
