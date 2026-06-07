# Project Brief

## Charades Game (Heads Up Style)

A party-style charades game inspired by Heads Up, playable in the browser on mobile.

### Core Requirements

1. **Deck System**
   - **Public decks**: stored in backend (SQLite3 database). Any user can create them.
   - **Private decks**: stored in browser's localStorage.
   - Each deck has: name + list of words.
   - When creating a public deck, creator can optionally enter a display name (no user accounts).

2. **Game Flow**
   - User selects one or multiple decks to play from.
   - User selects time duration (preset buttons: 30s, 60s, 90s, 120s + custom input).
   - Words are selected randomly from the combined pool of chosen decks.
   - Phone gyroscope controls:
     - **Tilt up (towards player)** = correct
     - **Tilt down (away from player)** = skip
   - When time is up, show statistics screen: correct count, skipped count, remaining (unseen) count.

3. **Deck Creation**
   - User enters a deck name.
   - Words can be added one-by-one or via paste button.
   - Paste function: each new line = new word.

4. **Landing Page**
   - Entry point of the app.

### Design

- Fun, minimal & colorful aesthetic (like Heads Up / party game apps).
- **No gradients**. Flat, bold colors, clean typography.
- Playful but not cluttered.

### Constraints

- No user accounts. No login. No auth.
- Tech stack: Next.js (fullstack), SQLite3 database.
- Must work well on mobile (primary use case).
