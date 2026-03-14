"use client";

import { Hash, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlatformBadge } from "@/components/shared/PlatformBadge";
import { PlatformMockup } from "@/components/content/PlatformMockup";
import { PLATFORM_CHAR_LIMITS } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface PostPreviewProps {
  platform: string;
  caption: string;
  hashtags: string[];
  imageUrl?: string;
  hook?: string;
  variations?: string[];
}

export function PostPreview({
  platform,
  caption,
  hashtags,
  imageUrl,
  hook,
  variations,
}: PostPreviewProps) {
  const charLimit = PLATFORM_CHAR_LIMITS[platform];
  const totalText = `${caption}\n\n${hashtags.map((h) => `#${h}`).join(" ")}`;
  const charCount = totalText.length;
  const isOverLimit = charCount > charLimit;

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <span>Post Preview</span>
          <PlatformBadge platform={platform} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Platform Mockup */}
        <PlatformMockup
          platform={platform}
          caption={caption}
          hashtags={hashtags}
          imageUrl={imageUrl}
          hook={hook}
        />

        {/* Hashtags reference */}
        {hashtags.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Hash className="h-3 w-3" />
              <span>{hashtags.length} hashtags</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {hashtags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="text-xs bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"
                >
                  #{tag}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Character count */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Character count</span>
          <span
            className={cn(
              "font-medium",
              isOverLimit ? "text-destructive" : charCount > charLimit * 0.9 ? "text-yellow-400" : "text-muted-foreground"
            )}
          >
            {charCount} / {charLimit}
          </span>
        </div>
        {isOverLimit && (
          <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2">
            <AlertTriangle className="h-4 w-4 text-destructive flex-shrink-0" />
            <p className="text-xs text-destructive">
              Caption exceeds the {charLimit}-character limit for {platform}.
            </p>
          </div>
        )}

        {/* Variations */}
        {variations && variations.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Variations</p>
            {variations.map((v, i) => (
              <div key={i} className="rounded-lg border border-border/40 bg-muted/30 p-3">
                <p className="text-xs text-muted-foreground">{v}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
