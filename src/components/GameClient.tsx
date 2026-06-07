"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Deck } from "@/lib/types";

function shuffle<T>(array: T[]): T[] {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Direction = "correct" | "skip" | null;
type Flash = { direction: Direction; word: string };

function enterFullscreen() {
  try {
    document.documentElement.requestFullscreen();
  } catch {}
}

function exitFullscreen() {
  try {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    }
  } catch {}
}

function lockLandscape() {
  try {
    (screen.orientation as unknown as { lock: (o: string) => Promise<void> }).lock("landscape");
  } catch {}
}

function unlockOrientation() {
  try {
    (screen.orientation as unknown as { unlock: () => void }).unlock();
  } catch {}
}

function GameInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [words, setWords] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [skipped, setSkipped] = useState(0);
  const [direction, setDirection] = useState<Direction>(null);
  const [flash, setFlash] = useState<Flash | null>(null);
  const [countdown, setCountdown] = useState(3);
  const [gameStarted, setGameStarted] = useState(false);

  const flashTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  function trigger(dir: Direction) {
    if (!dir || flash) return;
    setDirection(dir);
  }

  useEffect(() => {
    const deckIdsParam = searchParams.get("decks");
    const duration = parseInt(searchParams.get("duration") || "60");

    if (!deckIdsParam) {
      router.push("/decks");
      return;
    }

    const loadWords = async () => {
      const allWords: string[] = [];

      const resp = await fetch("/api/decks");
      const publicDecks: Deck[] = await resp.json();

      const raw = localStorage.getItem("private_decks");
      const privateDecks: Deck[] = raw ? JSON.parse(raw) : [];

      const allDecks = [...publicDecks, ...privateDecks];
      const ids = deckIdsParam.split(",");

      for (const deck of allDecks) {
        if (ids.includes(deck.id)) {
          allWords.push(...deck.words);
        }
      }

      if (allWords.length === 0) {
        router.push("/decks");
        return;
      }

      setWords(shuffle(allWords));
      setTimeLeft(duration);
    };

    loadWords();
  }, [searchParams, router]);

  useEffect(() => {
    if (words.length === 0) return;

    if (countdown > 0) {
      const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
      return () => clearTimeout(t);
    } else {
      setGameStarted(true);
      enterFullscreen();
      lockLandscape();
    }

    return () => {
      exitFullscreen();
      unlockOrientation();
    };
  }, [words, countdown]);

  useEffect(() => {
    if (!gameStarted || timeLeft <= 0 || words.length === 0) return;
    const t = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(t);
  }, [gameStarted, timeLeft, words.length]);

  useEffect(() => {
    if (gameStarted && timeLeft === 0) {
      const remaining = words.length - currentIndex;
      exitFullscreen();
      unlockOrientation();
      router.push(
        `/play/results?correct=${correct}&skipped=${skipped}&remaining=${remaining}`
      );
    }
  }, [gameStarted, timeLeft, correct, skipped, words.length, currentIndex, router]);

  useEffect(() => {
    if (!gameStarted) return;

    function onKey(e: KeyboardEvent) {
      if (
        e.key === "ArrowUp" ||
        e.key === "VolumeUp" ||
        e.key === "+" ||
        e.code === "VolumeUp"
      ) {
        e.preventDefault();
        trigger("correct");
      } else if (
        e.key === "ArrowDown" ||
        e.key === "VolumeDown" ||
        e.key === "-" ||
        e.code === "VolumeDown"
      ) {
        e.preventDefault();
        trigger("skip");
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gameStarted]);

  useEffect(() => {
    if (!direction) return;

    if (flashTimeout.current) clearTimeout(flashTimeout.current);

    setFlash({ direction, word: words[currentIndex] });
    setDirection(null);

    if (direction === "correct") {
      setCorrect((c) => c + 1);
    } else {
      setSkipped((s) => s + 1);
    }

    flashTimeout.current = setTimeout(() => {
      setFlash(null);
      setCurrentIndex((i) => i + 1);
    }, 600);
  }, [direction, words, currentIndex]);

  // Countdown
  if (words.length === 0 || !gameStarted) {
    return (
      <div className="fixed inset-0 bg-bg flex items-center justify-center">
        {countdown > 0 ? (
          <span
            key={countdown}
            className="text-[140px] font-black text-text anim-countdown tabular-nums"
            style={{ lineHeight: 1 }}
          >
            {countdown}
          </span>
        ) : (
          <div className="w-6 h-6 rounded-full border-3 border-text-dim border-t-text anim-tick" />
        )}
      </div>
    );
  }

  const currentWord = words[currentIndex] || "";
  const isFinished = currentIndex >= words.length;
  const urgent = timeLeft <= 5;

  return (
    <div className="fixed inset-0 bg-bg flex flex-col select-none">
      {/* Timer bar */}
      <div className="flex items-center justify-between px-8 py-3">
        <span
          className={`text-2xl font-black tabular-nums ${
            urgent ? "text-primary anim-tick" : "text-text-dim"
          }`}
        >
          {timeLeft}
        </span>
        <div className="flex items-center gap-4">
          <span className="text-sm font-bold text-success tabular-nums">{correct}</span>
          <span className="text-text-dim">/</span>
          <span className="text-sm font-bold text-skip tabular-nums">{skipped}</span>
        </div>
      </div>

      {/* Word */}
      <div className="flex-1 flex items-center justify-center px-12">
        {flash ? (
          <div className="anim-pop text-center">
            <div
              className={`text-8xl font-black mb-2 ${
                flash.direction === "correct" ? "text-success" : "text-skip"
              }`}
              style={{ lineHeight: 1 }}
            >
              {flash.direction === "correct" ? "+" : "-"}
            </div>
            <div className="text-3xl font-bold text-text-dim">{flash.word}</div>
          </div>
        ) : isFinished ? (
          <div className="text-3xl font-bold text-text-dim">All done</div>
        ) : (
          <div
            key={currentWord}
            className="text-7xl font-black text-text text-center anim-word"
            style={{ lineHeight: 1.1, letterSpacing: "-0.02em" }}
          >
            {currentWord}
          </div>
        )}
      </div>

      {/* Tap zones */}
      <div className="flex items-stretch">
        <button
          onClick={() => trigger("correct")}
          className="flex-1 flex items-center justify-center py-8 active:bg-success/10 transition-colors"
        >
          <div className="text-center">
            <div className="text-3xl font-black text-success mb-1">+</div>
            <div className="text-xs font-bold uppercase tracking-widest text-success/60">Correct</div>
          </div>
        </button>
        <div className="w-px bg-border" />
        <button
          onClick={() => trigger("skip")}
          className="flex-1 flex items-center justify-center py-8 active:bg-skip/10 transition-colors"
        >
          <div className="text-center">
            <div className="text-3xl font-black text-skip mb-1">-</div>
            <div className="text-xs font-bold uppercase tracking-widest text-skip/60">Skip</div>
          </div>
        </button>
      </div>
    </div>
  );
}

export default function GamePage() {
  return (
    <Suspense fallback={null}>
      <GameInner />
    </Suspense>
  );
}
