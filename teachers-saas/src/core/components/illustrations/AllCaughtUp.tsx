export default function AllCaughtUp({ className = "h-28 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 120" fill="none" aria-hidden="true" className={`text-primary ${className}`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="80" cy="106" rx="40" ry="6" className="fill-raised" />
      <circle cx="80" cy="56" r="38" className="fill-hairline-strong" stroke="currentColor" />
      <path d="M62 57l12 12 25-26" className="stroke-primary" strokeWidth="6" />
      <path d="M80 6v8M30 28l6 5M130 28l-6 5M20 56h8M132 56h8" className="stroke-ink-3" strokeWidth="3" />
    </svg>
  );
}
