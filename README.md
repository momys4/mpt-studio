# MPT Studio

An industrial-minimalist web UI for [MoneyPrinterTurbo](https://github.com/harry0703/MoneyPrinterTurbo) — generate short videos from a topic, track progress, and play results from a clean control panel.

Dark red (`#991B1B`) + graphite gray theme, monospace labels, sharp-edged panels.

## Features

- **Generate** — video / audio-only / subtitle modes: subject, aspect ratio (9:16 · 16:9 · 1:1), voice, language, script, plus advanced options (clip duration, video count, threads, transitions, subtitle styling, BGM)
- **History** — live progress polling (state + %), inline video player, audio track & subtitle download, task delete
- **Library** — upload local clips and BGM files for use as materials
- **Settings** — backend URL, optional API key, connection test
- **i18n** — English, Indonesian, Filipino, Chinese, Russian, Japanese, Korean, Spanish

## Requirements

- Node.js 18+
- A running [MoneyPrinterTurbo](https://github.com/harry0703/MoneyPrinterTurbo) backend (API server, default `http://localhost:8080`)

## Quick start

```bash
# 1. start the MoneyPrinterTurbo API (in its own terminal)
cd MoneyPrinterTurbo
uv run python main.py        # serves http://localhost:8080

# 2. start this app
npm install
npm run dev                  # serves http://localhost:3000
```

Open **http://localhost:3000**.

Your browser only talks to the Vite dev server; a proxy forwards `/mpt/*` to the backend, so no CORS setup is needed on the MoneyPrinterTurbo side.

### Backend on another host/port?

```bash
MPT_BASE_URL=http://192.168.1.50:8080 npm run dev
```

Or set the base URL in the **Settings** page and disable the proxy (direct mode — requires the backend to allow your origin via `CORS_ALLOWED_ORIGINS`).

## Configuring providers

LLM keys, stock footage keys (Pexels/Pixabay), and the TTS provider are configured in MoneyPrinterTurbo's `config.toml` — this app does not manage them. See the [MoneyPrinterTurbo README](https://github.com/harry0703/MoneyPrinterTurbo) for details. Restart the backend after changing `config.toml`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | dev server on port 3000 with `/mpt` proxy |
| `npm run build` | production build to `dist/` |
| `npm run preview` | preview the production build (no proxy — use `npm run dev` for backend calls) |
| `npm run lint` | TypeScript type check |

## Credits

This project wraps the API of **[MoneyPrinterTurbo](https://github.com/harry0703/MoneyPrinterTurbo)** by [harry0703](https://github.com/harry0703), licensed under the [MIT License](https://github.com/harry0703/MoneyPrinterTurbo/blob/main/LICENSE). All video generation is performed by MoneyPrinterTurbo.

## License

MIT — see [LICENSE](LICENSE).
