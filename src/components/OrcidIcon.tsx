export function OrcidIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 256 256" className={className} aria-label="ORCID" role="img">
      <circle cx="128" cy="128" r="128" fill="#A6CE39" />
      <rect x="71" y="78" width="17" height="102" fill="#fff" />
      <circle cx="79.5" cy="59.5" r="11" fill="#fff" />
      <path d="M107 78h46c40 0 59 28 59 51 0 25-20 51-58 51h-47V78zm17 87h27c34 0 43-24 43-36 0-20-13-36-42-36h-28v72z" fill="#fff" />
    </svg>
  );
}
