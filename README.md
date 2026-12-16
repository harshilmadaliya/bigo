<p align="center">
  <a href="https://www.bigoh.xyz">
    <img
      src="public/bigOh.png"
      alt="BigOh DSA Tracker"
      width="220"
    />
  </a>
</p>
<p>

  <a href="https://github.com/YOUR_USERNAME/bigOh" style="display: inline-flex; align-items: center; gap: 10px; text-decoration: none;">

  <span style="
    display: inline-flex;
    width: 48px;
    height: 48px;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    border-radius: 12px;
    background-color: #6366f1;
    color: #ffffff;
    font-family: monospace;
    font-size: 18px;
    font-weight: 700;
  ">O(</span>

  <span style="display: inline-block;">
    <span style="
      display: block;
      font-size: 18px;
      font-weight: 700;
      letter-spacing: -0.5px;
      color: #24292f;
    ">BigOh</span>

  <span style="
      display: block;
      margin-top: 2px;
      font-size: 9px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 1.4px;
      color: #8b949e;
  ">DSA TRACKER</span>
  </span>

  </a>

</p>
<h1 align="center">BigOh — DSA & Competitive Programming Tracker</h1>

<p align="center">
  <a href="https://www.bigoh.xyz"><img height="20" src="https://img.shields.io/static/v1?label=status&message=live&color=success" alt="status" /></a>
  <img height="20" src="https://img.shields.io/github/stars/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME" alt="stars" />
  <a href="https://x.com/YOUR_X_HANDLE" target="_blank"><img height="20" src="https://img.shields.io/badge/x-@YOUR__X__HANDLE-000000" alt="X" /></a>
  <a href="https://linkedin.com/in/YOUR_LINKEDIN" target="_blank"><img height="20" src="https://img.shields.io/badge/linkedin-Connect-0A66C2?logo=linkedin&logoColor=white" alt="LinkedIn" /></a>
</p>

<div align="center">
  <a href="https://www.bigoh.xyz">Website</a>
  &nbsp;&nbsp;•&nbsp;&nbsp;
  <a href="https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME">GitHub</a>
  &nbsp;&nbsp;•&nbsp;&nbsp;
  <a href="https://x.com/YOUR_X_HANDLE">Twitter</a>
  &nbsp;&nbsp;•&nbsp;&nbsp;
  <a href="https://www.bigoh.xyz/contact">Contact</a>
  &nbsp;&nbsp;•&nbsp;&nbsp;
  <a href="https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME/issues/new">Issues</a>
  <br />
</div>

<br />

<div align="center">
  <img src="public/demo.gif" alt="BigOh Dashboard Showcase" width="100%" />
</div>

## What is BigOh?

BigOh is a unified coding command center built for problem solvers. Connect your **LeetCode** and **Codeforces** accounts to track solved problems, rating trends, daily streaks, contest history, and friend progress from one focused dashboard — without jumping between tabs.

Live at [**bigoh.xyz**](https://www.bigoh.xyz).

```bash
npm install          # install dependencies (or bun install / pnpm install)
npm run dev          # start the development server (http://localhost:3000)
npm run build        # build for production
npm run start        # start the production server
npx tsc --noEmit     # typecheck only
```

## Features

- **Unified coding dashboard** — Bring LeetCode and Codeforces stats into a single overview
- **Deep statistics** — Track solved counts, ratings, difficulty breakdowns, and contest history
- **Rating & growth analytics** — Follow multi-month rating changes, streaks, and coding activity over time
- **Stay in sync** — Keep connected LeetCode and Codeforces profiles refreshed in one place
- **Contest hub** — View upcoming and past contests so you never miss your next round
- **Compete with friends** — Find peers, compare stats, and track each other's coding momentum
- **Clean profile & workspace** — Manage your coding identity, achievements, and practice flow

## Tech Stack

| | |
|---|---|
| **Framework** | Next.js / React *(replace with your exact version)* |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS |
| **Charts & Data Viz** | Recharts / Chart.js *(update to yours)* |
| **Backend / API** | Next.js API Routes / Node.js *(update to yours)* |
| **Database** | PostgreSQL / MongoDB *(update to yours)* |
| **Auth** | NextAuth / Clerk / Custom Auth *(update to yours)* |
| **Platform Sync** | LeetCode GraphQL API + Codeforces REST API |
| **Deployment** | Vercel *(update to yours)* |

## Install

> **Prerequisites:** Node.js 20+ (or [Bun](https://bun.sh)) and a running database instance.

```sh
git clone [https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME.git](https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME.git)
cd YOUR_REPO_NAME
npm install
```

### Configure

Create a `.env.local` file in the project root:

```env
DATABASE_URL=             # Connection string for your database
NEXT_PUBLIC_APP_URL=      # App origin (default: http://localhost:3000)
AUTH_SECRET=              # Session / JWT signing secret
```

> Update the list above with any OAuth provider keys (Google, GitHub) or backend API URLs your project requires.

### Run

```sh
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build for production

```sh
npm run build
npm run start
```

## How Platform Sync Works

BigOh aggregates external competitive programming profiles into one normalized data model:

- **LeetCode Sync** — Fetches user profile stats, solved problem counts, difficulty splits, and recent submission activity.
- **Codeforces Sync** — Pulls handle info, rating history, contest participation, and submission data from the Codeforces API.
- **Contest Feed** — Aggregates upcoming and past contest schedules so users can plan rounds directly from the **Contest** view.
- **Friends & Profiles** — Normalizes linked accounts to power side-by-side stat comparisons and shareable coding profiles.

## Project Structure

```text
bigoh/
├── public/
│   ├── logo.png              # Brand logo
│   └── demo.gif              # README showcase walkthrough
├── src/
│   ├── app/
│   │   ├── api/              # API routes (LeetCode/Codeforces sync, auth, contests)
│   │   ├── profile/          # User coding profile & achievements
│   │   ├── contest/          # Upcoming & past contest tracker
│   │   ├── workspace/        # Practice workspace
│   │   ├── friends/          # Friend search & stat comparisons
│   │   ├── login/            # Authentication page
│   │   ├── contact/          # Contact & FAQ pages
│   │   ├── layout.tsx
│   │   └── page.tsx          # Landing & overview
│   ├── components/           # Dashboard cards, charts, navbar, shared UI
│   ├── hooks/                # Custom hooks for stats, auth, and syncing
│   ├── lib/                  # Platform API clients (LeetCode, Codeforces), DB client
│   └── types/                # Shared TypeScript interfaces
├── .env.example
├── package.json
├── LICENSE
└── README.md
```

## Contributing

Contributions, bug reports, and feature ideas are welcome — feel free to open an issue or submit a pull request.

Where things live:
- **Pages & routes** — `src/app/` (landing, `profile`, `contest`, `workspace`, `friends`)
- **Platform integrations** — `src/lib/` (LeetCode & Codeforces fetchers and normalizers)
- **UI & charts** — `src/components/` (overview stats, rating charts, streak cards)
- **Shared types** — `src/types/`

Verify your changes before opening a PR:
```sh
npm run build
npx tsc --noEmit
```

## License

MIT License — see [LICENSE](./LICENSE) for details.
