"use client";

import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow, format } from "date-fns";
import { Calendar, Clock, FileText, Image as ImageIcon, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PlatformBadge } from "@/components/shared/PlatformBadge";

interface Post {
  id: string;
  platform: string;
  status: string;
  caption: string;
  hashtags: string[];
  imageUrl?: string;
  imagePrompt?: string;
  hook?: string;
  variations?: string[];
  generatedTopic?: string;
  generatedContext?: string;
  contentType?: string;
  tokenUsage?: number;
  estimatedCost?: number;
  scheduledFor?: string;
  createdAt: string;
}

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-muted text-muted-foreground border-border/50",
  scheduled: "bg-yellow-400/10 text-yellow-400 border-yellow-400/30",
  published: "bg-green-400/10 text-green-400 border-green-400/30",
  failed: "bg-destructive/10 text-destructive border-destructive/30",
};

interface PostsListProps {
  onRestore?: (post: Post) => void;
}

export function PostsList({ onRestore }: PostsListProps) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["posts"],
    queryFn: async () => {
      const res = await fetch("/api/content/posts?limit=50");
      if (!res.ok) throw new Error("Failed to fetch posts");
      return res.json() as Promise<{ posts: Post[] }>;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-border/40">
        <p className="text-sm text-muted-foreground">Failed to load posts</p>
      </div>
    );
  }

  const posts = data?.posts ?? [];

  if (posts.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border-2 border-dashed border-border/40 gap-3">
        <FileText className="h-10 w-10 text-muted-foreground/40" />
        <div className="text-center">
          <p className="text-sm font-medium text-muted-foreground">No posts yet</p>
          <p className="text-xs text-muted-foreground/60 mt-1">
            Generate and save your first post to see it here
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {posts.map((post) => (
        <Card key={post.id} className="border-border/50 hover:border-border transition-colors">
          <CardContent className="p-4">
            <div className="flex gap-3">
              {/* Image thumbnail */}
              {post.imageUrl ? (
                <img
                  src={post.imageUrl}
                  alt=""
                  className="h-16 w-16 rounded-lg object-cover shrink-0"
                />
              ) : (
                <div className="h-16 w-16 rounded-lg bg-muted/50 flex items-center justify-center shrink-0">
                  <ImageIcon className="h-5 w-5 text-muted-foreground/40" />
                </div>
              )}

              {/* Content */}
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <PlatformBadge platform={post.platform} size="sm" />
                  <Badge
                    variant="outline"
                    className={`text-xs capitalize ${STATUS_STYLES[post.status] ?? STATUS_STYLES.draft}`}
                  >
                    {post.status}
                  </Badge>
                </div>

                <p className="text-sm text-foreground line-clamp-2 leading-snug">
                  {post.caption}
                </p>

                {post.hashtags.length > 0 && (
                  <p className="text-xs text-primary/70 truncate">
                    {post.hashtags.slice(0, 5).map((t) => `#${t}`).join(" ")}
                    {post.hashtags.length > 5 && (
                      <span className="text-muted-foreground"> +{post.hashtags.length - 5}</span>
                    )}
                  </p>
                )}
              </div>

              {/* Date + Restore */}
              <div className="shrink-0 text-right space-y-1.5">
                {post.scheduledFor ? (
                  <div className="flex items-center gap-1 text-xs text-yellow-400 justify-end">
                    <Calendar className="h-3 w-3" />
                    {format(new Date(post.scheduledFor), "MMM d, HH:mm")}
                  </div>
                ) : null}
                <div className="flex items-center gap-1 text-xs text-muted-foreground justify-end">
                  <Clock className="h-3 w-3" />
                  {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                </div>
                {onRestore && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-6 px-2 text-xs gap-1"
                    onClick={() => onRestore(post)}
                  >
                    <RotateCcw className="h-3 w-3" />
                    Restore
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
