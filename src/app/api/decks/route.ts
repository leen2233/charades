import { NextRequest, NextResponse } from "next/server";
import getDb from "@/lib/db";
import { randomUUID } from "crypto";

export async function GET() {
  const db = getDb();
  const decks = db
    .prepare(
      `SELECT d.id, d.name, d.display_name, d.word_count, d.created_at,
              GROUP_CONCAT(w.word_text) as words
       FROM decks d
       LEFT JOIN words w ON w.deck_id = d.id
       GROUP BY d.id
       ORDER BY d.created_at DESC`
    )
    .all() as (DeckRow & { words: string | null })[];

  const mapped = decks.map((d) => ({
    id: d.id,
    name: d.name,
    displayName: d.display_name,
    wordCount: d.word_count,
    createdAt: d.created_at,
    words: d.words ? d.words.split(",") : [],
  }));

  return NextResponse.json(mapped);
}

export async function POST(request: NextRequest) {
  const db = getDb();
  const body = await request.json();

  const { name, displayName, words } = body as {
    name: string;
    displayName?: string;
    words: string[];
  };

  if (!name || !name.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  if (!words || words.length === 0) {
    return NextResponse.json({ error: "At least one word is required" }, { status: 400 });
  }

  const id = randomUUID();

  db.transaction(() => {
    db.prepare("INSERT INTO decks (id, name, display_name, word_count) VALUES (?, ?, ?, ?)").run(
      id,
      name.trim(),
      displayName?.trim() || null,
      words.length
    );
    const insertWord = db.prepare("INSERT INTO words (id, deck_id, word_text) VALUES (?, ?, ?)");
    for (const word of words) {
      if (word.trim()) {
        insertWord.run(randomUUID(), id, word.trim());
      }
    }
  })();

  return NextResponse.json({ id, name, displayName, wordCount: words.length }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const db = getDb();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Deck ID is required" }, { status: 400 });
  }

  db.prepare("DELETE FROM words WHERE deck_id = ?").run(id);
  db.prepare("DELETE FROM decks WHERE id = ?").run(id);

  return NextResponse.json({ success: true });
}

interface DeckRow {
  id: string;
  name: string;
  display_name: string | null;
  word_count: number;
  created_at: string;
}
