import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlatformBadge } from "@/components/shared/PlatformBadge";
import { truncate } from "@/lib/utils";

interface Post {
  id: string;
  platform: string;
  caption: string;
  status: string;
  scheduledFor?: Date | null;
  publishedAt?: Date | null;
  createdAt: Date;
}

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-muted text-muted-foreground border-muted",
  scheduled: "bg-yellow-400/10 text-yellow-400 border-yellow-400/30",
  published: "bg-green-400/10 text-green-400 border-green-400/30",
  failed: "bg-red-400/10 text-red-400 border-red-400/30",
};

export function RecentActivity({ posts }: { posts: Post[] }) {
  return (
    <Card className="border-border/50">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
        <Link href="/calendar">
          <Button variant="ghost" size="sm" className="gap-1 h-7 text-xs text-muted-foreground">
            View all <ArrowRight className="h-3 w-3" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent className="space-y-3">
        {posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <p className="text-sm text-muted-foreground">No posts yet.</p>
            <Link href="/generate" className="mt-2">
              <Button size="sm" variant="outline" className="gap-1">
                Generate your first post <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
        ) : (
          posts.map((post) => (
            <div
              key={post.id}
              className="flex items-start gap-3 rounded-lg border border-border/40 bg-card/50 p-3 transition-colors hover:border-border"
            >
              <div className="flex-shrink-0 mt-0.5">
                <PlatformBadge platform={post.platform} showIcon={true} size="sm" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium leading-snug truncate">
                  {truncate(post.caption, 80)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {post.publishedAt
                    ? `Published ${formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true })}`
                    : post.scheduledFor
                    ? `Scheduled for ${new Date(post.scheduledFor).toLocaleDateString()}`
                    : `Created ${formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}`}
                </p>
              </div>
              <Badge
                variant="outline"
                className={`flex-shrink-0 text-xs capitalize ${STATUS_STYLES[post.status] ?? ""}`}
              >
                {post.status}
              </Badge>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
