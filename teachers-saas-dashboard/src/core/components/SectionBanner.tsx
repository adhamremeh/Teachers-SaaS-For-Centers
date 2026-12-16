import type React from "react";

type SectionBannerProps = {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  badge?: React.ReactNode;
  /** Keep title and action stacked at every width (for narrow side columns). */
  stack?: boolean;
};

export default function SectionBanner({
  icon: Icon,
  title,
  subtitle,
  action,
  badge,
  stack = false,
}: SectionBannerProps) {
  return (
    <div className={`flex w-full flex-col gap-4 rounded-card border border-hairline bg-card px-5 py-5 shadow-card ${stack ? "" : "sm:flex-row sm:items-center sm:justify-between sm:px-6"}`}>
      <div className="flex items-start gap-4 sm:items-center">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-raised text-ink-2">
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-medium text-ink sm:text-xl">{title}</h1>
            {badge}
          </div>
          {subtitle ? <p className="text-xs text-ink-2 sm:text-sm">{subtitle}</p> : null}
        </div>
      </div>
      {action ? <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div> : null}
    </div>
  );
}
