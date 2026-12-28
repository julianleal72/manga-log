# Manga Log

A personal manga tracker that runs in the browser, including as an iPhone Home Screen app. It is the manga version of [Anime Log](https://github.com/julianleal72/anime-log): same library, search, bulk add, matching, stats, themes, and backup flow, with chapters and volumes instead of episodes.

Your library stays in this browser. Sync can copy it to a private GitHub gist so your other devices show the same titles.

## What you can do

- Search Tenrai (MyAnimeList) and add a title with its cover, year, format, authors, and chapter and volume counts
- Track two counters per title: **chapters** and **volumes**, each with its own total
- Mark a title Reading, Plan to Read, Completed, On Hold, or Dropped
- Rate it out of 10, write notes, set a favourite, and record when you started reading and when you finished, plus rereads
- Bulk-add a list of titles. Each line is looked up first, then you review the match — cover, format, year, length, and authors — and drop or swap it before anything is saved
- Add a title by hand (with a photo) when it is missing from the catalogues
- Sort, filter, and search the library by title or author. Switch between grid and list
- See stats for chapters read, volumes read, ratings, formats, and genres
- Export JSON or CSV, and import that file again later (replace or merge)

Remove a title from its own page. There is no button that deletes the whole library.

## Chapters, volumes, and format

Tenrai type `One-shot` and AniList format `ONE_SHOT` are stored as **One-shot**. Everything else (Manga, Manhwa, Manhua, Novel, Light Novel, Doujinshi) is stored as **Series**. The original name, such as Manhwa or Light Novel, is kept and shown as a small tag.

Chapter and volume totals are often unknown. Berserk, for example, comes back with both totals empty. Leave them blank or type them in on the title. Progress shows the current count either way: **Ch 145** and **Vol 16** when a total is missing, and **Ch 145 / 364** and **Vol 16 / 37** when it is known. A missing total does not cap the +/− buttons. Tap the chapter or volume number to type it: Enter or leaving the field saves it, Esc cancels, and the usual save and sync still run. A title is marked completed on its own only when a total exists and you reach it.

## Catalogue

Search uses one base URL, `https://api.tenrai.org/v1`, and calls `/manga?q=…&limit=…`. Tenrai is Jikan-v4-shaped MyAnimeList data, allows cross-origin requests, and allows 120 requests per minute. A 429 waits and retries. Each request times out after 9 seconds.

The Add tab also searches authors with the same bars. On Tenrai that is `GET /people?q=…`, then `GET /people/{id}/manga` for the closest one or two names. On AniList it is a Staff search whose `staffMedia` is limited to `MANGA`. Those works are merged into the title results without duplicates, and each card shows the author. When the query is clearly a title, title matches stay first. The same 9 second timeout and AniList fallback apply.

If Tenrai fails while the setting is **Auto**, Manga Log uses AniList (`type: MANGA`) for five minutes, then tries Tenrai again. The same title is recognised across the two sources by its MyAnimeList id (`idMal`). In Settings you can force **Tenrai only** or **AniList only**.

AniList is only the backup. Its API terms limit use in competing tracker services, and this app is a personal log that stays on your device.

## Set up GitHub Pages

The files use relative `./` paths so the app works in a project site such as `https://julianleal72.github.io/manga-log/`.

1. Push this folder to the `main` branch.
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Set the branch to **main** and the folder to **/ (root)**.
5. Save. After the deploy finishes, open `https://julianleal72.github.io/manga-log/`.

`.nojekyll` is included so Pages serves the files as they are and does not run Jekyll.

**Install on iPhone:** open the Pages URL in Safari, tap Share → **Add to Home Screen**, then open Manga Log from the new icon.

You can also open `index.html` directly for a quick look. Home Screen install and offline covers need the hosted site (or any static server).

## Data and Anime Log

Everything is in this browser's `localStorage`:

- `mangaLog.v1` — the library
- `mangaLog.prefs.v1` — sort, theme, catalogue source, last backup
- `mangaLog.sync.token` — GitHub token, only after Sync is connected
- `mangaLog.sync.gistId` — the private gist that holds the library
- `mangaLog.sync.updatedAt` — when this device's library last changed
- `mangaLog.sync.lastAt` — last successful sync
- `mangaLog.sync.error` — last sync error, cleared after a success

The service worker caches `mangalog-shell-v7` (the app shell) and `mangalog-art-v1` (covers). It does not cache `api.github.com` or `gist.githubusercontent.com`. Those names are not Anime Log's (`animeLog.v1`, `animelog-shell-v3`). Both apps can be installed on `julianleal72.github.io` without sharing a library. Manga Log never deletes Anime Log's caches.

Export a JSON backup now and then and keep it in iCloud Drive or Files. CSV opens in a spreadsheet. Import accepts this app's own JSON (`{ "app": "Manga Log", "items": [ … ] }`) and its own CSV.

CSV columns: `title`, `titleEnglish`, `titleJapanese`, `year`, `startDate`, `type`, `format`, `chapters`, `volumes`, `status`, `chapterProgress`, `volumeProgress`, `rating`, `favorite`, `startedAt`, `finishedAt`, `rereads`, `genres`, `authors`, `serialization`, `publishStatus`, `malId`, `anilistId`, `notes`.

`type` is Series or One-shot. `format` is the raw publication (Manga, Manhwa, Light Novel, …). `chapters` and `volumes` are totals and may be empty. `authors` is stored on each entry (up to eight names). Entries saved earlier without authors, but with a MyAnimeList or AniList id, are filled in quietly from the catalogue, one request at a time under the 120 per minute limit, and then saved so the next sync includes them.

Sort **Author: A–Z** and **Author: Z–A** use the first author's surname (or the name as stored, when it is a single word). Titles with no author stay at the bottom in both directions, and titles with the same author are ordered A–Z. The library search box matches those names as well as titles.

## Sync

Settings → **Sync** keeps the library in a private GitHub gist so a phone and a desktop stay together. Create a classic personal access token with only the **gist** scope ([create one](https://github.com/settings/tokens/new?scopes=gist&description=Manga%20Log%20sync)), paste it, and tap **Connect**. The token stays in this browser. It is not written into the JSON backup, and the `mangaLog.sync.*` keys do not overlap Anime Log's `animeLog.*` keys.

On connect, Manga Log looks through your gists for a file named `manga-log.json`. If there isn't one, it creates a private gist described as "Manga Log sync". If this device already has titles and they differ from the gist, it asks whether to keep the cloud copy or upload this device.

Opening the app, or returning to the tab, pulls the gist. A change here is pushed a few seconds later. The newer `updatedAt` wins. Offline, the library still works on this device and the status line shows the error until the next try. A 401 means the token is invalid or expired: disconnect, paste a new token, and connect again.

The gist file is `{ "version", "updatedAt", "library" }`. `library` is the same JSON **Export JSON** writes.

## Run it locally

From this folder:

```bash
python3 -m http.server 8080
```

Then open `http://127.0.0.1:8080/`.

## Caveats

- Covers come from MyAnimeList or AniList. They are usually the right art, not a guarantee of a particular edition
- When a search is ambiguous, matching prefers a series over a one-shot, then the earliest publication. Bulk add shows that choice before saving, and **Wrong match?** lists other results from the same search. On a title already in the library, use **Re-match** if a sequel or a novel adaptation was chosen
- Ongoing series often have no chapter or volume total. Fill the total in yourself when you know it
