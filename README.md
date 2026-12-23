# Currency Converter

A simple, responsive currency converter built with React, TypeScript, Vite, and Tailwind CSS. Uses free live and historical exchange rates from the [Frankfurter API](https://frankfurter.dev/) (no API key required).

## Features

- Convert between 31 major currencies in real time
- Searchable currency selector with quick swap
- Historical rate chart (`7D`, `1M`, `3M`, `1Y`)
- Side-by-side comparison watchlist
- Saved conversion history (stored in `localStorage`)
- Light and dark mode
- Caching and offline fallback rates

## Getting Started

```bash
git clone https://github.com/pranavnair999/Currency-Converter.git
cd Currency-Converter
npm install
npm run dev
```

## Scripts

- `npm run dev` — start the development server
- `npm run typecheck` — check TypeScript types
- `npm test` — run unit tests
- `npm run build` — build for production
