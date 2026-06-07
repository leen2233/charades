# Tech Context

## Technologies

- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Database**: SQLite3 via `better-sqlite3`
- **Styling**: CSS Modules or Tailwind CSS (TBD)
- **Gyroscope**: Browser DeviceOrientation API
- **Storage (private decks)**: localStorage
- **Package Manager**: npm (or pnpm, TBD)

## Development Setup

- Node.js required.
- `npm install` to install dependencies.
- `npm run dev` to start development server.
- SQLite3 database file stored at project root or in a `data/` directory.

## Technical Constraints

- DeviceOrientation API requires HTTPS in production (or localhost in dev).
- iOS 13+ requires explicit user permission to access DeviceOrientation events.
- No user authentication or session management.
- Mobile-first — desktop layout is secondary.

## Dependencies (Planned)

- `better-sqlite3` — SQLite3 driver for Node.js
- Next.js built-ins — no extra routing/state libraries needed
