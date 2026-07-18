// Top-down EV silhouette with a bolt glyph, nose up at 0deg. A depleting
// battery ring is drawn separately in the marker; this is just the car + bolt.
export function CarEv({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="8" y="3" width="12" height="22" rx="5" fill="currentColor" />
      <rect x="9.5" y="5.5" width="9" height="5" rx="2.2" fill="var(--bg-void)" opacity="0.6" />
      <path
        d="M14.4 12.2l-2.6 3.6h2l-0.4 2.8 2.8-3.8h-2l0.2-2.6z"
        fill="var(--bg-void)"
      />
    </svg>
  );
}
