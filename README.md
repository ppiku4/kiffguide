# KIFF 2026 Guide

Unofficial, interactive schedule for the 32nd Kolkata International Film Festival (16–23 Dec 2026), in English and Bengali.
Live at https://kiffguide.vercel.app

- `index.html` – the whole site (one self-contained file).
- `sync.mjs` – rebuilds the schedule inside `index.html` from the official website, kiff.in. Run with `node sync.mjs` (Node 18+).
- `.github/workflows/sync.yml` – runs the sync four times a day (05:47, 11:47, 17:47 and 23:47 IST) and commits the result; Vercel redeploys on each push.

All schedule data, posters and synopses come from kiff.in. Not affiliated with the festival. Made with the help of AI agents.
