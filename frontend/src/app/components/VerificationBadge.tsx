import { VerificationStatus } from "../types/waterwatch";
import { AppIcon } from "./AppIcon";

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  const icon =
    status === "Disetujui"
      ? "lucide:badge-check"
      : status === "Ditolak"
        ? "lucide:circle-x"
        : "lucide:clock-3";
  return (
    <span className={`verification verification-${status.toLowerCase().replaceAll(" ", "-")}`}>
      <AppIcon name={icon} size={14} />
      {status}
    </span>
  );
}
