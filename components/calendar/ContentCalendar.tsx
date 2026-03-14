"use client";

import { useState } from "react";
import { DragDropContext, Droppable, DropResult } from "@hello-pangea/dnd";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isToday,
  parseISO,
  isSameDay,
} from "date-fns";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PostCard } from "@/components/calendar/PostCard";
import { cn } from "@/lib/utils";
import { CalendarSkeleton } from "@/components/shared/LoadingSkeleton";
import { toast } from "sonner";
import Link from "next/link";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface CalendarPost {
  id: string;
  platform: string;
  caption: string;
  status: string;
  scheduledFor?: string | null;
}

export function ContentCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const queryClient = useQueryClient();

  const month = format(currentDate, "yyyy-MM");

  const { data, isLoading } = useQuery({
    queryKey: ["posts", "calendar", month],
    queryFn: async () => {
      const res = await fetch(`/api/content/posts?month=${month}&limit=200`);
      if (!res.ok) throw new Error("Failed to load posts");
      return res.json() as Promise<{ posts: CalendarPost[] }>;
    },
  });

  const rescheduleMutation = useMutation({
    mutationFn: async ({ postId, scheduledFor }: { postId: string; scheduledFor: string }) => {
      const res = await fetch(`/api/content/posts/${postId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduledFor }),
      });
      if (!res.ok) throw new Error("Failed to reschedule");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      toast.success("Post rescheduled");
    },
    onError: () => toast.error("Failed to reschedule post"),
  });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calStart = startOfWeek(monthStart);
  const calEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  const posts = data?.posts ?? [];

  const getPostsForDay = (day: Date) =>
    posts.filter((post) =>
      post.scheduledFor ? isSameDay(parseISO(post.scheduledFor), day) : false
    );

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const postId = result.draggableId;
    const targetDateStr = result.destination.droppableId;
    const targetDate = parseISO(targetDateStr);

    // Find the original post to get its time
    const post = posts.find((p) => p.id === postId);
    if (!post?.scheduledFor) return;

    const originalDate = parseISO(post.scheduledFor);
    const newDate = new Date(targetDate);
    newDate.setHours(originalDate.getHours(), originalDate.getMinutes());

    rescheduleMutation.mutate({
      postId,
      scheduledFor: newDate.toISOString(),
    });
  };

  const prevMonth = () => setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));

  return (
    <div className="space-y-4">
      {/* Calendar header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={prevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-lg font-semibold min-w-36 text-center">
            {format(currentDate, "MMMM yyyy")}
          </h2>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={nextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <Link href="/generate">
          <Button size="sm" className="gap-1.5 bg-gradient-purple-gold text-white hover:opacity-90 border-0">
            <Plus className="h-3.5 w-3.5" />
            New Post
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <CalendarSkeleton />
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="rounded-xl border border-border/50 overflow-hidden">
            {/* Day headers */}
            <div className="grid grid-cols-7 border-b border-border/50">
              {DAYS.map((day) => (
                <div key={day} className="bg-muted/30 py-2 text-center text-xs font-medium text-muted-foreground">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7">
              {days.map((day) => {
                const dayPosts = getPostsForDay(day);
                const dateStr = format(day, "yyyy-MM-dd");
                const isCurrentMonth = isSameMonth(day, currentDate);
                const isTodayDate = isToday(day);

                return (
                  <Droppable key={dateStr} droppableId={dateStr}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={cn(
                          "min-h-[100px] border-b border-r border-border/30 p-1.5 transition-colors",
                          !isCurrentMonth && "opacity-40",
                          snapshot.isDraggingOver && "bg-primary/5",
                          isTodayDate && "bg-primary/3"
                        )}
                      >
                        <div className={cn(
                          "mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                          isTodayDate
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground"
                        )}>
                          {format(day, "d")}
                        </div>

                        {dayPosts.map((post, index) => (
                          <PostCard key={post.id} post={post} index={index} />
                        ))}

                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                );
              })}
            </div>
          </div>
        </DragDropContext>
      )}
    </div>
  );
}
