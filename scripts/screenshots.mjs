// Screenshots for docs/guide and docs/nona-desktop.png, from the production build served by `pnpm preview` (port 4173).
// Firefox, English, muted. Run by hand when the interface changes: `node scripts/screenshots.mjs`.
// The guide names the technique in the hint captures: Math.random is fixed so every run gets the same puzzle.
import { firefox } from 'playwright';

const url = process.env.URL ?? 'http://127.0.0.1:4173/';
const out = 'docs/guide/img/';
const browser = await firefox.launch({ firefoxUserPrefs: { 'media.volume_scale': '0.0' } });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-US' })).newPage();
await page.addInitScript(() => {
  let n = 7;
  Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647;
});

await page.goto(url);
await page.waitForTimeout(3000);
await page.screenshot({ path: `${out}new-game.png` });

await page.getByRole('button', { name: 'Hard', exact: true }).click();
await page.getByRole('button', { name: 'Start Hard' }).click();
await page.waitForTimeout(2500);
await page.screenshot({ path: `${out}board.png` });

await page.keyboard.press('h');
await page.waitForTimeout(2500);
await page.keyboard.press('Enter');
await page.waitForTimeout(1500);
await page.screenshot({ path: `${out}hint-2.png` });
await page.keyboard.press('Enter');
await page.waitForTimeout(1500);
await page.screenshot({ path: `${out}hint-3.png` });
await page.keyboard.press('Escape');

await page.getByRole('link', { name: 'Stats' }).click();
await page.waitForTimeout(1500);
await page.screenshot({ path: `${out}stats.png` });
await page.getByRole('link', { name: 'Settings' }).click();
await page.waitForTimeout(1500);
await page.screenshot({ path: `${out}settings.png` });

// README, desktop: dark theme, an Expert game with some cells solved, notes and a digit highlighted.
const wide = await (
  await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'en-US', colorScheme: 'dark' })
).newPage();
await wide.addInitScript(() => {
  let n = 7;
  Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647;
});
await wide.goto(`${url}#/settings`);
await wide.getByRole('button', { name: 'Dark', exact: true }).click();
await wide.getByRole('button', { name: 'Cell first' }).click();
await wide.goto(`${url}#/play`);
await wide.getByRole('button', { name: 'Expert', exact: true }).click();
await wide.getByRole('button', { name: 'Start Expert' }).click();
await wide.locator('.board').waitFor();
await wide.waitForTimeout(1000);
const { givens, solution } = await wide.evaluate(
  () =>
    new Promise((resolve, reject) => {
      const open = indexedDB.open('nona');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const all = open.result.transaction('games').objectStore('games').getAll();
        all.onsuccess = () => resolve(all.result[0]);
      };
    }),
);
const empty = givens.flatMap((g, i) => (g ? [] : [i]));
for (const i of empty.filter((_, k) => k % 6 === 0)) {
  await wide.locator('.cell').nth(i).click();
  await wide.keyboard.press(String(solution[i]));
}
await wide.getByRole('button', { name: 'Fill notes' }).click();
await wide.locator('.cell').nth(givens.findIndex((g) => g)).click();
await wide.mouse.move(0, 0);
await wide.waitForTimeout(500);
await wide.screenshot({ path: 'docs/nona-desktop.png' });

await browser.close();
