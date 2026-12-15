import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Code, RotateCcw, Share2, Trash2, Zap } from 'lucide-react'
import { ROUNDS, average, rating, useReactionGame, type Phase } from './game'

const SITE_URL = 'https://shawal-cell.github.io/playrush-reaction-test/'
const PORTFOLIO_URL = 'https://shawal-cell.github.io/shawal-portfolio/'
const REPO_URL = 'https://github.com/Shawal-cell/playrush-reaction-test'

const padColor: Record<Phase, string> = {
  idle: 'bg-deep',
  waiting: 'bg-[#1b1442]',
  go: 'bg-cyan',
  early: 'bg-ember',
  round: 'bg-deep',
  done: 'bg-deep',
}

export default function App() {
  const { phase, times, last, stored, hit, reset, clearStats } = useReactionGame()
  const [toast, setToast] = useState<string | null>(null)

  // Space / Enter drive the pad unless focus is on another control.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || (e.key !== ' ' && e.key !== 'Enter')) return
      const el = e.target as HTMLElement
      if (el.closest('button, a, input') && !el.closest('[data-pad]')) return
      e.preventDefault()
      hit(e.timeStamp)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [hit])

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 2400)
    return () => window.clearTimeout(t)
  }, [toast])

  const avg = average(times)

  async function share() {
    const text = `I averaged ${avg} ms (fastest ${Math.min(...times)} ms) on the PlayRush Reaction Challenge. Can you beat it?`
    try {
      if (navigator.share) {
        await navigator.share({ title: 'PlayRush Reaction Challenge', text, url: SITE_URL })
        return
      }
      await navigator.clipboard.writeText(`${text} ${SITE_URL}`)
      setToast('Result copied. Paste it anywhere to challenge a friend.')
    } catch (err) {
      if ((err as DOMException)?.name !== 'AbortError') setToast('Sharing isn’t available here. Take a screenshot instead.')
    }
  }

  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(60%_60%_at_20%_0%,rgba(139,92,246,.22),transparent_70%),radial-gradient(50%_50%_at_90%_10%,rgba(46,230,242,.12),transparent_70%)]"
      />

      <header className="relative mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
        <a href={SITE_URL} className="flex items-center gap-2 font-display text-lg font-bold tracking-tight">
          <span className="grid size-8 place-items-center rounded-lg bg-cyan text-night">
            <Zap size={18} strokeWidth={2.5} aria-hidden />
          </span>
          PlayRush
        </a>
        <nav className="flex items-center gap-4 text-sm text-mist">
          <a className="hover:text-white" href="#how">How to play</a>
          <a className="hidden hover:text-white sm:inline" href={PORTFOLIO_URL}>Shawal Digital Studio</a>
          <a className="hover:text-white" href={REPO_URL} aria-label="Source code on GitHub">
            <Code size={18} aria-hidden />
          </a>
        </nav>
      </header>

      <main className="relative mx-auto max-w-5xl px-5 pb-16">
        <h1 className="sr-only">PlayRush Reaction Challenge – free online reaction time test</h1>

        {/* The pad */}
        <div
          data-pad
          role="button"
          tabIndex={0}
          aria-label="Reaction pad. Press Space or Enter, or tap."
          onPointerDown={(e) => {
            if (e.button !== 0) return
            hit(e.timeStamp)
          }}
          className={`pad relative flex min-h-[min(62dvh,560px)] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[28px] border border-white/10 px-6 text-center shadow-[0_30px_80px_-30px_rgba(46,230,242,.35)] ${padColor[phase]}`}
        >
          <PadContent phase={phase} last={last} round={times.length} avg={avg} />

          <ol className="absolute bottom-5 left-0 right-0 flex justify-center gap-1.5 px-3 sm:gap-2" aria-label="Round results">
            {Array.from({ length: ROUNDS }, (_, i) => (
              <li
                key={i}
                className={`min-w-11 whitespace-nowrap rounded-full px-2 py-1 text-xs tabular-nums sm:px-2.5 ${
                  times[i] !== undefined
                    ? phase === 'go'
                      ? 'bg-night/80 text-white'
                      : 'bg-white/10 text-white'
                    : phase === 'go'
                      ? 'bg-night/20 text-night/60'
                      : 'bg-white/5 text-white/30'
                }`}
              >
                {times[i] !== undefined ? (
                  <>
                    {times[i]}
                    <span className="hidden sm:inline"> ms</span>
                  </>
                ) : (
                  `R${i + 1}`
                )}
              </li>
            ))}
          </ol>
        </div>

        {/* Session result actions */}
        <AnimatePresence>
          {phase === 'done' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 flex flex-wrap justify-center gap-3"
            >
              <button onClick={share} className="inline-flex items-center gap-2 rounded-full bg-cyan px-5 py-2.5 font-semibold text-night hover:brightness-110">
                <Share2 size={16} aria-hidden /> Share result
              </button>
              <button onClick={reset} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 font-semibold hover:bg-white/5">
                <RotateCcw size={16} aria-hidden /> Play again
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Saved stats */}
        <section aria-labelledby="stats-h" className="mt-10 grid gap-6 rounded-3xl border border-line bg-deep/60 p-6 backdrop-blur sm:grid-cols-[1fr_auto]">
          <div>
            <h2 id="stats-h" className="font-display text-base font-semibold">Your records</h2>
            <p className="mt-1 text-sm text-mist">Saved only in this browser. Nothing leaves your device.</p>
            <dl className="mt-5 grid grid-cols-3 gap-4">
              <Stat label="Fastest tap" value={stored.best} />
              <Stat label="Best average" value={stored.bestAverage} />
              <Stat label="Sessions" value={stored.sessions} unit="" />
            </dl>
          </div>
          <div className="flex flex-col justify-between gap-4 sm:items-end">
            {stored.recent.length > 0 && (
              <div className="sm:text-right">
                <p className="text-sm text-mist">Recent averages</p>
                <p className="mt-1 text-sm tabular-nums">{stored.recent.slice(0, 5).map((n) => `${n} ms`).join(', ')}</p>
              </div>
            )}
            {stored.sessions > 0 && (
              <button onClick={clearStats} className="inline-flex items-center gap-1.5 self-start text-sm text-mist hover:text-white sm:self-end">
                <Trash2 size={14} aria-hidden /> Clear records
              </button>
            )}
          </div>
        </section>

        {/* SEO-friendly content */}
        <section id="how" className="mt-16 grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-bold">How to play</h2>
            <ul className="mt-4 space-y-3 text-mist">
              <li>Tap the pad (or press Space) to start. It turns dark violet.</li>
              <li>Wait. After a random delay between 1.5 and 4.5 seconds it flashes cyan.</li>
              <li>Tap the moment you see cyan. Your time appears in milliseconds.</li>
              <li>Tap early and the round restarts. It doesn’t count against you.</li>
              <li>After {ROUNDS} rounds you get your average and can share it.</li>
            </ul>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold">What’s a good reaction time?</h2>
            <p className="mt-4 text-mist">
              Most people land somewhere between 200 and 300 ms on a visual test like this one. Your device matters too:
              screen refresh rate and touch-screen latency can add a few milliseconds, so compare scores on the same device.
            </p>
            <p className="mt-3 text-mist">
              For a fairer reading, play in a quiet moment, keep your finger resting on the screen or key, and look at the
              centre of the pad rather than the edges.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-mist">
          <p>
            Built by <a className="text-white hover:text-cyan" href={PORTFOLIO_URL}>Malik Shawal Ali</a> for Shawal Digital Studio
          </p>
          <a className="hover:text-white" href={REPO_URL}>View source</a>
        </div>
      </footer>

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed inset-x-0 bottom-6 mx-auto w-fit max-w-[90vw] rounded-full bg-white px-5 py-2.5 text-sm font-medium text-night shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Stat({ label, value, unit = ' ms' }: { label: string; value: number | null; unit?: string }) {
  return (
    <div>
      <dt className="text-xs text-mist">{label}</dt>
      <dd className="mt-1 font-display text-xl font-bold tabular-nums sm:text-2xl">{value === null ? '—' : `${value}${unit}`}</dd>
    </div>
  )
}

function PadContent({ phase, last, round, avg }: { phase: Phase; last: number | null; round: number; avg: number }) {
  // The cyan "go" state renders with no transition so nothing delays the cue.
  if (phase === 'go') {
    return <p className="font-display text-[clamp(3rem,12vw,7rem)] font-extrabold leading-none text-night">Tap!</p>
  }

  const body = (() => {
    switch (phase) {
      case 'idle':
        return (
          <>
            <p className="font-display text-[clamp(2.2rem,7vw,4.5rem)] font-extrabold leading-[1.02] tracking-tight">
              How fast
              <br />
              are you?
            </p>
            <p className="mx-auto mt-5 max-w-md text-mist">
              Tap to start. Wait for the pad to flash cyan, then tap as fast as you can. {ROUNDS} rounds.
            </p>
            <p className="mt-7 inline-block rounded-full bg-white px-6 py-3 font-semibold text-night">
              Tap <span className="hidden sm:inline">or press Space </span>to start
            </p>
          </>
        )
      case 'waiting':
        return (
          <>
            <p className="font-display text-[clamp(2rem,6vw,3.5rem)] font-bold">Wait for cyan…</p>
            <p className="mt-3 text-mist">Round {round + 1} of {ROUNDS}</p>
          </>
        )
      case 'early':
        return (
          <>
            <p className="font-display text-[clamp(2rem,6vw,3.5rem)] font-bold">Too soon</p>
            <p className="mt-3 text-white/85">The pad hadn’t turned cyan yet. Tap to retry round {round + 1}.</p>
          </>
        )
      case 'round':
        return (
          <>
            <p className="font-display text-[clamp(3rem,11vw,6.5rem)] font-extrabold tabular-nums leading-none">
              {last}
              <span className="ml-2 text-[0.35em] font-semibold text-mist">ms</span>
            </p>
            <p className="mt-3 text-cyan">{rating(last ?? 0)}</p>
            <p className="mt-6 text-mist">Tap for round {round + 1} of {ROUNDS}</p>
          </>
        )
      case 'done':
        return (
          <>
            <p className="text-mist">Your average</p>
            <p className="mt-1 font-display text-[clamp(3rem,11vw,6.5rem)] font-extrabold tabular-nums leading-none">
              {avg}
              <span className="ml-2 text-[0.35em] font-semibold text-mist">ms</span>
            </p>
            <p className="mt-3 text-cyan">{rating(avg)}</p>
            <p className="mt-6 text-mist">Tap the pad to play again</p>
          </>
        )
    }
  })()

  return (
    <motion.div key={phase + round} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.18 }} aria-live="polite">
      {body}
    </motion.div>
  )
}
