# nmlss.io

Personal dummy site for **Di Ø** (`@di_null`). Dark teal Auros-inspired layout, a header image carousel, the latest three YouTube uploads, and a JSON newsfeed.

## Local

Serve the folder over HTTP (module JS and `fetch` need a server):

```bash
python3 -m http.server 4173
```

Then open `http://127.0.0.1:4173`.

## Edit content

- Header slides: files in `img/carousel/` plus the list in `data/carousel.json`
- Newsfeed: `data/news.json`
- YouTube: live feed from channel `UCke1ji1ju117fG2wsYKS70Q` via `/api/videos` (Cloudflare Pages Function), with rss2json + hardcoded fallbacks

## Deploy

Cloudflare Pages project `nmlss`, production branch `main`, custom domain `nmlss.io`.
