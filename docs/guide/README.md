# nona guide

How to play nona and use its hints. The [README](../../README.md) lists everything the app does; this page is a short walk through.

Open https://memoriainfinita.github.io/nona/. Everything stays in your browser: there is no account, and nothing is uploaded.

## Start a game

![New game: six levels from Easy to Master, a daily puzzle and Continue](img/new-game.png)

Pick a level, from Easy to Master, and press **Start**. **Enter a puzzle** lets you type or paste one of your own. The daily puzzle is the same for everyone and changes at midnight UTC; the calendar next to it opens the past days. Games in progress wait under **Continue**.

## Play

![A Hard game: the board, the number pad with how many of each are left, and the timer](img/board.png)

- **Number first:** tap a number to fix it, then the cells. Tap it again to switch between numbers and notes. Erase or `Esc` lets it go
- **Cell first:** tap the cell, then the number. You can switch the input mode in Settings
- Right-click writes in the other notes mode
- The keyboard: arrows move, `1`–`9` place, `N` notes, `E` erase, `C` color, `H` hint, Space pause, `Ctrl+Z` and `Ctrl+Y` undo and redo
- Notes clean themselves when you place a number. **Fill notes** writes the candidates in every empty cell without notes; once they all have some, it turns into **Clear notes**, which removes them all

## Ask for a hint

Press `H`, or the hint button. A hint comes in three steps, so you can stop when you have learned enough:

1. **The technique** — here a *Hidden single* — and where to look
2. **The cells involved**, highlighted on the board
3. **The conclusion**, with its explanation, and **Apply** to place it

![The hint card at its second step: Hint · Hidden single, «Look at the highlighted cells», with Close and Show conclusion](img/hint-2.png)

`Enter` goes to the next step or applies the hint, and `Esc` closes it. If some of the numbers on the board do not match the solution, the hint marks them and offers to remove them before the next step.

![The conclusion: the technique explained and the Apply button](img/hint-3.png)

## Stats and settings

![Settings: mistakes, input mode and the switches for notes, hints and pausing](img/settings.png)

![Stats: completed games, XP, games in progress, the last seven days and best times](img/stats.png)

- **Stats** shows your completed games, XP, the last seven days, your best times without hints and the last solved puzzles; **See all** opens the full history, by month and filtered by level. Open a game there to see the solved board and play it again
- **Settings** has, under Gameplay, how mistakes show (Off, Conflicts or Solution), the input mode, auto-clean notes, the hint and fill-notes buttons and pausing when you leave; under Display, the theme, the accent (one of seven, or a color of your own) and the number size; and the backup: **Export** saves a JSON file and **Import** restores it. Merge keeps the games and history of both; Replace deletes what is on the device first

## Install it

nona can be installed: Chrome and Edge offer it in the address bar or the menu; on Android, Firefox adds it to the home screen, and so does Safari on iPhone. After the first visit it works offline.
