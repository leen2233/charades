"use client";

import Link from "next/link";
import { Suspense, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";

function ResultsInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const correct = parseInt(searchParams.get("correct") || "0");
  const skipped = parseInt(searchParams.get("skipped") || "0");
  const remaining = parseInt(searchParams.get("remaining") || "0");
  const total = correct + skipped + remaining;

  const message = useMemo(() => {
    if (correct === 0) return "Try again";
    if (correct >= total * 0.8) return "Incredible";
    if (correct >= total * 0.5) return "Nice work";
    return "Not bad";
  }, [correct, total]);

  return (
    <div className="flex flex-1 flex-col items-center px-8 text-center">
      <div className="flex-1 flex flex-col items-center justify-center">
        <h1
          className="text-5xl font-black text-text mb-2 anim-slide-up"
          style={{ letterSpacing: "-0.02em" }}
        >
          {message}
        </h1>
        <p className="text-lg text-text-dim mb-10 anim-slide-up" style={{ animationDelay: "0.1s" }}>
          {total > 0 ? `${correct} of ${total}` : ""}
        </p>

        <div
          className="w-full max-w-[300px] space-y-4 anim-slide-up"
          style={{ animationDelay: "0.2s" }}
        >
          <div className="flex items-center justify-between rounded-2xl bg-success/10 px-6 py-5">
            <span className="text-lg font-bold text-success">Correct</span>
            <span className="text-4xl font-black text-success tabular-nums">{correct}</span>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-skip/10 px-6 py-5">
            <span className="text-lg font-bold text-skip">Skipped</span>
            <span className="text-4xl font-black text-skip tabular-nums">{skipped}</span>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-remaining/10 px-6 py-5">
            <span className="text-lg font-bold text-remaining">Remaining</span>
            <span className="text-4xl font-black text-remaining tabular-nums">{remaining}</span>
          </div>
        </div>
      </div>

      <div
        className="w-full max-w-[300px] space-y-3 pb-6 anim-slide-up"
        style={{ animationDelay: "0.35s" }}
      >
        <button
          onClick={() => router.back()}
          className="w-full rounded-2xl bg-primary py-5 text-lg font-bold text-white active:scale-[0.97] transition-transform"
        >
          Play Again
        </button>
        <Link
          href="/"
          className="block w-full rounded-2xl bg-surface py-5 text-center text-lg font-semibold text-text-dim active:scale-[0.97] transition-transform"
        >
          Home
        </Link>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={null}>
      <ResultsInner />
    </Suspense>
  );
}
