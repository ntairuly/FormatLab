# FormatLab

FormatLab is a text formatting platform with three specialized modes — **Creative**, **Dev**, and **Academic** — built as an Angular 17 frontend and Django 5 REST API backend. Users must register or log in before accessing any formatting tools.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Angular 17 (standalone components) |
| Backend | Django 5.2 + Django REST Framework |
| Auth | JWT (djangorestframework-simplejwt) |
| Database | SQLite (default) or PostgreSQL via env vars |
| Export | TXT, PDF (reportlab), DOCX (python-docx) |

## Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.11+
- Git

## Quick Start

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # macOS/Linux
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver      # http://localhost:8000
```

### 2. Frontend

In a separate terminal:

```bash
cd frontend
npm install
npm start                       # http://localhost:4200
```

Open [http://localhost:4200](http://localhost:4200). You will be redirected to the login/register page. After authentication, use the navbar to switch between **Creative**, **Dev**, and **Academic** modes.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DJANGO_SECRET_KEY` | dev key | Django secret key |
| `DJANGO_DEBUG` | `True` | Debug mode |
| `POSTGRES_DB` | — | PostgreSQL database name (optional) |
| `POSTGRES_USER` | — | PostgreSQL user |
| `POSTGRES_PASSWORD` | — | PostgreSQL password |
| `POSTGRES_HOST` | `localhost` | PostgreSQL host |
| `POSTGRES_PORT` | `5432` | PostgreSQL port |

## API Reference

Base URL: `http://localhost:8000/api/`

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/auth/register/` | POST | No | Create account, returns JWT |
| `/auth/login/` | POST | No | Obtain JWT access + refresh tokens |
| `/auth/logout/` | POST | Yes | Blacklist refresh token |
| `/auth/token/refresh/` | POST | No | Refresh access token |
| `/profile/` | GET/PUT | Yes | User language/theme preferences |
| `/presets/` | GET/POST | Yes | List or save formatting presets |
| `/presets/<id>/` | DELETE | Yes | Delete a preset |
| `/history/` | GET/POST | Yes | Formatting history |
| `/format/` | POST | **Yes** | Format text (requires `text`, optional `mode`, `options`) |
| `/export/` | POST | **Yes** | Download formatted text as txt/pdf/docx |

### Format request example

```json
POST /api/format/
Authorization: Bearer <access_token>

{
  "text": "hello -- world",
  "mode": "creative",
  "options": { "case": "title" }
}
```

Modes: `creative`, `dev`, `academic`.

## Features

### Authentication Gate

- Unauthenticated users can only access `/auth` (login/register).
- All formatting, export, presets, and history require a valid JWT.
- Ads are hidden on the auth page.

### Button-Triggered Formatting

- Type text in the input area, then press **Format text**.
- Formatted output appears only after the button is pressed — no live preview.

### Ad Columns

- Left and right sidebar ad columns appear on authenticated pages (wide screens).
- Scrolling loads more sponsored placeholder ads with images (picsum.photos).

### Local Session History

- Last 20 formatted entries per session are stored in `localStorage` under `formatlab_session_history`.

---

## 1. Creative Mode (For Writers & Content Creators)

*Focuses on narrative flow, readability, punctuation, and creative styling.*

**Implemented:**
- Smart quotes conversion (`"` → `"`, `'` → `'`)
- Dash standardization (`--` → em-dash, single `-` → en-dash)
- Whitespace & paragraph cleaner
- Case transforms: title case, sentence case, alternating (meme) case
- Word/character counters and read-time estimate in the UI

**Planned:**
- Font family / Unicode styling engine
- Dialogue line formatting
- Full typography presets

---

## 2. Dev Mode (For Programmers & Software Engineers)

*Focuses on code syntax preservation, variable naming conventions, data serialization, and escaping.*

**Implemented:**
- Code case transformers: `camelCase`, `snake_case`, `PascalCase`, `SCREAMING_SNAKE_CASE`, `kebab-case`
- Straight quotes enforcer (curly → straight)
- JSON and HTML character escaping
- Minify and prettify layout options

**Planned:**
- Monospace font injector in output
- Full code-aware prettify

---

## 3. Academic Mode (For Students, Researchers & Scientists)

*Focuses on structural uniformity, clean data ingestion from academic papers, and reference management.*

**Implemented:**
- PDF ingestion repair (merge broken lines from copy-paste)
- Deduplicate lines
- Alphabetical and length sorting (A-Z, Z-A, by length)
- Bullet/numbered list prefixes
- Prefix/suffix wrapping
- Double-spacing simulation

**Planned:**
- Strict page/word budget alerts
- Times New Roman submission styling

---

## Global Utility Features (All Modes)

| Feature | Status |
|---------|--------|
| JWT authentication (register/login/logout) | Done |
| Mandatory auth gate | Done |
| Formatting presets (save/apply/delete) | Done |
| Server-side formatting history | Done |
| Local session history (`localStorage`) | Done |
| Export TXT / PDF / DOCX | Done |
| Multi-language UI (EN / RU / KZ) | Done |
| Theme selector (5 themes) | Done |
| Factory preset rule chains | Planned |
| Clipboard intercept on paste | Planned |

## Testing

```bash
# Backend
cd backend
python manage.py test

# Frontend
cd frontend
npm test
```

## Project Structure

```
FormatLab/
├── frontend/          # Angular SPA
│   └── src/app/
│       ├── components/ad-column/   # Scroll-loading ad sidebars
│       ├── guards/                 # Auth & guest guards
│       ├── layout/shell/           # Navbar + ad layout
│       ├── pages/auth/             # Login/register
│       ├── pages/editor/           # Mode editor
│       └── services/               # Auth, i18n
└── backend/
    └── api/
        ├── formatters.py           # Creative/Dev/Academic engines
        ├── views.py                # REST endpoints
        └── models.py               # UserProfile, Preset, History
```

## License

MIT
