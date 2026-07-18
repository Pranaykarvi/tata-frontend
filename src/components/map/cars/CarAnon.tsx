// Top-down anonymous fleet vehicle — deliberately featureless (no glazing, no
// badge). The blank swarm IS the privacy story. Filled with currentColor
// (set to the neutral --fleet-anon token by the marker). Nose up at 0deg.
export function CarAnon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="9" y="6" width="10" height="16" rx="4.5" fill="currentColor" />
    </svg>
  );
}
