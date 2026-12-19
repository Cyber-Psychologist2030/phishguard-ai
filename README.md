# PhishGuard AI

A self-contained cybersecurity web application for **email phishing detection**, **safe URL inspection**, **security analytics**, **interactive awareness training**, and **local admin management** — running **100% in the browser with `localStorage` and zero environment variables required**.

---

## Key Features

1. **Landing Page** — Clear product overview, capabilities, inspection workflow, and security safeguards.
2. **Local Registration & Login** — Accounts are stored locally in `localStorage` with salted SHA-256 password hashing (no plaintext passwords saved). `rashidhania500@gmail.com` is automatically assigned and locked as the **Admin** account.
3. **Security Dashboard** — Live 30-day metrics, detection activity chart, quick scan actions, and recent scan history.
4. **Email Phishing Scanner** — Paste emails or upload `.eml`, `.txt`, `.msg`, or `.log` files. Checks SPF/DKIM/DMARC headers, Reply-To mismatches, free-webmail spoofing, lookalike domains, urgency/financial cues, risky attachments, and embedded HTML link mismatches.
5. **URL Security Checker** — Client-side static URL inspection (never opens or fetches submitted URLs) checking lookalike/typosquatting domains, punycode, raw IP addresses, private/local host indicators, `@` credential tricks, URL shorteners, high-risk TLDs, and suspicious query parameters.
6. **Analysis History & Detail Views** — Searchable, filterable history with delete controls and full evidence breakdown.
7. **Security Analytics** — Computed directly from saved `localStorage` scan records with `7d`, `30d`, `90d`, and `all` filters, trend charts, risk distribution, and top finding categories.
8. **Cybersecurity Assistant** — Built-in local guidance helper that explains phishing indicators, headers, and safe response steps based on your scans without sending data anywhere.
9. **Awareness & Learning Center** — 6 practical cybersecurity modules with interactive quizzes.
10. **Learning Rewards** — Points, levels, curriculum completion bar, and unlocked badges persisted locally.
11. **Notifications** — Alerts for high/critical detections and unlocked badges with mark-read controls.
12. **User Profile** — Edit display name and organization stored locally.
13. **Settings** — Dark Navy / Light Mode appearance toggle and JSON backup export.
14. **Admin Dashboard** — Manage local users (promote/demote roles, delete other accounts), view platform scan totals, inspect audit logs, export a JSON backup, or reset local data.

---

## Project Structure

```text
├── .github/workflows/deploy.yml   # Automated GitHub Pages build & deploy workflow
├── src/
│   ├── components/                # Layout shell, brand logo, analysis view, UI primitives
│   ├── context/AuthContext.tsx    # Local auth & theme state
│   ├── lib/
│   │   ├── analyzers.ts           # Deterministic email, URL & assistant engines
│   │   ├── learningModules.ts     # 6 awareness modules & quizzes
│   │   ├── localStore.ts          # localStorage database, auth, analytics & admin layer
│   │   └── utils.ts               # Formatting & base-path asset helpers
│   ├── pages/                     # All 14 application views
│   └── types/api.ts               # Shared TypeScript interfaces
├── vite.config.ts                 # Configurable VITE_BASE_PATH for GitHub Pages
└── .env.example                   # Notes that zero env vars are required
```

---

## Running Locally (Zero Setup)

No database, backend server, or `.env` file is required.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`, create your account (`rashidhania500@gmail.com` automatically receives **Admin** access), and start scanning emails and URLs right away.

---

## Deploying to GitHub Pages

This project uses `HashRouter` and an optional `VITE_BASE_PATH` so every route works smoothly on GitHub Pages with no 404 refresh errors and **no repository secrets or variables required**.

1. Push this repository to GitHub.
2. Open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to the `main` branch. `.github/workflows/deploy.yml` automatically sets `VITE_BASE_PATH=/<repo-name>/`, builds `dist/`, and publishes your live site.

> **Important Note About Local Storage:** All users, checks, quizzes, notifications, rewards, and audit logs live strictly inside the current browser's `localStorage`. You can download a JSON backup anytime from **Settings** or the **Admin Dashboard**.
