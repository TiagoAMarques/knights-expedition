# The Knight’s Expedition

A cooperative, untimed game for a shared screen and an 8×8 chessboard. [Play on GitHub Pages](https://tiagoamarques.github.io/knights-expedition/) or open `site/index.html` locally. No installation required.

Take turns clicking a gold tile. Find the three banners and bring them back to D4. Each jump spends one move of lantern light. You can finish by moonlight if it runs out. Every move and quote answer is final.

Each new card offers one guess. Choose between Gege Akutami’s Jujutsu Kaisen and Noam Chomsky. A correct answer reveals a broad search area or the distance home. Watchtowers and foxes can give a second clue about the shade of the square. A miss gives no tip. The 20 short excerpts shuffle again after each full deck. English translations vary. See [quote sources](site/quotes.js).

Choose Solo or Team, then type a nickname or use Suggest a name. Each team shares one board. Progress is saved in this browser when local storage is available. Resume keeps the original nickname. Starting a replacement map removes the unfinished run.

## Sharing the leaderboard

Finish a map, open Leaderboard and choose Copy leaderboard link. Send it to the group. Opening it combines those results with the recipient’s browser scores. After playing, copy a fresh link back to the group. Older links are snapshots. Everyone can play separately without an account.

The board keeps the best result per nickname and mode. Fewest moves wins, then highest percentage of correct quote guesses. Exact ties share a rank. Use distinct nicknames. Maps are shuffled, and these are friendly, unverified results.

There is no public score database. The link contains all displayed nicknames and results in its URL fragment. Anyone with a copy can read or forward them, so use aliases.

Run `node test.cjs` to check the game rules. The Pages workflow tests pushes to main and publishes only the site folder. The castle illustration was generated for this game.
