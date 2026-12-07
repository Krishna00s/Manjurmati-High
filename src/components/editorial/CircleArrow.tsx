interface CircleArrowProps {
  readonly direction?: "left" | "right" | "up";
  readonly variant?: "cobalt" | "outline-dark" | "outline-light" | "muted-light";
  readonly size?: "sm" | "md";
}

export function CircleArrow({
  direction = "right",
  variant = "cobalt",
  size = "md",
}: CircleArrowProps) {
  const sizeClass = size === "sm" ? "h-10 w-10" : "h-11 w-11";
  const colorClass = {
    cobalt:
      "bg-[var(--color-cobalt)] text-[var(--color-white)] group-hover:bg-[var(--color-ink)]",
    "outline-dark":
      "border border-[var(--color-ink)]/25 bg-transparent text-[var(--color-ink)] group-hover:bg-[var(--color-ink)] group-hover:text-[var(--color-white)]",
    "outline-light":
      "border border-[var(--color-white)]/40 bg-transparent text-[var(--color-white)] group-hover:bg-[var(--color-white)] group-hover:text-[var(--color-ink)]",
    "muted-light":
      "border border-[var(--color-ink)]/12 bg-[var(--color-white)] text-[var(--color-ink)]",
  }[variant];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${sizeClass} ${colorClass}`}
    >
      {direction === "left" && (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="M12.5 8H3.5M3.5 8L7.5 4M3.5 8L7.5 12"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {direction === "right" && (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {direction === "up" && (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="M8 12.5V3.5M8 3.5L4 7.5M8 3.5L12 7.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
}
