export default function TooltipBadge({ label, align = "center" }) {
  const alignmentClass =
    align === "right" ? "right-0 items-end" : "items-center";
  const arrowClass = align === "right" ? "mr-2" : "";

  return (
    <div
      className={`pointer-events-none absolute top-full z-30 mt-2 flex origin-top scale-90 flex-col opacity-0 transition-all duration-200 group-hover:scale-100 group-hover:opacity-100 ${alignmentClass}`}
    >
      <div
        className={`relative z-20 -mb-0.75 h-1.5 w-1.5 rotate-45 border-l border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 ${arrowClass}`}
      />
      <span className="relative z-10 whitespace-nowrap rounded-md border border-zinc-200 bg-white px-2 py-1 font-sans text-sm font-medium leading-none text-zinc-950 shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50">
        {label}
      </span>
    </div>
  );
}
