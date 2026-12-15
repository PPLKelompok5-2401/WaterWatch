import { ReactNode } from "react";
import { AppIcon } from "./AppIcon";

export function Button({
  children,
  variant = "primary",
  icon,
  onClick,
  type = "button",
  disabled = false,
  full = false,
}: {
  children: ReactNode;
  variant?: "primary" | "outline" | "light" | "text";
  icon?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  full?: boolean;
}) {
  return (
    <button
      className={`button button-${variant} ${full ? "button-full" : ""}`}
      onClick={onClick}
      type={type}
      disabled={disabled}
    >
      {icon && <AppIcon name={icon} />}
      {children}
    </button>
  );
}
