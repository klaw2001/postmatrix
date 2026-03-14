import { FileText, Clock, CheckCircle2, TrendingUp, LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCard {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  trend?: { value: number; label: string };
  color: string;
}

interface StatsCardsProps {
  totalPosts: number;
  scheduledPosts: number;
  publishedPosts: number;
  engagementRate: string;
}

export function StatsCards({
  totalPosts,
  scheduledPosts,
  publishedPosts,
  engagementRate,
}: StatsCardsProps) {
  const stats: StatCard[] = [
    {
      title: "Total Posts",
      value: totalPosts,
      description: "All time posts created",
      icon: FileText,
      color: "text-primary bg-primary/10",
    },
    {
      title: "Scheduled",
      value: scheduledPosts,
      description: "Posts queued to publish",
      icon: Clock,
      color: "text-yellow-400 bg-yellow-400/10",
    },
    {
      title: "Published",
      value: publishedPosts,
      description: "Successfully published",
      icon: CheckCircle2,
      color: "text-green-400 bg-green-400/10",
    },
    {
      title: "Engagement Rate",
      value: `${engagementRate}%`,
      description: "Average across platforms",
      icon: TrendingUp,
      color: "text-gold bg-gold/10",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title} className="border-border/50 transition-all hover:border-border hover:shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground font-medium">{stat.title}</p>
              <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", stat.color)}>
                <stat.icon className="h-5 w-5" />
              </div>
            </div>
            <p className="text-3xl font-bold tracking-tight">{stat.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
