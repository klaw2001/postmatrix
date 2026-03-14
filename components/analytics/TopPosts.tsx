"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlatformBadge } from "@/components/shared/PlatformBadge";
import { formatNumber, truncate } from "@/lib/utils";

interface TopPost {
  id: string;
  platform: string;
  caption: string;
  likes: number;
  comments: number;
  shares: number;
  impressions: number;
  publishedAt: string | null;
}

type SortKey = "likes" | "comments" | "shares" | "impressions";

interface TopPostsProps {
  posts: TopPost[];
}

export function TopPosts({ posts }: TopPostsProps) {
  const [sortKey, setSortKey] = useState<SortKey>("likes");

  const sorted = [...posts].sort((a, b) => b[sortKey] - a[sortKey]);

  return (
    <Card className="border-border/50">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-base">Top Performing Posts</CardTitle>
        <div className="flex gap-1">
          {(["likes", "comments", "shares", "impressions"] as SortKey[]).map((key) => (
            <Button
              key={key}
              variant={sortKey === key ? "default" : "ghost"}
              size="sm"
              className="h-7 px-2 text-xs capitalize"
              onClick={() => setSortKey(key)}
            >
              {key}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {sorted.length === 0 ? (
          <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
            No published posts with analytics yet
          </div>
        ) : (
          <div className="space-y-2">
            {sorted.map((post, i) => (
              <div
                key={post.id}
                className="flex items-center gap-3 rounded-lg border border-border/40 bg-card/50 p-3 transition-colors hover:border-border"
              >
                <span className="flex-shrink-0 text-xs font-bold text-muted-foreground w-4">
                  {i + 1}
                </span>
                <PlatformBadge platform={post.platform} size="sm" />
                <p className="flex-1 min-w-0 text-xs text-muted-foreground truncate">
                  {truncate(post.caption, 60)}
                </p>
                <div className="flex-shrink-0 flex items-center gap-3 text-xs">
                  <span className="text-pink-400">{formatNumber(post.likes)} ♥</span>
                  <span className="text-blue-400 hidden sm:inline">{formatNumber(post.comments)} 💬</span>
                  <span className="text-green-400 hidden md:inline">{formatNumber(post.shares)} ↗</span>
                  {post.publishedAt && (
                    <span className="text-muted-foreground hidden lg:inline">
                      {format(new Date(post.publishedAt), "MMM d")}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
