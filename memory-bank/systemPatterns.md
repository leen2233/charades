# System Patterns

## Architecture

Next.js fullstack app (App Router).

```
/                  → Landing page
/decks             → Browse & select public/private decks
/decks/create      → Create a deck (public or private)
/play              → Game setup (choose decks, timer)
/play/game         → Active game screen (gyroscope-controlled)
/play/results      → Statistics after time up
```

## Key Technical Decisions

1. **SQLite3 via better-sqlite3** — synchronous, simple, no extra server needed.
2. **localStorage for private decks** — no backend storage for private data.
3. **DeviceOrientation API** — for gyroscope/accelerometer input during gameplay.
4. **App Router** — Next.js modern routing.

## Data Model

### Public Decks (SQLite)
```
decks:    id, name, display_name (nullable), is_public (always true for server-stored), created_at
words:    id, deck_id, word_text
```

### Private Decks (localStorage)
```
key: "private_decks"
value: JSON array of { id, name, words: string[] }
```

## Component Relationships

- **GameScreen** — reads DeviceOrientation events, manages timer, shuffles word pool, tracks correct/skipped/remaining counts.
- **DeckSelector** — fetches public decks from API, reads private decks from localStorage, allows multi-select.
- **DeckCreator** — form with name input, word-by-word input, paste button (splits by newline).
- **ResultsScreen** — receives game stats as props/searchParams, displays counts.

## Critical Paths

1. **Game loop**: start timer → show word → listen gyro → tilt up (mark correct, next word) / tilt down (mark skip, next word) → timer ends → redirect to results.
2. **Deck creation flow**: enter name → add words (one-by-one or paste) → choose public/private → save (API for public, localStorage for private).
3. **Deck selection flow**: load public decks from API + private from localStorage → user selects → pass selected deck IDs to game setup.
