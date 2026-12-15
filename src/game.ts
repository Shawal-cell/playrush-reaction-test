import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

export const ROUNDS = 5
const MIN_DELAY = 1500
const MAX_DELAY = 4500
const STORAGE_KEY = 'playrush.reaction.v1'

export type Phase = 'idle' | 'waiting' | 'go' | 'early' | 'round' | 'done'

export interface Stored {
  best: number | null
  bestAverage: number | null
  sessions: number
  recent: number[] // recent session averages, newest first
}

const empty: Stored = { best: null, bestAverage: null, sessions: 0, recent: [] }

function load(): Stored {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return empty
    const parsed = JSON.parse(raw) as Partial<Stored>
    return {
      best: typeof parsed.best === 'number' ? parsed.best : null,
      bestAverage: typeof parsed.bestAverage === 'number' ? parsed.bestAverage : null,
      sessions: typeof parsed.sessions === 'number' ? parsed.sessions : 0,
      recent: Array.isArray(parsed.recent) ? parsed.recent.filter((n) => typeof n === 'number').slice(0, 10) : [],
    }
  } catch {
    return empty
  }
}

function save(s: Stored) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
  } catch {
    /* storage can be unavailable (private mode); the game still works */
  }
}

export const average = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0)

export function rating(ms: number) {
  if (ms < 180) return 'Elite reflexes'
  if (ms < 230) return 'Sharp'
  if (ms < 280) return 'Solid'
  if (ms < 350) return 'Average'
  return 'Warming up'
}

export function useReactionGame() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [times, setTimes] = useState<number[]>([])
  const [last, setLast] = useState<number | null>(null)
  const [stored, setStored] = useState<Stored>(empty)
  const timer = useRef<number | undefined>(undefined)
  const goAt = useRef(0)

  useEffect(() => setStored(load()), [])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Start the clock on the frame that paints the cyan pad, not when the timeout fires,
  // so render latency isn't counted against the player.
  useLayoutEffect(() => {
    if (phase !== 'go') return
    goAt.current = performance.now()
    const raf = requestAnimationFrame(() => {
      goAt.current = performance.now()
    })
    return () => cancelAnimationFrame(raf)
  }, [phase])

  const arm = useCallback(() => {
    setPhase('waiting')
    const delay = MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY)
    timer.current = window.setTimeout(() => setPhase('go'), delay)
  }, [])

  const finish = useCallback((all: number[]) => {
    const avg = average(all)
    const fastest = Math.min(...all)
    setStored((prev) => {
      const next: Stored = {
        best: prev.best === null ? fastest : Math.min(prev.best, fastest),
        bestAverage: prev.bestAverage === null ? avg : Math.min(prev.bestAverage, avg),
        sessions: prev.sessions + 1,
        recent: [avg, ...prev.recent].slice(0, 10),
      }
      save(next)
      return next
    })
    setPhase('done')
  }, [])

  /** Single entry point for taps, clicks, Space and Enter on the pad. */
  const hit = useCallback((eventTime?: number) => {
    switch (phase) {
      case 'idle':
      case 'done':
        setTimes([])
        setLast(null)
        arm()
        break
      case 'waiting':
        window.clearTimeout(timer.current)
        setPhase('early')
        break
      case 'go': {
        const now = eventTime && eventTime > goAt.current ? eventTime : performance.now()
        const ms = Math.max(1, Math.round(now - goAt.current))
        const all = [...times, ms]
        setTimes(all)
        setLast(ms)
        if (all.length >= ROUNDS) finish(all)
        else setPhase('round')
        break
      }
      case 'early':
      case 'round':
        arm()
        break
    }
  }, [phase, times, arm, finish])

  const reset = useCallback(() => {
    window.clearTimeout(timer.current)
    setTimes([])
    setLast(null)
    setPhase('idle')
  }, [])

  const clearStats = useCallback(() => {
    save(empty)
    setStored(empty)
  }, [])

  return { phase, times, last, stored, hit, reset, clearStats }
}
