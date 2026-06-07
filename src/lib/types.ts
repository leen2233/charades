export interface Deck {
  id: string;
  name: string;
  displayName?: string | null;
  wordCount: number;
  words: string[];
}

export interface GameSettings {
  deckIds: string[];
  duration: number;
}

export interface GameResult {
  correct: number;
  skipped: number;
  remaining: number;
}
