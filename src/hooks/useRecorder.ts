import { useMemo, useRef, useState } from 'react'

type RecorderStatus = 'idle' | 'recording' | 'done' | 'unavailable'

export function useRecorder() {
  const [status, setStatus] = useState<RecorderStatus>('idle')
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<BlobPart[]>([])

  const supported = useMemo(() => typeof window !== 'undefined' && 'MediaRecorder' in window, [])

  const start = async () => {
    if (!supported) {
      setStatus('unavailable')
      setError('録音は使えません')
      return
    }

    setError(null)
    setAudioUrl(null)
    chunksRef.current = []

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const recorder = new MediaRecorder(stream)
      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data)
      }

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        const url = URL.createObjectURL(blob)
        setAudioUrl(url)
        setStatus('done')
        streamRef.current?.getTracks().forEach((track) => track.stop())
      }

      recorder.start()
      setStatus('recording')
    } catch {
      setStatus('idle')
      setError('マイクなしでもOK！スキップできます。')
    }
  }

  const stop = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop()
    }
  }

  const reset = () => {
    setStatus('idle')
    setAudioUrl(null)
    setError(null)
    chunksRef.current = []
  }

  return { status, audioUrl, error, start, stop, reset, supported }
}
