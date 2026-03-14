import { Instagram, Facebook, Twitter, Linkedin, Music } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn, PLATFORM_COLORS } from "@/lib/utils";

interface PlatformBadgeProps {
  platform: string;
  showIcon?: boolean;
  size?: "sm" | "md";
  className?: string;
}

const PLATFORM_ICONS: Record<string, React.ElementType> = {
  instagram: Instagram,
  facebook: Facebook,
  twitter: Twitter,
  linkedin: Linkedin,
  tiktok: Music,
};

const PLATFORM_LABELS: Record<string, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  twitter: "X / Twitter",
  linkedin: "LinkedIn",
  tiktok: "TikTok",
};

export function PlatformBadge({
  platform,
  showIcon = true,
  size = "sm",
  className,
}: PlatformBadgeProps) {
  const colors = PLATFORM_COLORS[platform];
  const Icon = PLATFORM_ICONS[platform];

  if (!colors) return null;

  return (
    <Badge
      className={cn(
        "gap-1 border font-medium",
        colors.bg,
        colors.text,
        colors.border,
        size === "sm" ? "text-xs px-2 py-0.5" : "text-sm px-3 py-1",
        className
      )}
      variant="outline"
    >
      {showIcon && Icon && <Icon className={cn(size === "sm" ? "h-3 w-3" : "h-4 w-4")} />}
      {PLATFORM_LABELS[platform] ?? platform}
    </Badge>
  );
}

export function PlatformIcon({
  platform,
  size = "sm",
  className,
}: {
  platform: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const colors = PLATFORM_COLORS[platform];
  const Icon = PLATFORM_ICONS[platform];
  if (!colors || !Icon) return null;

  const sizeMap = { sm: "h-4 w-4", md: "h-5 w-5", lg: "h-6 w-6" };
  const containerSize = { sm: "h-7 w-7", md: "h-9 w-9", lg: "h-11 w-11" };

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full",
        colors.bg,
        containerSize[size],
        className
      )}
    >
      <Icon className={cn(colors.text, sizeMap[size])} />
    </div>
  );
}
