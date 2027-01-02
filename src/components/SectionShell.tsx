/**
 * SectionShell — unified wrapper for all content sections.
 * Enforces the Jayoti design language: white background, consistent
 * max-width, padding, font, and color inheritance from CSS variables.
 *
 * Every section layout (tools, time, facts, travel, calc, etc.)
 * should wrap children in this shell.
 */

interface Props {
  children: React.ReactNode;
  className?: string;
}

export default function SectionShell({ children, className = "" }: Props) {
  const isSocial = className.includes("social-section");
  return (
    <div
      className={`section-shell ${className}`}
      style={{
        background: isSocial ? "var(--social-dark)" : "var(--paper)",
        color: isSocial ? "#E2E8F0" : "var(--ink)",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        minHeight: "100vh",
      }}
    >
      {children}
    </div>
  );
}
