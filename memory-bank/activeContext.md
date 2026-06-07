# Active Context

## Current Work Focus

Initializing the project. Memory bank just created. No code written yet.

## Recent Changes

- Created project brief, product context, and all memory bank files.
- Gathered all requirements from the user.

## Next Steps

1. Initialize Next.js project.
2. Set up SQLite3 database with deck/word schema.
3. Build out pages and components:
   - Landing page
   - Deck selection page (browse public + private decks)
   - Deck creation page (with paste functionality)
   - Game screen (gyroscope-controlled)
   - Statistics/results screen
4. Implement gyroscope integration.
5. Implement localStorage for private decks.
6. Implement public deck CRUD API routes.
7. Style everything with the minimal & colorful design.

## Active Decisions

- Next.js fullstack (chosen by user).
- SQLite3 for database.
- No auth whatsoever.
- Public decks: anyone can create, optional display name.
- Gyro: up = correct, down = skip.
- Timer: presets (30/60/90/120s) + custom input.
- Stats: correct count, skipped count, remaining count only.
- Design: minimal & colorful, no gradients.

## Patterns & Preferences

- Keep it simple. No over-engineering.
- Mobile-first design.
- User wants to be asked before decisions are made — don't assume.
