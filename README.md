# The Knight’s Expedition

A cooperative, untimed game for a shared screen and an 8×8 chessboard. [Play on GitHub Pages](https://tiagoamarques.github.io/knights-expedition/) or open `site/index.html` locally. No installation required.

Take turns clicking a gold tile. Find the three banners and bring them back to D4. Each jump spends one move of lantern light. You can finish by moonlight if it runs out. Use Undo for accidental moves.

Each new card offers one guess. Choose between Gege Akutami’s Jujutsu Kaisen and Noam Chomsky. A correct answer reveals a suggested jump. A miss gives no tip. The 20 short excerpts shuffle again after each full deck. English translations vary. See [quote sources](site/quotes.js).

Progress is saved in this browser when local storage is available. New game replaces the map after confirmation.

Run `node test.cjs` to check the game rules. The Pages workflow tests pushes to main and publishes only the site folder. The castle illustration was generated for this game.
