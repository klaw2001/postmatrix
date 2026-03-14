"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Calendar, Send, Save, Loader2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { format } from "date-fns";
import { X } from "lucide-react";

interface PostEditorProps {
  platform: string;
  caption: string;
  hashtags: string[];
  imageUrl?: string;
  imagePrompt?: string;
  postId?: string;
  onSaved?: () => void;
}

export function PostEditor({
  platform,
  caption: initialCaption,
  hashtags: initialHashtags,
  imageUrl,
  imagePrompt,
  postId,
  onSaved,
}: PostEditorProps) {
  const queryClient = useQueryClient();
  const [caption, setCaption] = useState(initialCaption);
  const [hashtags, setHashtags] = useState<string[]>(initialHashtags);
  const [tagInput, setTagInput] = useState("");
  const [scheduledFor, setScheduledFor] = useState("");

  const saveMutation = useMutation({
    mutationFn: async (status: "draft" | "scheduled") => {
      const body = {
        platform,
        caption,
        hashtags,
        imageUrl,
        imagePrompt,
        status,
        scheduledFor: status === "scheduled" && scheduledFor ? new Date(scheduledFor).toISOString() : undefined,
      };

      const res = postId
        ? await fetch(`/api/content/posts/${postId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          })
        : await fetch("/api/content/posts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Save failed");
      }
      return res.json();
    },
    onSuccess: (_, status) => {
      toast.success(status === "scheduled" ? "Post scheduled!" : "Draft saved!");
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      onSaved?.();
    },
    onError: (err) => toast.error(err.message),
  });

  const publishMutation = useMutation({
    mutationFn: async (postId: string) => {
      const res = await fetch("/api/social/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Publish failed");
      }
      return res.json();
    },
    onSuccess: () => {
      toast.success("Post published successfully!");
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      onSaved?.();
    },
    onError: (err) => toast.error(err.message),
  });

  const handlePublishNow = async () => {
    // Save first, then publish
    const post = await saveMutation.mutateAsync("draft").catch(() => null);
    if (post) {
      publishMutation.mutate(post.id);
    }
  };

  const addHashtag = () => {
    const tag = tagInput.replace(/^#/, "").trim();
    if (tag && !hashtags.includes(tag)) {
      setHashtags([...hashtags, tag]);
      setTagInput("");
    }
  };

  const removeHashtag = (tag: string) => {
    setHashtags(hashtags.filter((h) => h !== tag));
  };

  const isLoading = saveMutation.isPending || publishMutation.isPending;

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          Edit & Schedule
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Caption editor */}
        <div className="space-y-1.5">
          <Label>Caption</Label>
          <Textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={5}
            className="resize-none"
          />
          <p className="text-right text-xs text-muted-foreground">{caption.length} chars</p>
        </div>

        {/* Hashtag editor */}
        <div className="space-y-2">
          <Label>Hashtags</Label>
          <div className="flex gap-2">
            <Input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="Add hashtag..."
              onKeyDown={(e) => {
                if (e.key === "Enter") { e.preventDefault(); addHashtag(); }
              }}
            />
            <Button type="button" variant="outline" size="sm" onClick={addHashtag}>
              Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {hashtags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="gap-1 bg-primary/10 text-primary border-primary/20 pr-1"
              >
                #{tag}
                <button
                  onClick={() => removeHashtag(tag)}
                  className="ml-0.5 rounded-full hover:bg-primary/20 p-0.5"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </Badge>
            ))}
          </div>
        </div>

        {/* Schedule */}
        <div className="space-y-1.5">
          <Label htmlFor="schedule">Schedule For (optional)</Label>
          <Input
            id="schedule"
            type="datetime-local"
            value={scheduledFor}
            onChange={(e) => setScheduledFor(e.target.value)}
            min={format(new Date(), "yyyy-MM-dd'T'HH:mm")}
          />
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-1.5"
            onClick={() => saveMutation.mutate("draft")}
            disabled={isLoading}
          >
            {saveMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save Draft
          </Button>
          {scheduledFor ? (
            <Button
              size="sm"
              className="flex-1 gap-1.5 bg-yellow-500 hover:bg-yellow-400 text-black border-0"
              onClick={() => saveMutation.mutate("scheduled")}
              disabled={isLoading}
            >
              {saveMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Calendar className="h-3.5 w-3.5" />}
              Schedule
            </Button>
          ) : (
            <Button
              size="sm"
              className="flex-1 gap-1.5 bg-gradient-purple-gold text-white hover:opacity-90 border-0"
              onClick={handlePublishNow}
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              Publish Now
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
