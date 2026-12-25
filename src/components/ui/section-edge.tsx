type SectionEdgeProps = { side: "top" | "bottom"; className?: string };

/** Glowing divider along the top or bottom of a home page section. */
export default function SectionEdge({
  side,
  className = "",
}: SectionEdgeProps) {
  const edge = side === "top" ? "top-0" : "bottom-0";
  const fade = side === "top" ? "to bottom" : "to top";
  return (
    <>
      <div
        className={`absolute ${edge} left-0 right-0 h-px opacity-60 ${className}`}
        style={{
          background:
            "linear-gradient(to right, transparent, var(--color-accent), var(--color-secondary), var(--color-accent), transparent)",
        }}
      />
      <div
        className={`absolute ${edge} left-0 right-0 h-24 pointer-events-none ${className}`}
        style={{
          background: `linear-gradient(${fade}, var(--color-secondary-soft), transparent)`,
        }}
      />
    </>
  );
}
