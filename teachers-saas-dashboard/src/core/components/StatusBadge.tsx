type BadgeVariant = "success" | "active" | "warning" | "teacher" | "draft" | "course" | "info" | "danger";

/** Semantic color lives on the dot only; the text stays in the ink ramp. */
const DOT_CLASSES: Record<BadgeVariant, string> = {
  success: "bg-stats-success",
  active: "bg-stats-success",
  warning: "bg-amber-500",
  teacher: "bg-amber-500",
  draft: "bg-ink-3",
  course: "bg-primary",
  info: "bg-primary",
  danger: "bg-rose-500",
};

type StatusBadgeProps = {
  variant: BadgeVariant;
  label: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
};

export default function StatusBadge({
  variant,
  label,
  icon: Icon,
  className = "",
}: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium text-ink-2 ${className}`.trim()}
    >
      {Icon ? (
        <Icon className="h-3.5 w-3.5 shrink-0 text-ink-3" />
      ) : (
        <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT_CLASSES[variant]}`} />
      )}
      <span>{label}</span>
    </span>
  );
}
