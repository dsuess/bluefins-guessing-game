# Bluefins — Guess the Voice 🐟

A static guessing game: players listen to 20 audio clips and guess which Bluefin
is speaking. Guesses are **recorded** (not scored) in a Google Sheet, so you can
review them and reveal the answers yourself later.

```
index.html        the page
style.css         styling
game.js           game logic  ← paste your Apps Script URL in CONFIG.endpoint
game-data.json    clips + name list (no answers — safe to publish)
snippets/*.mp3    the 20 audio clips
apps-script.gs    the backend (paste into Google Apps Script)
```

The answers (`data.json` / `phrases.json`) are git-ignored, so the published site
never reveals who said what — players just submit their guesses.

---

## Part 1 — Set up recording (Google Sheet + Apps Script) · ~3 min

1. Go to **sheets.google.com** and create a **blank spreadsheet**. Name it
   e.g. "Bluefins Guesses".
2. In that sheet: **Extensions → Apps Script**. A code editor opens.
3. Delete the sample code, then **paste the entire contents of `apps-script.gs`**.
   Click the 💾 save icon.
4. Click **Deploy → New deployment**.
   - Click the gear ⚙ → choose **Web app**.
   - **Execute as:** Me.
   - **Who has access:** **Anyone**.  ← required so the public site can post to it.
   - **Deploy**. Approve the permissions prompt (it's your own script).
5. Copy the **Web app URL** it shows (ends in `/exec`).
6. Open `game.js`, and replace the placeholder on the `endpoint` line with that URL:
   ```js
   const CONFIG = { endpoint: "https://script.google.com/macros/s/AKfyc.../exec" };
   ```

> To test: paste the URL into a browser. You should see
> `{"ok":true,"service":"bluefins-guess-the-voice"}`.

---

## Part 2 — Publish on GitHub Pages · ~3 min

From this folder:

```bash
git add .
git commit -m "Bluefins guess-the-voice game"
```

Then create a repo on GitHub and push (replace YOURNAME):

```bash
git branch -M main
git remote add origin https://github.com/YOURNAME/bluefins-guessing-game.git
git push -u origin main
```

Now turn on Pages:

1. On GitHub: repo → **Settings → Pages**.
2. **Source:** Deploy from a branch. **Branch:** `main`, folder `/ (root)`. **Save**.
3. Wait ~1 minute. Your site is live at
   `https://YOURNAME.github.io/bluefins-guessing-game/`.

Share that link. Every submission appends a row to your Google Sheet with the
player's name and each of their 20 guesses (one column per clip).

---

## Notes
- The large `.mp4` season video and `raw.m4a` source are intentionally git-ignored
  (too big / not needed). Only the small `snippets/*.mp3` clips are published.
- To re-deploy after editing the Apps Script, use **Deploy → Manage deployments →
  edit → New version**, or the URL stays the same.
- Changing the game (text, styling) just needs another `git push`; Pages redeploys.
