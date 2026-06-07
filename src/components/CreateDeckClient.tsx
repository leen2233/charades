"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { randomUUID } from "crypto";

type DeckType = "public" | "private";

export default function CreateDeckClient() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [words, setWords] = useState<string[]>([]);
  const [inputWord, setInputWord] = useState("");
  const [deckType, setDeckType] = useState<DeckType>("private");
  const [saving, setSaving] = useState(false);

  function addWord() {
    const trimmed = inputWord.trim();
    if (trimmed && !words.includes(trimmed)) {
      setWords([...words, trimmed]);
    }
    setInputWord("");
  }

  function removeWord(index: number) {
    setWords(words.filter((_, i) => i !== index));
  }

  const [bulkInput, setBulkInput] = useState("");

  function addBulkWords() {
    const lines = bulkInput
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    if (lines.length > 0) {
      const unique = [...new Set([...words, ...lines])];
      setWords(unique);
      setBulkInput("");
    }
  }

  async function save() {
    if (!name.trim() || words.length === 0) return;
    setSaving(true);

    if (deckType === "private") {
      const newDeck = {
        id: randomUUID(),
        name: name.trim(),
        wordCount: words.length,
        words,
      };
      const existing = localStorage.getItem("private_decks");
      const decks = existing ? JSON.parse(existing) : [];
      decks.push(newDeck);
      localStorage.setItem("private_decks", JSON.stringify(decks));
    } else {
      await fetch("/api/decks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          displayName: displayName.trim() || undefined,
          words,
        }),
      });
    }

    router.push("/decks");
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-6 pt-6 pb-4">
        <Link href="/decks" className="text-text-dim text-base font-medium transition-opacity active:opacity-50">
          &larr;
        </Link>
        <h1 className="text-lg font-bold tracking-tight text-text">New Deck</h1>
        <div className="w-6" />
      </header>

      <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-6">
        <div>
          <label className="block text-sm font-semibold text-text-dim mb-2">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Animals"
            className="w-full rounded-2xl bg-surface border-2 border-border px-5 py-4 text-lg font-medium placeholder:text-text-dim/30 focus:border-primary focus:outline-none transition-colors"
            maxLength={50}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-text-dim mb-2">Visibility</label>
          <div className="flex gap-3">
            <button
              onClick={() => setDeckType("private")}
              className={`flex-1 rounded-2xl py-4 text-base font-semibold transition-all active:scale-95 ${
                deckType === "private"
                  ? "bg-text text-bg"
                  : "bg-surface text-text-dim"
              }`}
            >
              Private
            </button>
            <button
              onClick={() => setDeckType("public")}
              className={`flex-1 rounded-2xl py-4 text-base font-semibold transition-all active:scale-95 ${
                deckType === "public"
                  ? "bg-text text-bg"
                  : "bg-surface text-text-dim"
              }`}
            >
              Public
            </button>
          </div>
        </div>

        {deckType === "public" && (
          <div>
            <label className="block text-sm font-semibold text-text-dim mb-2">Your name <span className="font-normal text-text-dim/50">(optional)</span></label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Anonymous"
              className="w-full rounded-2xl bg-surface border-2 border-border px-5 py-4 text-lg font-medium placeholder:text-text-dim/30 focus:border-primary focus:outline-none transition-colors"
              maxLength={30}
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-text-dim mb-2">
            Words <span className="text-text-dim/50 font-normal">({words.length})</span>
          </label>

          <div className="flex gap-3 mb-4">
            <input
              type="text"
              value={inputWord}
              onChange={(e) => setInputWord(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addWord();
                }
              }}
              placeholder="Type a word"
              className="flex-1 rounded-2xl bg-surface border-2 border-border px-5 py-4 text-lg font-medium placeholder:text-text-dim/30 focus:border-primary focus:outline-none transition-colors"
            />
            <button
              onClick={addWord}
              className="rounded-2xl bg-primary px-6 py-4 text-base font-bold text-white active:scale-95 transition-transform"
            >
              +
            </button>
          </div>

          <textarea
            value={bulkInput}
            onChange={(e) => setBulkInput(e.target.value)}
            placeholder="Or paste a list here — one word per line"
            rows={4}
            className="w-full rounded-2xl bg-surface border-2 border-dashed border-border px-5 py-4 text-base font-medium text-text placeholder:text-text-dim/30 focus:border-primary focus:outline-none transition-colors resize-none"
          />
          {bulkInput.trim() && (
            <button
              onClick={addBulkWords}
              className="w-full mt-3 rounded-2xl bg-primary-glow border-2 border-primary py-4 text-base font-bold text-primary active:scale-[0.97] transition-transform"
            >
              Add {bulkInput.split("\n").filter((l) => l.trim()).length} words
            </button>
          )}

          {words.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {words.map((word, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-2 rounded-xl bg-surface-2 border border-border px-4 py-2.5 text-base font-medium anim-pop"
                >
                  {word}
                  <button
                    onClick={() => removeWord(i)}
                    className="text-text-dim/30 hover:text-text-dim text-lg leading-none transition-colors"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-border px-6 py-5 bg-bg flex-shrink-0">
        <button
          onClick={save}
          className={`w-full rounded-2xl py-5 text-lg font-bold transition-all ${
            name.trim() && words.length > 0
              ? "bg-primary text-white active:scale-[0.97]"
              : "bg-surface text-text-dim/20 pointer-events-none"
          }`}
        >
          Save Deck
        </button>
      </div>
    </div>
  );
}
