export default function NoQuizzes({ className = "h-28 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 120" fill="none" aria-hidden="true" className={`text-primary ${className}`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="80" cy="108" rx="40" ry="6" className="fill-raised" />
      <path d="M62 14h36v8l8 40a8 8 0 01-8 8h-36a8 8 0 01-8-8l8-40z" className="fill-ink-3" stroke="none" />
      <path d="M62 14l-8 40M98 14l8 40" stroke="currentColor" strokeWidth="2" />
      <circle cx="80" cy="76" r="22" className="fill-primary-fill dark:fill-primary/20" stroke="currentColor" />
      <path d="M80 64l4 8 9 1-6.500 6.500 1.500 9-8-4.500-8 4.500 1.500-9L67 73l9-1z" className="fill-hairline-strong" stroke="currentColor" strokeWidth="2" />
      <path d="M68 98h24" stroke="currentColor" />
    </svg>
  );
}
