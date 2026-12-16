export default function NoResults({ className = "h-28 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 120" fill="none" aria-hidden="true" className={`text-primary ${className}`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="80" cy="106" rx="46" ry="6" className="fill-raised" />
      <circle cx="70" cy="52" r="30" className="fill-primary-fill dark:fill-primary/20" stroke="currentColor" />
      <path d="M92 74l26 26" stroke="currentColor" strokeWidth="8" />
      <path d="M58 42a16 16 0 0114-8" className="stroke-white dark:stroke-slate-300" strokeWidth="3" />
      <path d="M60 60l20-16M60 44l20 16" className="stroke-ink-3" strokeWidth="3" />
    </svg>
  );
}
