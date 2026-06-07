import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
      <div className="mb-6 w-20 h-20 rounded-2xl bg-primary flex items-center justify-center anim-pop" style={{ animationDelay: "0.1s" }}>
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3c-1.5 0-2.1.6-3 1.5C7.5 5.9 5 9 5 12c0 2 .5 3 1.5 4s2.5 2 5.5 2 4-1 5.5-2S19 14 19 12c0-3-2.5-6.1-4-7.5C14.1 3.6 13.5 3 12 3z" />
        </svg>
      </div>

      <h1
        className="text-6xl font-black tracking-tight text-text mb-4 anim-slide-up"
        style={{ animationDelay: "0.2s", letterSpacing: "-0.03em" }}
      >
        CHARADES
      </h1>

      <p
        className="text-base text-text-dim mb-14 max-w-[280px] leading-relaxed anim-slide-up"
        style={{ animationDelay: "0.35s" }}
      >
        Hold your phone up. Tap the buttons. Volume keys work too.
      </p>

      <Link
        href="/decks"
        className="anim-slide-up rounded-2xl bg-primary px-14 py-5 text-lg font-bold text-white active:scale-95 transition-transform"
        style={{ animationDelay: "0.5s" }}
      >
        PLAY
      </Link>
    </div>
  );
}
