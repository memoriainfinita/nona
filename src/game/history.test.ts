import { expect, test } from 'vitest'
import type { Level } from '../bank/bank'
import { byMonth, filterHistory } from './history'
import type { HistoryEntry } from './records'

const entry = (id: string, completedAt: number, level: Level = 'medium', seed: number | null = 1): HistoryEntry => ({
  id, level, seed, daily: null, timeMs: 1000, hintsUsed: 0, completedAt,
})
const ids = (list: HistoryEntry[]) => list.map((e) => e.id)
// Local time, as the player sees it.
const at = (year: number, month: number, day: number, hour = 12) => new Date(year, month, day, hour).getTime()

const history = [
  entry('old', at(2025, 11, 31, 23)),
  entry('new', at(2026, 1, 3), 'hard'),
  entry('own', at(2026, 0, 20), 'hard', null),
  entry('first', at(2026, 0, 1, 0)),
]

test('newest first, without touching the list it gets', () => {
  const before = ids(history)
  expect(ids(filterHistory(history, 'all'))).toEqual(['new', 'own', 'first', 'old'])
  expect(ids(history)).toEqual(before)
})

test('a level includes its custom puzzles; custom has only those', () => {
  expect(ids(filterHistory(history, 'hard'))).toEqual(['new', 'own'])
  expect(ids(filterHistory(history, 'custom'))).toEqual(['own'])
  expect(filterHistory(history, 'master')).toEqual([])
})

test('months are local, and the same month of another year is another group', () => {
  const months = byMonth(filterHistory([...history, entry('year-ago', at(2025, 0, 5))], 'all'))
  expect(months.map((m) => [m.year, m.month, ids(m.entries)])).toEqual([
    [2026, 1, ['new']],
    [2026, 0, ['own', 'first']],
    [2025, 11, ['old']],
    [2025, 0, ['year-ago']],
  ])
  expect(byMonth([])).toEqual([])
})
