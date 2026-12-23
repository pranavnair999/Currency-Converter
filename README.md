# RateFlow — Live Currency Converter

A fast, responsive currency converter built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**. It uses real-time and historical European Central Bank reference rates via the free, open-source [Frankfurter API](https://frankfurter.dev/)—no API key required.

![CI](https://github.com/pranavnair999/Currency-Converter/actions/workflows/ci.yml/badge.svg)
![License: MIT](https://img.shields.io/badge/License-MIT-0f766e.svg)

## Features

- **Instant conversion across 31 major currencies** with adaptive decimal formatting and quick amount presets (`100`, `500`, `1,000`, `5,000`)
- **Searchable currency picker** with country flags (and offline monogram fallback) and popular quick-select chips
- **One-click currency swap** with smooth animation and bidirectional unit/inverse rate display
- **Interactive historical rate chart** (`7D`, `1M`, `3M`, `1Y`) built with custom responsive SVG, crosshair hover tooltip, trend percentage badge, and period high / low / average stats
- **Multi-currency comparison watchlist** to preview the entered amount across pinned currencies simultaneously (add, remove, or click to switch target)
- **Saved conversion history** persisted in `localStorage` so you can restore past lookups anytime
- **Offline resilience**: caches responses in `localStorage` with TTL, falls back to the Open ExchangeRate API if needed, and clearly flags offline reference rates when disconnected
- **Light & dark mode** synced with system preference and persisted locally
- **Tested & CI-ready** with Vitest unit tests, strict TypeScript checking, and GitHub Actions

## Tech Stack

- [React 19](https://react.dev/) & [TypeScript 5](https://www.typescriptlang.org/)
- [Vite 6](https://vite.dev/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Lucide Icons](https://lucide.dev/)
- [Vitest](https://vitest.dev/)
- [Frankfurter API](https://frankfurter.dev/) (ECB reference data, no key required)

## Getting Started

```bash
git clone https://github.com/pranavnair999/Currency-Converter.git
cd Currency-Converter
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Optional Configuration

No environment variables are needed to run the app. If you self-host a Frankfurter instance, copy `.env.example` to `.env` and update `VITE_RATES_API_BASE_URL`:

```env
VITE_RATES_API_BASE_URL=https://api.frankfurter.dev/v1
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run typecheck` | Run strict TypeScript type checking |
| `npm test` | Run unit tests with Vitest |
| `npm run build` | Type-check and build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

## Project Structure

```text
├── .github/workflows/ci.yml   # GitHub Actions CI (typecheck, test, build)
├── public/favicon.svg         # App icon
├── src/
│   ├── api/
│   │   └── ratesApi.ts        # Frankfurter + fallback API client with TTL caching
│   ├── components/
│   │   ├── ConverterCard.tsx  # Main input/output card, swap, quick amounts, actions
│   │   ├── CurrencyFlag.tsx   # Circular flag image with monogram fallback
│   │   ├── CurrencySelect.tsx # Searchable dropdown with popular chips
│   │   ├── Header.tsx         # Brand header, live status pill, theme toggle
│   │   ├── HistoryCard.tsx    # Saved conversions list with one-click restore
│   │   ├── RateChart.tsx      # Interactive SVG historical trend chart
│   │   └── WatchlistCard.tsx  # Multi-currency side-by-side comparison
│   ├── data/
│   │   └── currencies.ts      # Metadata for 31 ECB currencies + offline snapshot
│   ├── hooks/
│   │   ├── useExchangeRates.ts
│   │   ├── useLocalStorage.ts
│   │   └── useTheme.ts
│   ├── types/
│   │   └── currency.ts
│   ├── utils/
│   │   ├── conversion.ts      # Pure conversion, cross-rate, and stats math
│   │   ├── conversion.test.ts # Vitest unit tests
│   │   └── format.ts          # Locale-aware currency, rate, and date formatters
│   ├── App.tsx
│   ├── index.css              # Tailwind v4 + light/dark design tokens
│   └── main.tsx
├── .env.example
├── LICENSE
└── README.md
```

## License

This project is licensed under the [MIT License](LICENSE).

## Attribution

Exchange rates are provided by the [Frankfurter API](https://frankfurter.dev/) using European Central Bank reference data. Secondary live fallback uses [ExchangeRate-API Open Access](https://www.exchangerate-api.com/). All displayed rates are mid-market estimates for informational purposes.
