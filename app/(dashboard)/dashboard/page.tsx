import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { Sparkles } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const business = await prisma.business.findFirst({
    where: { userId: session.user.id },
  });
  if (!business) redirect("/onboarding");

  // Parallel data fetching
  const [postCounts, recentPosts, connectedAccounts] = await Promise.all([
    prisma.post.groupBy({
      by: ["status"],
      where: { businessId: business.id },
      _count: { id: true },
    }),
    prisma.post.findMany({
      where: { businessId: business.id },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.socialAccount.findMany({
      where: { businessId: business.id, isActive: true },
    }),
    // Analytics for engagement rate
  ]);

  const countByStatus = postCounts.reduce(
    (acc: Record<string, number>, g: { status: string; _count: { id: number } }) => {
      acc[g.status] = g._count.id;
      return acc;
    },
    {}
  );

  const totalPosts =
    (countByStatus.draft ?? 0) +
    (countByStatus.scheduled ?? 0) +
    (countByStatus.published ?? 0) +
    (countByStatus.failed ?? 0);

  // Get engagement rate from published posts
  const publishedPosts = await prisma.post.findMany({
    where: { businessId: business.id, status: "published" },
    select: { likes: true, comments: true, shares: true, impressions: true },
  });

  const totalImpressions = publishedPosts.reduce((s: number, p) => s + p.impressions, 0);
  const totalEngagement = publishedPosts.reduce(
    (s: number, p) => s + p.likes + p.comments + p.shares,
    0
  );
  const engagementRate =
    totalImpressions > 0
      ? ((totalEngagement / totalImpressions) * 100).toFixed(1)
      : "0";

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-5 w-5 text-primary" />
            <h1 className="text-2xl font-bold">
              {greeting()},{" "}
              <span className="gradient-text">{session.user.name?.split(" ")[0] ?? "there"}</span>
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            {business.name} · {connectedAccounts.length} platform{connectedAccounts.length !== 1 ? "s" : ""} connected
          </p>
        </div>
      </div>

      {/* Stats */}
      <StatsCards
        totalPosts={totalPosts}
        scheduledPosts={countByStatus.scheduled ?? 0}
        publishedPosts={countByStatus.published ?? 0}
        engagementRate={engagementRate}
      />

      {/* Activity + Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentActivity posts={recentPosts} />
        </div>
        <div>
          <QuickActions />
        </div>
      </div>
    </div>
  );
}
