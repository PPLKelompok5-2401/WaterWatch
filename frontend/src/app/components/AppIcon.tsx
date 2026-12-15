import { Icon } from "@iconify/react";

export function AppIcon({ name, size = 20 }: { name: string; size?: number }) {
  return <Icon icon={name} width={size} height={size} />;
}
