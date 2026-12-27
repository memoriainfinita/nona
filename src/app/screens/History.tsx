import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LEVELS } from '../../bank/bank'
import { byMonth, filterHistory, type HistoryFilter } from '../../game/history'
import type { HistoryEntry } from '../../game/records'
import { formatMonth, LEVEL_NAMES } from '../format'
import type { Layout } from '../layout'
import { useStore } from '../store'
import { PageHeader } from '../ui'
import { HistoryDialog, HistoryRow } from './Stats'

/** Rows added each time the end of the list comes near. */
const STEP = 50

const FILTERS: { value: HistoryFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  ...LEVELS.map((l) => ({ value: l, label: LEVEL_NAMES[l] })),
  { value: 'custom', label: 'Custom' },
]

/** Every solved puzzle (design.md, Historial completo): by month, newest first, filtered by level. */
export function History({ layout }: { layout: Layout }) {
  const { history } = useStore()
  const [filter, setFilter] = useState<HistoryFilter>('all')
  const [shown, setShown] = useState(STEP)
  const [open, setOpen] = useState<HistoryEntry | null>(null)
  const close = useCallback(() => setOpen(null), [])
  const entries = useMemo(() => filterHistory(history, filter), [history, filter])
  const months = byMonth(entries.slice(0, shown))
  const more = entries.length > shown

  // It opens from the end of Stats, scrolled down.
  useEffect(() => window.scrollTo(0, 0), [])

  // The button loads by itself when it comes near; it also works as a button.
  const end = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!more || !end.current) return
    const observer = new IntersectionObserver(([e]) => e.isIntersecting && setShown((n) => n + STEP), { rootMargin: '600px' })
    observer.observe(end.current)
    return () => observer.disconnect()
  }, [more, shown, filter])

  const label = FILTERS.find((f) => f.value === filter)!.label
  return (
    <main className={`page history-page page-${layout.kind}`}>
      <PageHeader title="History" back to="/stats" />
      <div className="filters" role="group" aria-label="Level">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={f.value === filter}
            className={f.value === filter ? 'level on' : 'level'}
            onClick={() => {
              setFilter(f.value)
              setShown(STEP)
            }}
          >
            {f.label}
          </button>
        ))}
      </div>
      <p className="muted small" role="status">
        {entries.length === 0
          ? filter === 'all'
            ? 'Solved puzzles will show up here.'
            : `No ${label} puzzles solved yet.`
          : `${entries.length.toLocaleString('en-GB')} solved`}
      </p>
      {months.map((m) => (
        <section key={`${m.year}-${m.month}`} className="list">
          <h2 className="section-title">{formatMonth(m.year, m.month).toUpperCase()}</h2>
          {m.entries.map((h) => (
            <HistoryRow key={h.id} entry={h} onOpen={setOpen} />
          ))}
        </section>
      ))}
      {more && (
        <button ref={end} type="button" className="btn outline" onClick={() => setShown((n) => n + STEP)}>
          Show more
        </button>
      )}
      {open && <HistoryDialog entry={open} sheet={layout.sheet} onClose={close} />}
    </main>
  )
}
