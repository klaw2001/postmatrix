"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, TrendingUp, Heart, MessageCircle, Share2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EngagementChart } from "@/components/analytics/EngagementChart";
import { PlatformChart } from "@/components/analytics/PlatformChart";
import { TopPosts } from "@/components/analytics/TopPosts";
import { ChartSkeleton, StatsCardSkeleton } from "@/components/shared/LoadingSkeleton";
import { formatNumber } from "@/lib/utils";
import { cn } from "@/lib/utils";

const DATE_RANGES = [
  { label: "7 days", value: 7 },
  { label: "30 days", value: 30 },
  { label: "90 days", value: 90 },
];

interface AnalyticsData {
  totalPosts: number;
  totalMetrics: { likes: number; comments: number; shares: number; impressions: number };
  engagementRate: string;
  engagementByDay: Array<{ date: string; likes: number; comments: number; shares: number; posts: number }>;
  platformDistribution: Array<{ name: string; value: number }>;
  topPosts: Array<{
    id: string;
    platform: string;
    caption: string;
    likes: number;
    comments: number;
    shares: number;
    impressions: number;
    publishedAt: string | null;
  }>;
}

export default function AnalyticsPage() {
  const [range, setRange] = useState(30);

  const { data, isLoading } = useQuery({
    queryKey: ["analytics", range],
    queryFn: async () => {
      const res = await fetch(`/api/analytics?range=${range}`);
      if (!res.ok) throw new Error("Failed to load analytics");
      return res.json() as Promise<AnalyticsData>;
    },
  });

  const metricCards = [
    {
      label: "Total Engagement",
      value: data ? formatNumber(data.totalMetrics.likes + data.totalMetrics.comments + data.totalMetrics.shares) : "—",
      icon: TrendingUp,
      color: "text-primary bg-primary/10",
    },
    {
      label: "Likes",
      value: data ? formatNumber(data.totalMetrics.likes) : "—",
      icon: Heart,
      color: "text-pink-400 bg-pink-400/10",
    },
    {
      label: "Comments",
      value: data ? formatNumber(data.totalMetrics.comments) : "—",
      icon: MessageCircle,
      color: "text-blue-400 bg-blue-400/10",
    },
    {
      label: "Shares",
      value: data ? formatNumber(data.totalMetrics.shares) : "—",
      icon: Share2,
      color: "text-green-400 bg-green-400/10",
    },
  ];

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="h-5 w-5 text-primary" />
            <h1 className="text-2xl font-bold">Analytics</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Track your social media performance across all platforms
          </p>
        </div>
        <div className="flex gap-1.5 rounded-lg border border-border/50 p-1">
          {DATE_RANGES.map((r) => (
            <Button
              key={r.value}
              variant={range === r.value ? "default" : "ghost"}
              size="sm"
              className={cn(
                "h-7 px-3 text-xs",
                range === r.value && "bg-primary text-primary-foreground"
              )}
              onClick={() => setRange(r.value)}
            >
              {r.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Metric cards */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <StatsCardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {metricCards.map((card) => (
            <Card key={card.label} className="border-border/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-muted-foreground">{card.label}</p>
                  <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl", card.color)}>
                    <card.icon className="h-4.5 w-4.5" />
                  </div>
                </div>
                <p className="text-3xl font-bold">{card.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Charts */}
      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2"><ChartSkeleton /></div>
          <ChartSkeleton />
        </div>
      ) : data ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <EngagementChart data={data.engagementByDay} />
          </div>
          <PlatformChart data={data.platformDistribution} />
        </div>
      ) : null}

      {/* Top posts */}
      {isLoading ? (
        <ChartSkeleton />
      ) : data ? (
        <TopPosts posts={data.topPosts} />
      ) : null}
    </div>
  );
}
