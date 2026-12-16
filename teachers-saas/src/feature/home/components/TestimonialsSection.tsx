"use client";

import { Quote } from "lucide-react";
import Reveal from "@/core/components/Reveal";
import { useTranslations } from "@/i18n/use-translations";

type Testimonial = { quote: string; name: string; role: string };

/** Renders only real quotes from the dictionaries (`home.testimonials`); nothing while the list is empty. */
export default function TestimonialsSection() {
  const t = useTranslations();
  const items = t.home.testimonials as Testimonial[];
  if (!items || items.length === 0) return null;

  return (
    <div id="testimonials" className="flex w-full flex-col items-center gap-3">
      <h2 className="text-3xl font-medium text-slate-900 sm:text-4xl dark:text-white">{t.home.testimonialsTitle}</h2>
      <div className="mt-6 grid w-full max-w-6xl grid-cols-1 gap-4 text-start sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((it, i) => (
          <Reveal key={`${it.name}-${i}`} delay={i * 100} className="h-full">
            <figure className="flex h-full flex-col gap-4 rounded-card border border-hairline bg-white p-6 dark:border-hairline dark:bg-slate-900">
              <Quote aria-hidden="true" className="h-6 w-6 text-primary" />
              <blockquote className="text-slate-600 dark:text-slate-300">{it.quote}</blockquote>
              <figcaption className="mt-auto">
                <span className="block font-medium text-slate-900 dark:text-white">{it.name}</span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{it.role}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
