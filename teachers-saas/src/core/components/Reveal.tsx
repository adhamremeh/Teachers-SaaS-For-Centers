"use client";

import { useInView } from "@/core/hooks";

/** Fades/rises its children in once, when scrolled into view. Hidden (opacity-0) until then. */
export default function Reveal({
  children,
  className = "",
  delay = 0,
  id,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  id?: string;
}) {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      id={id}
      style={inView ? { animationDelay: `${delay}ms` } : undefined}
      className={`${className} ${inView ? "rise-in" : "opacity-0"}`}
    >
      {children}
    </div>
  );
}
