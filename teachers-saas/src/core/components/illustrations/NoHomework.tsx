export default function NoHomework({ className = "h-28 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 120" fill="none" aria-hidden="true" className={`text-primary ${className}`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="80" cy="106" rx="42" ry="6" className="fill-raised" />
      <rect x="40" y="18" width="80" height="84" rx="10" className="fill-primary-fill dark:fill-primary/20" stroke="currentColor" />
      <rect x="62" y="10" width="36" height="16" rx="6" className="fill-hairline-strong" stroke="currentColor" />
      <path d="M54 50h8M54 68h8M54 86h8" stroke="currentColor" strokeWidth="2.5" />
      <path d="M70 50h38M70 68h38M70 86h24" className="stroke-hairline-strong" strokeWidth="3" />
      <circle cx="116" cy="88" r="16" className="fill-primary" stroke="none" />
      <path d="M108 88l6 6 11-12" stroke="white" strokeWidth="3.5" />
    </svg>
  );
}
