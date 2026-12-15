import { AppIcon } from "./AppIcon";

export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className={`logo ${inverse ? "inverse" : ""}`}>
      <span className="logo-symbol">
        <AppIcon name="lucide:droplet" size={24} />
        <AppIcon name="lucide:leaf" size={12} />
      </span>
      <span>WaterWatch</span>
    </span>
  );
}
