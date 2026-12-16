import type React from "react";

type SecondaryButtonProps = {
  preicon?: React.ComponentType<{ className?: string }>;
  posicon?: React.ComponentType<{ className?: string }>;
  title?: React.ReactNode;
  children?: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  className?: string;
  px?: string;
  py?: string;
  fontsize?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
};

export default function SecondaryButton({
  preicon,
  posicon,
  title = "Secondary Button",
  children,
  onClick,
  className = "",
  px = "px-4",
  py = "py-2.5",
  fontsize = "text-sm",
  type = "button",
  disabled = false,
}: SecondaryButtonProps) {
  const PreIcon = preicon;
  const PosIcon = posicon;

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`bg-card text-ink hover:bg-raised font-medium ${py} ${px} ${fontsize} rounded-control hover:cursor-pointer shadow-xs border border-hairline-strong flex items-center justify-center gap-2 transition-[background-color,transform,opacity] duration-150 ease-out active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${className}`.trim()}
    >
      {children}
      {PreIcon ? <PreIcon className="w-4 h-4 shrink-0" /> : null}
      <span>{title}</span>
      {PosIcon ? <PosIcon className="w-4 h-4 shrink-0" /> : null}
    </button>
  );
}
