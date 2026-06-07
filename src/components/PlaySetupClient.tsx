"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Deck } from "@/lib/types";

const PRESETS = [30, 60, 90, 120];

function PlaySetupInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const deckIdsParam = searchParams.get("decks");

  const [publicDecks, setPublicDecks] = useState<Deck[]>([]);
  const [privateDecks, setPrivateDecks] = useState<Deck[]>([]);
  const [selectedDecks, setSelectedDecks] = useState<Set<string>>(new Set());
  const [duration, setDuration] = useState(60);
  const [customDuration, setCustomDuration] = useState("");
  const [useCustom, setUseCustom] = useState(false);

  useEffect(() => {
    const allDecks: Deck[] = [];

    fetch("/api/decks")
      .then((r) => r.json())
      .then((data: Deck[]) => {
        const pub = data;
        setPublicDecks(pub);
        allDecks.push(...pub);

        const raw = localStorage.getItem("private_decks");
        const priv: Deck[] = raw ? JSON.parse(raw) : [];
        setPrivateDecks(priv);
        allDecks.push(...priv);

        if (deckIdsParam) {
          const ids = deckIdsParam.split(",");
          const validIds = allDecks
            .filter((d) => ids.includes(d.id))
            .map((d) => d.id);
          setSelectedDecks(new Set(validIds));
        }
      });
  }, [deckIdsParam]);

  const totalWords = useMemo(() => {
    const all = [...publicDecks, ...privateDecks];
    return all.filter((d) => selectedDecks.has(d.id)).reduce((sum, d) => sum + d.wordCount, 0);
  }, [publicDecks, privateDecks, selectedDecks]);

  function startGame() {
    const dur = useCustom ? parseInt(customDuration) : duration;
    if (!dur || dur < 5) return;
    const params = new URLSearchParams({
      decks: [...selectedDecks].join(","),
      duration: dur.toString(),
    });
    router.push(`/play/game?${params.toString()}`);
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-6 pt-6 pb-4">
        <Link href="/decks" className="text-text-dim text-base font-medium transition-opacity active:opacity-50">
          &larr;
        </Link>
        <h1 className="text-lg font-bold tracking-tight text-text">Setup</h1>
        <div className="w-6" />
      </header>

      <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-8">
        <section>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-text-dim">Decks</span>
            <span className="text-sm text-text-dim tabular-nums">{totalWords} words</span>
          </div>
          {[...publicDecks, ...privateDecks]
            .filter((d) => selectedDecks.has(d.id))
            .map((deck) => (
              <div
                key={deck.id}
                className="flex items-center justify-between rounded-2xl bg-surface px-5 py-4 mb-2"
              >
                <span className="text-lg font-semibold">{deck.name}</span>
                <span className="text-sm text-text-dim tabular-nums">{deck.wordCount}</span>
              </div>
            ))}
        </section>

        <section>
          <span className="text-sm font-semibold text-text-dim mb-4 block">
            Timer
          </span>
          <div className="grid grid-cols-4 gap-2 mb-3">
            {PRESETS.map((t) => (
              <button
                key={t}
                onClick={() => {
                  setDuration(t);
                  setUseCustom(false);
                }}
                className={`rounded-2xl py-4 text-lg font-bold transition-all active:scale-95 ${
                  !useCustom && duration === t
                    ? "bg-text text-bg"
                    : "bg-surface text-text-dim"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          {useCustom && (
            <input
              type="number"
              value={customDuration}
              onChange={(e) => setCustomDuration(e.target.value)}
              placeholder="Seconds"
              min={5}
              className="w-full rounded-2xl bg-surface border-2 border-border px-5 py-4 text-lg font-medium placeholder:text-text-dim/30 focus:border-primary focus:outline-none transition-colors"
              autoFocus
            />
          )}
          {!useCustom && (
            <button
              onClick={() => setUseCustom(true)}
              className="text-sm text-text-dim/40 font-medium transition-opacity active:opacity-70"
            >
              Custom time
            </button>
          )}
        </section>
      </div>

      <div className="px-6 pb-6">
        <button
          onClick={startGame}
          disabled={selectedDecks.size === 0}
          className={`w-full rounded-2xl py-5 text-lg font-bold transition-all active:scale-[0.97] ${
            selectedDecks.size > 0
              ? "bg-success text-bg"
              : "bg-surface text-text-dim/20 cursor-default"
          }`}
        >
          Start Game
        </button>
      </div>
    </div>
  );
}

export default function PlaySetupPage() {
  return (
    <Suspense fallback={null}>
      <PlaySetupInner />
    </Suspense>
  );
}
