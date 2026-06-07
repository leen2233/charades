"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Deck } from "@/lib/types";

function getPrivateDecks(): Deck[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem("private_decks");
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export default function DecksClient() {
  const [publicDecks, setPublicDecks] = useState<Deck[]>([]);
  const [privateDecks, setPrivateDecks] = useState<Deck[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/decks")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data: Deck[]) => {
        setPublicDecks(data);
        setPrivateDecks(getPrivateDecks());
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="w-5 h-5 rounded-full border-2 border-text-dim border-t-text anim-tick" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
        <p className="text-text-dim text-base mb-6">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-2xl bg-primary px-8 py-4 text-base font-bold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const selectedCount = selected.size;

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-6 pt-6 pb-4">
        <Link href="/" className="text-text-dim text-base font-medium transition-opacity active:opacity-50">
          &larr;
        </Link>
        <h1 className="text-lg font-bold tracking-tight text-text">Pick Decks</h1>
        <div className="w-6" />
      </header>

      <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-2">
        {publicDecks.map((deck) => (
          <DeckCard
            key={deck.id}
            deck={deck}
            selected={selected.has(deck.id)}
            onToggle={() => toggle(deck.id)}
          />
        ))}

        {privateDecks.map((deck) => (
          <DeckCard
            key={deck.id}
            deck={deck}
            selected={selected.has(deck.id)}
            onToggle={() => toggle(deck.id)}
            isPrivate
          />
        ))}

        {publicDecks.length === 0 && privateDecks.length === 0 && (
          <div className="flex flex-col items-center justify-center pt-20">
            <p className="text-lg text-text-dim">No decks yet</p>
            <p className="text-sm text-text-dim/50 mt-2">Create one below</p>
          </div>
        )}
      </div>

      <div className="px-6 pb-6 flex items-center gap-3">
        <Link
          href="/decks/create"
          className="flex-shrink-0 rounded-2xl border border-border px-6 py-4 text-base font-semibold text-text-dim active:scale-95 transition-transform"
        >
          + New
        </Link>
        <Link
          href={selectedCount > 0 ? `/play?decks=${encodeURIComponent([...selected].join(","))}` : "#"}
          className={`flex-1 rounded-2xl py-4 text-center text-lg font-bold transition-all active:scale-[0.97] ${
            selectedCount > 0
              ? "bg-primary text-white"
              : "bg-surface text-text-dim/30 cursor-default"
          }`}
          onClick={(e) => selectedCount === 0 && e.preventDefault()}
        >
          {selectedCount === 0
            ? "Select decks"
            : `Play`}
        </Link>
      </div>
    </div>
  );
}

function DeckCard({
  deck,
  selected,
  onToggle,
  isPrivate,
}: {
  deck: Deck;
  selected: boolean;
  onToggle: () => void;
  isPrivate?: boolean;
}) {
  return (
    <button
      onClick={onToggle}
      className={`w-full flex items-center gap-4 rounded-2xl px-5 py-5 text-left transition-all active:scale-[0.98] ${
        selected
          ? "bg-primary-glow border-2 border-primary"
          : "bg-surface border-2 border-transparent"
      }`}
    >
      <div
        className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-all ${
          selected ? "bg-primary" : "bg-surface-2"
        }`}
      >
        {selected && (
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <span className="block text-lg font-semibold truncate">{deck.name}</span>
        <span className="text-sm text-text-dim">{deck.wordCount} words</span>
      </div>
      {isPrivate && (
        <span className="text-xs font-semibold uppercase tracking-widest text-text-dim/40 px-2 py-1 rounded-md bg-surface-2">
          local
        </span>
      )}
    </button>
  );
}
