export default function NoLessons({ className = "h-28 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 120" fill="none" aria-hidden="true" className={`text-primary ${className}`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="80" cy="104" rx="52" ry="7" className="fill-raised" />
      <path d="M80 36c-12-9-30-10-46-6v58c16-4 34-3 46 6V36z" className="fill-primary-fill dark:fill-primary/20" stroke="currentColor" />
      <path d="M80 36c12-9 30-10 46-6v58c-16-4-34-3-46 6V36z" className="fill-hairline-strong" stroke="currentColor" />
      <path d="M44 48c9-2 19-1 26 3M44 62c9-2 19-1 26 3M90 51c7-4 17-5 26-3M90 65c7-4 17-5 26-3" stroke="currentColor" strokeWidth="2" />
      <path d="M128 14l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" className="fill-ink-3" />
    </svg>
  );
}
