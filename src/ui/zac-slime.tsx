// Zac himself, drawn in code: a glossy green slime with goo drips, one open eye (it blinks), one wink, a toothy
// grin with its tongue out, rosy cheeks and a little gem on top. There is no picture of Zac anywhere in the
// extension: these shapes are the only Zac there is. The manifest icons are rasterized from the same artwork
// (brand/zac-slime.svg), and here the mark is live, so it can squish, bob and blink with the rest of the UI.
export function ZacSlime({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="zac-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6fe58c" />
          <stop offset="55%" stopColor="#25b34d" />
          <stop offset="100%" stopColor="#12943a" />
        </linearGradient>
      </defs>
      {/* The body: a dome of goo with three drips along the bottom. */}
      <path
        d="M18 74 C10 50 24 22 46 15 C57 11 63 11 74 15 C96 22 110 50 102 74 C100 79 95 80 93 76 C92 84 91 93 87 93 C83 93 82 85 81 79 C79 81 74 81 71 80 C69 90 68 101 62 101 C56 101 54 90 52 80 C48 82 43 81 41 79 C40 86 39 92 35 92 C31 92 30 84 29 77 C26 80 20 79 18 74 Z"
        fill="url(#zac-body)"
      />
      {/* Bubbles caught in the goo. */}
      <circle cx="34" cy="42" r="4" fill="#baffd0" opacity="0.5" />
      <circle cx="89" cy="50" r="3" fill="#baffd0" opacity="0.5" />
      <circle cx="52" cy="28" r="2.5" fill="#baffd0" opacity="0.45" />
      {/* The gloss on top. */}
      <ellipse cx="42" cy="29" rx="16" ry="8" fill="#ffffff" opacity="0.5" transform="rotate(-24 42 29)" />
      <ellipse cx="29" cy="44" rx="6" ry="3.5" fill="#ffffff" opacity="0.45" transform="rotate(-30 29 44)" />
      {/* Rosy cheeks. */}
      <ellipse cx="29" cy="69" rx="7" ry="4.5" fill="#ff8fab" opacity="0.55" />
      <ellipse cx="91" cy="69" rx="7" ry="4.5" fill="#ff8fab" opacity="0.55" />
      {/* The open eye, which blinks. */}
      <g className="nb-blink">
        <ellipse cx="44" cy="55" rx="8.5" ry="10" fill="#ffffff" />
        <circle cx="45.5" cy="57" r="5" fill="#123524" />
        <circle cx="43.5" cy="53" r="2" fill="#ffffff" />
        <circle cx="47.5" cy="60" r="1.1" fill="#ffffff" />
      </g>
      {/* The wink. */}
      <path d="M76 53 C81 48 88 48 93 53" fill="none" stroke="#123524" strokeWidth="3.4" strokeLinecap="round" />
      {/* The grin: dark mouth, white teeth, tongue out. */}
      <path d="M38 67 C48 81 72 81 82 67 C74 75 46 75 38 67 Z" fill="#5b2333" />
      <polygon points="44,69.5 50,69.5 47,74.5" fill="#ffffff" />
      <polygon points="54,71 60,71 57,76" fill="#ffffff" />
      <polygon points="64,71 70,69.5 67,74.5" fill="#ffffff" />
      <path d="M53 76 C56 85 69 85 72 76 C66 78.5 59 78.5 53 76 Z" fill="#ff7d9c" />
      {/* The little gem, planted on top. */}
      <polygon points="60,2 67,9 63,16 57,16 53,9" fill="#7bf1a8" stroke="#0e7a33" strokeWidth="1.6" />
      <path d="M53 9 H67 M60 2 L57 16 M60 2 L63 16" stroke="#0e7a33" strokeWidth="1" opacity="0.5" fill="none" />
    </svg>
  );
}
