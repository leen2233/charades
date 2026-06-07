import Database from "better-sqlite3";
import path from "path";
import { randomUUID } from "crypto";

const DB_PATH = path.join(process.cwd(), "data", "charades.db");

let db: Database.Database;
let seeded = false;

function seed(db: Database.Database) {
  if (seeded) return;

  const count = (db.prepare("SELECT COUNT(*) as c FROM decks").get() as { c: number }).c;
  if (count > 0) {
    seeded = true;
    return;
  }

  const sampleDecks = [
    { name: "Animals", words: ["Penguin", "Kangaroo", "Octopus", "Giraffe", "Dolphin", "Chameleon", "Platypus", "Flamingo", "Hedgehog", "Pangolin", "Sloth", "Narwhal", "Cheetah", "Koala", "Peacock"] },
    { name: "Movies", words: ["Titanic", "Jaws", "Frozen", "Inception", "Avatar", "Jurassic Park", "Star Wars", "The Lion King", "Shrek", "Finding Nemo", "Batman", "Spider-Man", "Toy Story", "Aladdin", "Home Alone"] },
    { name: "Professions", words: ["Firefighter", "Astronaut", "Chef", "Doctor", "Pilot", "Librarian", "Surgeon", "Detective", "Magician", "Plumber", "DJ", "Architect", "Vet", "Clown", "Photographer"] },
    { name: "Actions", words: ["Swimming", "Dancing", "Sleeping", "Cooking", "Fishing", "Skiing", "Juggling", "Painting", "Sneezing", "Skydiving", "Bowling", "Hula Hooping", "Rock Climbing", "Surfing", "Karate"] },
  ];

  const insertDeck = db.prepare("INSERT INTO decks (id, name, display_name, word_count) VALUES (?, ?, ?, ?)");
  const insertWord = db.prepare("INSERT INTO words (id, deck_id, word_text) VALUES (?, ?, ?)");

  const insertMany = db.transaction((decks: typeof sampleDecks) => {
    for (const deck of decks) {
      const deckId = randomUUID();
      insertDeck.run(deckId, deck.name, "Charades", deck.words.length);
      for (const word of deck.words) {
        insertWord.run(randomUUID(), deckId, word);
      }
    }
  });

  insertMany(sampleDecks);
  seeded = true;
}

function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.exec(`
      CREATE TABLE IF NOT EXISTS decks (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        display_name TEXT,
        word_count INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS words (
        id TEXT PRIMARY KEY,
        deck_id TEXT NOT NULL,
        word_text TEXT NOT NULL,
        FOREIGN KEY (deck_id) REFERENCES decks(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_words_deck_id ON words(deck_id);
    `);
    seed(db);
  }
  return db;
}

export default getDb;
