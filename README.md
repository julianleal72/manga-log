# Manga Log

A personal manga tracker that runs in the browser, including as an iPhone Home Screen app. It is the manga version of [Anime Log](https://github.com/julianleal72/anime-log): same library, search, bulk add, matching, stats, themes, and backup flow, with chapters and volumes instead of episodes.

Your library stays on the phone. Nothing is uploaded.

## What you can do

- Search Tenrai (MyAnimeList) and add a title with its cover, year, format, authors, and chapter and volume counts
- Track two counters per title: **chapters** and **volumes**, each with its own total
- Mark a title Reading, Plan to Read, Completed, On Hold, or Dropped
- Rate it out of 10, write notes, set a favourite, and record when you started reading and when you finished, plus rereads
- Bulk-add a list of titles. They show up immediately and pick up covers in the background
- Add a title by hand (with a photo) when it is missing from the catalogues
- Sort, filter, and search the library. Switch between grid and list
- See stats for chapters read, volumes read, ratings, formats, and genres
- Export JSON or CSV, and import that file again later (replace or merge)

Remove a title from its own page. There is no button that deletes the whole library.

## Chapters, volumes, and format

Tenrai type `One-shot` and AniList format `ONE_SHOT` are stored as **One-shot**. Everything else (Manga, Manhwa, Manhua, Novel, Light Novel, Doujinshi) is stored as **Series**. The original name, such as Manhwa or Light Novel, is kept and shown as a small tag.

Chapter and volume totals are often unknown. Berserk, for example, comes back with both totals empty. Leave them blank or type them in on the title. Progress reads **Ch 120** when there is no chapter total and **Ch 120 / 364** when there is one (volumes use **Vol 2** and **Vol 2 / 37**). A title is marked completed on its own only when a total exists and you reach it.

## Catalogue

Search uses one base URL, `https://api.tenrai.org/v1`, and calls `/manga?q=…&limit=…`. Tenrai is Jikan-v4-shaped MyAnimeList data, allows cross-origin requests, and allows 120 requests per minute. A 429 waits and retries. Each request times out after 9 seconds.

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

The service worker caches `mangalog-shell-v1` (the app shell) and `mangalog-art-v1` (covers). Those names are not Anime Log's (`animeLog.v1`, `animelog-shell-v3`). Both apps can be installed on `julianleal72.github.io` without sharing a library. Manga Log never deletes Anime Log's caches.

Export a JSON backup now and then and keep it in iCloud Drive or Files. CSV opens in a spreadsheet. Import accepts this app's own JSON (`{ "app": "Manga Log", "items": [ … ] }`) and its own CSV.

CSV columns: `title`, `titleEnglish`, `titleJapanese`, `year`, `startDate`, `type`, `format`, `chapters`, `volumes`, `status`, `chapterProgress`, `volumeProgress`, `rating`, `favorite`, `startedAt`, `finishedAt`, `rereads`, `genres`, `authors`, `serialization`, `publishStatus`, `malId`, `anilistId`, `notes`.

`type` is Series or One-shot. `format` is the raw publication (Manga, Manhwa, Light Novel, …). `chapters` and `volumes` are totals and may be empty.

## Run it locally

From this folder:

```bash
python3 -m http.server 8080
```

Then open `http://127.0.0.1:8080/`.

## Caveats

- Covers come from MyAnimeList or AniList. They are usually the right art, not a guarantee of a particular edition
- When a search is ambiguous, matching prefers a series over a one-shot, then the earliest publication. Use **Re-match** if a sequel or a novel adaptation was chosen
- Ongoing series often have no chapter or volume total. Fill the total in yourself when you know it
