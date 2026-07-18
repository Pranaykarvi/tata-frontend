// Top-down sedan silhouette, nose pointing up (0deg) so it can be rotated by
// heading. Body uses currentColor; glazing uses the void token. No hardcoded hex.
export function CarSedan({ size = 28 }: { size?: number }) {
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
      <rect x="9.5" y="17" width="9" height="4" rx="2" fill="var(--bg-void)" opacity="0.4" />
    </svg>
  );
}
