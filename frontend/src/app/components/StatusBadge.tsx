import { HandlingStatus } from "../types/waterwatch";
import { AppIcon } from "./AppIcon";

export function StatusBadge({ status }: { status: HandlingStatus }) {
  const icon =
    status === "Selesai"
      ? "lucide:circle-check"
      : status === "Sedang Ditangani"
        ? "lucide:loader-circle"
        : "lucide:clock-3";
  return (
    <span className={`status status-${status.toLowerCase().replaceAll(" ", "-")}`}>
      <AppIcon name={icon} size={14} />
      {status}
    </span>
  );
}
