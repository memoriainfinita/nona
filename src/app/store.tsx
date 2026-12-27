import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { type BankPuzzle, type Level, loadDaily, loadLevel } from '../bank/bank'
import { HintEngine } from '../engine/client'
import { createGame, type Game } from '../game/game'
import { parseGrid } from '../game/grid'
import { dailyPuzzle, historyPuzzle, type Picked, pickPuzzle } from '../game/pick'
import type { HistoryEntry } from '../game/records'
import { utcDate } from '../game/records'
import type { Settings } from '../game/settings'
import { IDENTITY } from '../game/transform'
import {
  type Db,
  deleteGame,
  finishGame,
  listGames,
  listHistory,
  loadSettings,
  openNona,
  playedSeeds,
  saveGame,
  saveSettings,
} from '../storage/db'
import { newId } from './id'

export interface Store {
  db: Db
  settings: Settings
  /** Games in progress, most recently played first. */
  games: Game[]
  history: HistoryEntry[]
  /** One engine for the whole app: the worker and WASM load on the first hint. */
  engine: HintEngine
  /** The game on screen, if any. */
  activeId: string | null
  setActiveId: (id: string | null) => void
  updateSettings: (patch: Partial<Settings>) => void
  save: (game: Game) => Promise<void>
  /** Starting a bank game gives null when its puzzles can't be loaded; the notice says so. */
  startGame: (level: Level) => Promise<Game | null>
  /** The daily of a UTC date, today by default: the game in progress for it, or a new one. */
  startDaily: (date?: string) => Promise<Game | null>
  /** A puzzle entered by the player, already checked: one solution. */
  startCustom: (givens: number[], solution: number[], level: Level) => Promise<Game>
  /** The puzzle of a history entry as it was played; null if its seed is not in the bank. */
  puzzleOf: (entry: HistoryEntry) => Promise<PlayedPuzzle | null>
  /** A new normal game with the puzzle of a history entry. */
  replay: (entry: HistoryEntry) => Promise<Game | null>
  discard: (id: string) => Promise<Game | undefined>
  restore: (game: Game) => Promise<void>
  finish: (game: Game, entry: HistoryEntry) => Promise<void>
  /** Re-reads everything from IndexedDB (after import or clear). */
  reload: () => Promise<void>
  /** Something that failed and the player should know, until dismissed. */
  notice: string | null
  notify: (text: string) => void
  dismissNotice: () => void
}

export const SAVE_FAILED = 'Couldn’t save in this browser. Its storage may be full. Changes are lost when you close this tab.'
export const LOAD_FAILED = 'Couldn’t load the puzzles. Check your connection and reload the page.'

/** A puzzle as it was played: from the bank, or entered by the player. */
export type PlayedPuzzle = Omit<Picked<BankPuzzle>, 'entry'>

const StoreContext = createContext<Store | null>(null)

export function useStore(): Store {
  const store = useContext(StoreContext)
  if (!store) throw new Error('useStore outside StoreProvider')
  return store
}

interface Data {
  db: Db
  settings: Settings
  games: Game[]
  history: HistoryEntry[]
}

/** Asks for storage the browser won't clear by itself. Not there over plain HTTP. */
async function keepStorage(): Promise<void> {
  try {
    if (!(await navigator.storage.persisted())) await navigator.storage.persist()
  } catch {
    // Without it the history still works, as before.
  }
}

async function readAll(db: Db): Promise<Data> {
  const [settings, games, history] = await Promise.all([loadSettings(db), listGames(db), listHistory(db)])
  return { db, settings, games, history }
}

export function StoreProvider({ children, dbName }: { children: ReactNode; dbName?: string }) {
  const [data, setData] = useState<Data | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const engine = useRef<HintEngine>(null)
  engine.current ??= new HintEngine()
  const starting = useRef(new Map<string, Promise<unknown>>())
  const [notice, setNotice] = useState<string | null>(null)
  const saveFailed = useRef(false)
  const dismissNotice = useCallback(() => setNotice(null), [])

  /**
   * Waits for a write. The first failure shows the notice; later ones stay quiet until a write
   * works again (the clock saves every few seconds), and then the notice goes away by itself.
   */
  const written = useCallback(async (write: Promise<unknown>) => {
    try {
      await write
      if (saveFailed.current) setNotice((n) => (n === SAVE_FAILED ? null : n))
      saveFailed.current = false
    } catch {
      if (!saveFailed.current) setNotice(SAVE_FAILED)
      saveFailed.current = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const opening = openNona(dbName)
    opening
      .then(readAll)
      .then((d) => !cancelled && setData(d))
      .catch((e) => !cancelled && setError(String(e)))
    return () => {
      cancelled = true
      // Close the connection so the database can be deleted or upgraded elsewhere.
      void opening.then((db) => db.close()).catch(() => {})
    }
  }, [dbName])

  const upsert = useCallback((game: Game) => {
    setData((d) => d && { ...d, games: [game, ...d.games.filter((g) => g.id !== game.id)] })
  }, [])

  const store = useMemo<Store | null>(() => {
    if (!data) return null
    const { db } = data
    /** A second click while the first one is still starting a game gets that same game. */
    const once = <T,>(kind: string, start: () => Promise<T>): Promise<T> => {
      const running = starting.current.get(kind) as Promise<T> | undefined
      if (running) return running
      const promise = start().finally(() => starting.current.delete(kind))
      starting.current.set(kind, promise)
      return promise
    }
    /** Even if it can't be stored, the game opens: it can be played in this tab. */
    const create = async (game: Game) => {
      await written(saveGame(db, game, game.updatedAt))
      upsert(game)
      setActiveId(game.id)
      return game
    }
    /** The bank files load on demand: without them there is no game, only the notice. */
    const loaded = async <T,>(load: Promise<T>): Promise<T | null> => {
      try {
        return await load
      } catch {
        setNotice(LOAD_FAILED)
        return null
      }
    }
    const puzzleOf = async (entry: HistoryEntry): Promise<PlayedPuzzle | null> => {
      if (entry.custom) return { transform: IDENTITY, givens: parseGrid(entry.custom.puzzle), solution: parseGrid(entry.custom.solution) }
      if (entry.seed === null) return null
      return (
        historyPuzzle([await loadLevel(entry.level)], entry.seed, entry.transform) ??
        historyPuzzle([await loadDaily()], entry.seed, entry.transform)
      )
    }
    return {
      ...data,
      engine: engine.current!,
      activeId,
      setActiveId,
      updateSettings: (patch) => {
        const settings = { ...data.settings, ...patch }
        setData((d) => d && { ...d, settings })
        void written(saveSettings(db, settings))
      },
      save: async (game) => {
        // The list changes first: coming back to the game must find its last state.
        const now = Date.now()
        upsert({ ...game, updatedAt: now })
        await written(saveGame(db, game, now))
      },
      startGame: (level) => once('game', async () => {
        const list = await loaded(loadLevel(level))
        if (!list) return null
        // Unreadable storage only loses the preference for puzzles not played yet.
        const played = await playedSeeds(db, level).catch(() => new Set<number>())
        const picked = pickPuzzle(list, played, Math.random)
        const now = Date.now()
        return create(createGame({ id: newId(), level, seed: picked.entry.seed, daily: null, transform: picked.transform, givens: picked.givens, solution: picked.solution, now }))
      }),
      startDaily: (date) => once('daily', async () => {
        const now = Date.now()
        const day = date ?? utcDate(now)
        const existing = data.games.find((g) => g.daily === day)
        if (existing) {
          setActiveId(existing.id)
          return existing
        }
        const list = await loaded(loadDaily())
        if (!list) return null
        const picked = dailyPuzzle(list, day)
        return create(createGame({ id: newId(), level: picked.entry.level, seed: picked.entry.seed, daily: day, transform: picked.transform, givens: picked.givens, solution: picked.solution, now }))
      }),
      startCustom: (givens, solution, level) =>
        create(createGame({ id: newId(), level, seed: null, daily: null, transform: IDENTITY, givens, solution, now: Date.now() })),
      puzzleOf,
      replay: (entry) => once('replay', async () => {
        const picked = await loaded(puzzleOf(entry))
        if (!picked) return null
        return create(createGame({ id: newId(), level: entry.level, seed: entry.seed, daily: null, transform: picked.transform, givens: picked.givens, solution: picked.solution, now: Date.now() }))
      }),
      discard: async (id) => {
        const game = data.games.find((g) => g.id === id)
        setData((d) => d && { ...d, games: d.games.filter((g) => g.id !== id) })
        await written(deleteGame(db, id))
        return game
      },
      restore: async (game) => {
        setData((d) => d && { ...d, games: [...d.games, game].sort((a, b) => b.updatedAt - a.updatedAt) })
        await written(saveGame(db, game, game.updatedAt))
      },
      finish: async (game, entry) => {
        // The list changes first, so the menu never shows a solved game while IndexedDB writes.
        setData((d) => d && { ...d, games: d.games.filter((g) => g.id !== game.id), history: [...d.history, entry] })
        await written(finishGame(db, game.id, entry))
        // The history is for good: ask the browser not to clear it when space runs low. With the
        // first game and then every tenth: Chrome may accept later, and Firefox asks the player.
        const solved = data.history.length + 1
        if (solved === 1 || solved % 10 === 0) void keepStorage()
      },
      reload: async () => {
        setData(await readAll(db))
        setActiveId(null)
      },
      notice,
      notify: setNotice,
      dismissNotice,
    }
  }, [data, activeId, upsert, written, notice, dismissNotice])

  if (error) {
    return (
      <main className="fatal">
        <h1>nona</h1>
        <p>Couldn’t open this browser’s storage, so games can’t be saved. Private windows sometimes block it.</p>
      </main>
    )
  }
  if (!store) return null
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}
