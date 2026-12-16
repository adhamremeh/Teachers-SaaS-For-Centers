type PrimaryButtonProps = {
    preicon?: React.ComponentType<{ className?: string }>;
    posicon?: React.ComponentType<{ className?: string }>;
    title?: React.ReactNode;
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
    className?: string;
    px?: string;
    py?: string;
    fontsize?: string;
};

export default function PrimaryButton({
    preicon,
    posicon,
    title = "Primary Button",
    onClick,
    className = "",
    px = "px-4",
    py = "py-2.5",
    fontsize = "text-sm"
}: PrimaryButtonProps) {
    const PreIcon = preicon;
    const PosIcon = posicon;

    return (
        <button
            onClick={onClick}
            className={`bg-primary ${className === "" ? "hover:bg-primary-dark" : ""} text-white font-medium
            ${py} ${px} rounded-control hover:cursor-pointer shadow-xs ${fontsize}
            flex items-center justify-center gap-2
            transition-[background-color,transform,opacity] duration-150 ease-out active:scale-[0.98] ${className}`}
        >
            {PreIcon ? <PreIcon className="w-4 h-4" /> : null}
            <span>{title}</span>
            {PosIcon ? <PosIcon className="w-4 h-4" /> : null}
        </button>
    );
}
