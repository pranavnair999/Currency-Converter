# Currency Converter

A fast, responsive currency converter built with React, TypeScript, Vite, and Tailwind CSS. Uses free live and historical exchange rates from the [Frankfurter API](https://frankfurter.dev/) (no API key required).

## Features

- **Bidirectional converter** — type in either box for instant forward or reverse conversion across 31 currencies
- **Bank & card fee calculator** — preview real-world payout, fee cost, and effective rate (`0%`, `1%`, `2.5%`, `3.5%`, or custom `%`)
- **Historical rate chart** — interactive `7D`, `1M`, `3M`, and `1Y` trends with high, low, and average stats
- **Multi-currency watchlist** — compare your amount across pinned currencies side by side
- **Rate target alerts** — save target rates for any pair and track how close the market is
- **Quick cheat sheet** — two-way reference table (`1` to `5,000`) with one-click copy
- **Saved history & CSV export** — restore past conversions anytime or export them as a CSV file
- **Shortcuts & polish** — press `/` to focus amount, `S` to swap, light/dark mode, and offline fallback rates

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
