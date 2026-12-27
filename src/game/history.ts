import type { Level } from '../bank/bank'
import type { HistoryEntry } from './records'

/** "custom": puzzles entered by the player, of any level. */
export type HistoryFilter = 'all' | Level | 'custom'

/** Every completed game that passes the filter, newest first. A level includes its custom puzzles. */
export function filterHistory(history: readonly HistoryEntry[], filter: HistoryFilter): HistoryEntry[] {
  return history
    .filter((e) => filter === 'all' || (filter === 'custom' ? e.seed === null : e.level === filter))
    .sort((a, b) => b.completedAt - a.completedAt)
}

export interface HistoryMonth {
  year: number
  /** 0-based. */
  month: number
  entries: HistoryEntry[]
}

/** Entries already in order, split by the local month they were completed in. */
export function byMonth(entries: readonly HistoryEntry[]): HistoryMonth[] {
  const months: HistoryMonth[] = []
  for (const e of entries) {
    const d = new Date(e.completedAt)
    const last = months.at(-1)
    if (last && last.year === d.getFullYear() && last.month === d.getMonth()) last.entries.push(e)
    else months.push({ year: d.getFullYear(), month: d.getMonth(), entries: [e] })
  }
  return months
}
