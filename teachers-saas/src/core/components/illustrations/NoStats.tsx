export default function NoStats({ className = "h-28 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 120" fill="none" aria-hidden="true" className={`text-primary ${className}`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="80" cy="106" rx="54" ry="6" className="fill-raised" />
      <rect x="30" y="66" width="24" height="36" rx="5" className="fill-primary-fill dark:fill-primary/20" stroke="currentColor" />
      <rect x="68" y="42" width="24" height="60" rx="5" className="fill-hairline-strong" stroke="currentColor" />
      <rect x="106" y="22" width="24" height="80" rx="5" className="fill-primary-fill dark:fill-primary/20" stroke="currentColor" />
      <path d="M24 102h112" stroke="currentColor" />
      <path d="M128 8l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" className="fill-ink-3" stroke="none" />
    </svg>
  );
}
