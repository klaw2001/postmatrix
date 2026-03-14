"use client";

import { Draggable } from "@hello-pangea/dnd";
import { format } from "date-fns";
import { Instagram, Facebook, Twitter, Linkedin, Music } from "lucide-react";
import { cn, PLATFORM_COLORS, truncate } from "@/lib/utils";

interface Post {
  id: string;
  platform: string;
  caption: string;
  status: string;
  scheduledFor?: Date | string | null;
}

const PLATFORM_ICONS: Record<string, React.ElementType> = {
  instagram: Instagram,
  facebook: Facebook,
  twitter: Twitter,
  linkedin: Linkedin,
  tiktok: Music,
};

const STATUS_DOT: Record<string, string> = {
  scheduled: "bg-yellow-400",
  published: "bg-green-400",
  failed: "bg-red-400",
  draft: "bg-muted-foreground",
};

interface PostCardProps {
  post: Post;
  index: number;
  onClick?: (post: Post) => void;
}

export function PostCard({ post, index, onClick }: PostCardProps) {
  const colors = PLATFORM_COLORS[post.platform];
  const Icon = PLATFORM_ICONS[post.platform];

  return (
    <Draggable draggableId={post.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onClick?.(post)}
          className={cn(
            "mb-1 cursor-pointer rounded-md border p-1.5 text-xs transition-all",
            colors?.bg ?? "bg-muted/30",
            colors?.border ?? "border-border/40",
            snapshot.isDragging ? "shadow-lg ring-2 ring-primary/30 rotate-1 opacity-90" : "hover:ring-1 hover:ring-primary/20"
          )}
        >
          <div className="flex items-center gap-1 mb-0.5">
            {Icon && <Icon className={cn("h-2.5 w-2.5 flex-shrink-0", colors?.text)} />}
            <span className={cn("font-medium truncate flex-1", colors?.text)}>
              {post.scheduledFor ? format(new Date(post.scheduledFor), "h:mm a") : "Draft"}
            </span>
            <div className={cn("h-1.5 w-1.5 rounded-full flex-shrink-0", STATUS_DOT[post.status] ?? "bg-muted-foreground")} />
          </div>
          <p className="text-muted-foreground leading-tight line-clamp-2">
            {truncate(post.caption, 50)}
          </p>
        </div>
      )}
    </Draggable>
  );
}
