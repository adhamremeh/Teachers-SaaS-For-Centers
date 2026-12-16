import type React from "react";

type SectionBannerProps = {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
};

export default function SectionBanner({ icon: Icon, title, subtitle }: SectionBannerProps) {
  return (
    <div className="flex w-full items-center rounded-card border border-hairline bg-card px-5 py-5 shadow-card sm:px-6">
      <div className="flex items-start gap-4 sm:items-center">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-raised text-ink-2">
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex flex-col gap-0.5">
          <h1 className="text-lg font-medium text-ink sm:text-xl">{title}</h1>
          {subtitle ? <p className="text-xs text-ink-2 sm:text-sm">{subtitle}</p> : null}
        </div>
      </div>
    </div>
  );
}
