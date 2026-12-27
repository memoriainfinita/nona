import { deleteDB } from 'idb'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { createGame, type Game } from '../game/game'
import { IDENTITY } from '../game/transform'
import { listGames, openNona, saveGame } from '../storage/db'
import { LOAD_FAILED, SAVE_FAILED } from './store'

// What the player sees when the bank does not load or the browser cannot store.
const fail = vi.hoisted(() => ({ load: false }))
vi.mock('../bank/bank', async (original) => {
  const bank = await original<typeof import('../bank/bank')>()
  const offline = () => Promise.reject(new Error('offline'))
  return {
    ...bank,
    loadLevel: (level: Parameters<typeof bank.loadLevel>[0]) => (fail.load ? offline() : bank.loadLevel(level)),
    loadDaily: () => (fail.load ? offline() : bank.loadDaily()),
  }
})

let root: Root
let host: HTMLElement
let dbName: string
const put = IDBObjectStore.prototype.put
const full = () => {
  throw new DOMException('full', 'QuotaExceededError')
}

const $ = (sel: string) => host.querySelector<HTMLElement>(sel)
const waitFor = (fn: () => unknown) => expect.poll(fn, { timeout: 10_000 }).toBeTruthy()
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const button = (name: RegExp) =>
  [...host.querySelectorAll('button')].find((b) => name.test(b.getAttribute('aria-label') ?? b.textContent ?? ''))!
const notice = () => $('.notice span')?.textContent

beforeEach(async () => {
  fail.load = false
  window.location.hash = '/play'
  dbName = `nona-fail-${crypto.randomUUID()}`
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  root.render(<App dbName={dbName} />)
  await waitFor(() => $('.home'))
})

afterEach(async () => {
  IDBObjectStore.prototype.put = put
  root.unmount()
  host.remove()
  await deleteDB(dbName)
})

test('puzzles that do not load: no game, a notice, and it can be dismissed', async () => {
  fail.load = true
  button(/^Start /).click()
  await waitFor(() => notice() === LOAD_FAILED)
  expect($('.board')).toBeNull()
  button(/^Dismiss$/).click()
  await waitFor(() => !$('.notice'))
  // Nothing is left half-started: with the bank back, Start works.
  fail.load = false
  button(/^Start /).click()
  await waitFor(() => $('.board'))
})

test('the calendar says when its list does not load', async () => {
  fail.load = true
  window.location.hash = '/daily'
  await waitFor(() => $('.daily-page [role="alert"]')?.textContent === LOAD_FAILED)
})

test('storage that fails: the game goes on, one notice, and it goes away once saving works', async () => {
  const paint = async (color: RegExp) => {
    button(/^Color$/).click()
    await waitFor(() => $('.palette'))
    button(color).click()
    await waitFor(() => button(color).getAttribute('aria-checked') === 'true')
    $('.cell')!.click()
    button(/^Color$/).click()
    await waitFor(() => !$('.palette'))
  }
  IDBObjectStore.prototype.put = full
  button(/^Start /).click()
  await waitFor(() => $('.board') && notice() === SAVE_FAILED)
  button(/^Dismiss$/).click()
  await waitFor(() => !$('.notice'))
  // Another failed save stays quiet after the dismissal.
  await paint(/^Red$/)
  await sleep(1000)
  expect($('.notice')).toBeNull()
  // It works again, then fails again: a new notice, which the next good save takes away.
  IDBObjectStore.prototype.put = put
  await paint(/^Blue$/)
  await sleep(1000)
  IDBObjectStore.prototype.put = full
  await paint(/^Green$/)
  await waitFor(() => notice() === SAVE_FAILED)
  IDBObjectStore.prototype.put = put
  await paint(/^Pink$/)
  await waitFor(() => !$('.notice'))
}, 30_000)

// ---- Data actions in Settings ----

const PUZZLE = '.981.6.........389....4...52.531.76.4...2...1.13.648.26...8....321.........4.312.'
const SOLUTION = '598136247164572389732948615285319764476825931913764852649281573321657498857493126'
const digits = (s: string) => [...s].map((ch) => (ch === '.' ? 0 : Number(ch)))
const game = (id: string): Game =>
  createGame({ id, level: 'medium', seed: 1, daily: null, transform: IDENTITY, givens: digits(PUZZLE), solution: digits(SOLUTION), now: 0 })

const storedIds = async () => {
  const db = await openNona(dbName)
  const ids = (await listGames(db)).map((g) => g.id)
  db.close()
  return ids
}

async function openSettings() {
  window.location.hash = '/settings'
  await waitFor(() => $('.settings'))
}

function pick(file: File) {
  const input = host.querySelector<HTMLInputElement>('input[type="file"]')!
  const data = new DataTransfer()
  data.items.add(file)
  input.files = data.files
  input.dispatchEvent(new Event('change', { bubbles: true }))
}

test('an export that fails says so', async () => {
  await openSettings()
  const create = URL.createObjectURL
  URL.createObjectURL = () => {
    throw new Error('no blob')
  }
  try {
    button(/^Export$/).click()
    await waitFor(() => notice() === 'Couldn’t export your data.')
  } finally {
    URL.createObjectURL = create
  }
})

test('a file that cannot be read says so', async () => {
  await openSettings()
  const file = new File(['{}'], 'gone.json', { type: 'application/json' })
  file.text = () => Promise.reject(new DOMException('gone', 'NotFoundError'))
  pick(file)
  await waitFor(() => notice() === 'Couldn’t read this file.')
  expect($('.dialog')).toBeNull()
})

test.each(['Replace', 'Merge'])('%s that fails says so and keeps what the device had', async (mode) => {
  const db = await openNona(dbName)
  await saveGame(db, game('mine'))
  db.close()
  await openSettings()
  const backup = { app: 'nona', version: 1, exportedAt: 0, games: [game('theirs')], history: [], settings: {} }
  pick(new File([JSON.stringify(backup)], 'backup.json', { type: 'application/json' }))
  await waitFor(() => $('.dialog'))
  IDBObjectStore.prototype.put = full
  button(new RegExp(`^${mode}$`)).click()
  await waitFor(() => notice() === 'Couldn’t import this file.')
  expect($('.dialog')).toBeNull()
  expect(await storedIds()).toEqual(['mine'])
})

test('clearing the history that fails says so and keeps the games', async () => {
  const db = await openNona(dbName)
  await saveGame(db, game('mine'))
  db.close()
  await openSettings()
  button(/^Clear history$/).click()
  await waitFor(() => $('.dialog'))
  // Only the second store fails: the first one's clear must be undone too.
  const clear = IDBObjectStore.prototype.clear
  IDBObjectStore.prototype.clear = function () {
    if (this.name === 'history') throw new DOMException('broken', 'UnknownError')
    return clear.call(this)
  }
  try {
    host.querySelector<HTMLButtonElement>('.dialog .danger-solid')!.click()
    await waitFor(() => notice() === 'Couldn’t clear the history.')
    expect(await storedIds()).toEqual(['mine'])
  } finally {
    IDBObjectStore.prototype.clear = clear
  }
})
