import type { ReactNode } from "react";

export function PixelPanel({
  children,
  className = "",
  title,
}: {
  children: ReactNode;
  className?: string;
  title?: string;
}) {
  return (
    <div className={`pixel-panel ${className}`}>
      {title && <div className="pixel-panel__title">{title}</div>}
      {children}
    </div>
  );
}

export function PixelButton({
  children,
  onClick,
  variant = "primary",
  disabled,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "gold";
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`pixel-btn pixel-btn--${variant} ${className}`}
    >
      {children}
    </button>
  );
}

export function PixelChip({
  children,
  active,
  onClick,
}: {
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className={`pixel-chip ${active ? "is-active" : ""}`}>
      {children}
    </button>
  );
}
