import type React from "react";

type PrimaryButtonProps = {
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
  id?: string;
};

export default function PrimaryButton({
  preicon,
  posicon,
  title = "Primary Button",
  children,
  onClick,
  className = "",
  px = "px-4",
  py = "py-2.5",
  fontsize = "text-sm",
  type = "button",
  disabled = false,
  id,
}: PrimaryButtonProps) {
  const PreIcon = preicon;
  const PosIcon = posicon;

  return (
    <button
      id={id}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`bg-primary ${className === "" ? "hover:bg-primary-dark" : ""} text-white font-medium ${py} ${px} rounded-control hover:cursor-pointer shadow-xs ${fontsize} flex items-center justify-center gap-2 transition-[background-color,transform,opacity] duration-150 ease-out active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${className}`.trim()}
    >
      {children}
      {PreIcon ? <PreIcon className="w-4 h-4 shrink-0" /> : null}
      <span>{title}</span>
      {PosIcon ? <PosIcon className="w-4 h-4 shrink-0" /> : null}
    </button>
  );
}
