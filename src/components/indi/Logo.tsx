export function Logo({ className = "size-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <rect width="48" height="48" rx="14" fill="var(--primary)" />
      <path d="M24 37s-11-6.6-11-15a6.5 6.5 0 0 1 11-4.7A6.5 6.5 0 0 1 35 22c0 8.4-11 15-11 15z" fill="var(--primary-foreground)" />
      <circle cx="24" cy="23" r="3.2" fill="var(--accent)" />
    </svg>
  );
}
