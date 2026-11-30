// The Zac mark, drawn in code: a glossy green goo blob with drips, bubbles caught in it and a gloss highlight.
// No face and no character: just the goo. There is no picture file of the mark anywhere in the extension: these
// shapes are the only version. The manifest icons are rasterized from the same artwork (brand/zac-slime.svg),
// and here the mark is live, so it can squish, bob and wobble with the rest of the UI.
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
      <circle cx="72" cy="62" r="3.5" fill="#baffd0" opacity="0.4" />
      {/* The gloss on top. */}
      <ellipse cx="42" cy="29" rx="16" ry="8" fill="#ffffff" opacity="0.5" transform="rotate(-24 42 29)" />
      <ellipse cx="29" cy="44" rx="6" ry="3.5" fill="#ffffff" opacity="0.45" transform="rotate(-30 29 44)" />
    </svg>
  );
}
