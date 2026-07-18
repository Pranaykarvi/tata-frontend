// Top-down SUV silhouette (boxier, wider than the sedan), nose up at 0deg.
export function CarSuv({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="6.5" y="2.5" width="15" height="23" rx="4" fill="currentColor" />
      <rect x="8.5" y="5" width="11" height="5.5" rx="1.6" fill="var(--bg-void)" opacity="0.6" />
      <rect x="8.5" y="16.5" width="11" height="5" rx="1.6" fill="var(--bg-void)" opacity="0.4" />
      <rect x="6.5" y="11" width="15" height="4.5" fill="currentColor" />
    </svg>
  );
}
