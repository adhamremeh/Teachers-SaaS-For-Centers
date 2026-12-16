import type React from "react";

type EmptyStateProps = {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  action?: React.ReactNode;
  illustration?: React.ReactNode;
};

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  illustration,
}: EmptyStateProps) {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-3 rounded-card border border-dashed border-hairline-strong bg-sunken px-6 py-12 text-center">
      {illustration ? (
        <div className="[&_svg]:h-24 sm:[&_svg]:h-28">{illustration}</div>
      ) : (
        <div className="flex h-12 w-12 items-center justify-center rounded-control bg-raised text-ink-2">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <div className="flex max-w-md flex-col gap-1">
        <h3 className="text-base font-medium text-ink">{title}</h3>
        {description ? <p className="text-sm text-ink-2">{description}</p> : null}
      </div>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
