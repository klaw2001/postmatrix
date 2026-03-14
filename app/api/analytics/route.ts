import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { subDays, format, eachDayOfInterval } from "date-fns";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const range = parseInt(searchParams.get("range") ?? "30");
  const platform = searchParams.get("platform");

  const business = await prisma.business.findFirst({
    where: { userId: session.user.id },
  });

  if (!business) {
    return NextResponse.json({ error: "No business found" }, { status: 404 });
  }

  const startDate = subDays(new Date(), range);

  const where: Record<string, unknown> = {
    businessId: business.id,
    status: "published",
    publishedAt: { gte: startDate },
  };

  if (platform) where.platform = platform;

  const posts = await prisma.post.findMany({
    where,
    orderBy: { publishedAt: "asc" },
  });

  // Total metrics
  const totalMetrics = posts.reduce(
    (acc: { likes: number; comments: number; shares: number; impressions: number }, post) => ({
      likes: acc.likes + post.likes,
      comments: acc.comments + post.comments,
      shares: acc.shares + post.shares,
      impressions: acc.impressions + post.impressions,
    }),
    { likes: 0, comments: 0, shares: 0, impressions: 0 }
  );

  const engagementRate =
    totalMetrics.impressions > 0
      ? (
          ((totalMetrics.likes + totalMetrics.comments + totalMetrics.shares) /
            totalMetrics.impressions) *
          100
        ).toFixed(1)
      : "0";

  // Engagement over time (daily)
  const days = eachDayOfInterval({ start: startDate, end: new Date() });
  const engagementByDay = days.map((day) => {
    const dayStr = format(day, "yyyy-MM-dd");
    const dayPosts = posts.filter(
      (p) => p.publishedAt && format(p.publishedAt, "yyyy-MM-dd") === dayStr
    );
    return {
      date: format(day, "MMM d"),
      likes: dayPosts.reduce((s: number, p) => s + p.likes, 0),
      comments: dayPosts.reduce((s: number, p) => s + p.comments, 0),
      shares: dayPosts.reduce((s: number, p) => s + p.shares, 0),
      posts: dayPosts.length,
    };
  });

  // Platform distribution
  const platformCounts = posts.reduce(
    (acc: Record<string, number>, post) => {
      acc[post.platform] = (acc[post.platform] ?? 0) + 1;
      return acc;
    },
    {}
  );

  const platformDistribution = Object.entries(platformCounts).map(([name, value]) => ({
    name,
    value,
  }));

  // Top performing posts
  const topPosts = [...posts]
    .sort(
      (a, b) =>
        b.likes + b.comments + b.shares - (a.likes + a.comments + a.shares)
    )
    .slice(0, 10)
    .map((p) => ({
      id: p.id,
      platform: p.platform,
      caption: p.caption.slice(0, 100),
      likes: p.likes,
      comments: p.comments,
      shares: p.shares,
      impressions: p.impressions,
      publishedAt: p.publishedAt,
    }));

  return NextResponse.json({
    totalPosts: posts.length,
    totalMetrics,
    engagementRate,
    engagementByDay,
    platformDistribution,
    topPosts,
  });
}
