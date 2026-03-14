import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateContent } from "@/lib/ai/openai";
import { z } from "zod";

const createCampaignSchema = z.object({
  name: z.string().min(1).max(100),
  platform: z.enum(["instagram", "facebook", "twitter", "linkedin"]),
  topic: z.string().min(3).max(200),
  additionalContext: z.string().max(500).optional(),
  durationDays: z.union([z.literal(7), z.literal(14), z.literal(30)]),
  scheduleTime: z.string().regex(/^\d{2}:\d{2}$/, "Format must be HH:MM"),
  timezone: z.string().default("UTC"),
  startDate: z.string().datetime(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const validated = createCampaignSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validated.error.flatten() },
        { status: 400 }
      );
    }

    const { name, platform, topic, additionalContext, durationDays, scheduleTime, timezone, startDate } =
      validated.data;

    const business = await prisma.business.findFirst({
      where: { userId: session.user.id },
    });

    if (!business) {
      return NextResponse.json(
        { error: "No business found. Complete onboarding first." },
        { status: 404 }
      );
    }

    // Create the campaign record
    const campaign = await prisma.campaign.create({
      data: {
        businessId: business.id,
        name,
        platform,
        topic,
        durationDays,
        scheduleTime,
        timezone,
        status: "active",
        startDate: new Date(startDate),
        postCount: durationDays,
      },
    });

    // Parse schedule time
    const [hours, minutes] = scheduleTime.split(":").map(Number);
    const start = new Date(startDate);

    // Generate content for each day and create scheduled posts
    const posts: { day: number; caption: string; scheduledFor: Date }[] = [];

    for (let day = 0; day < durationDays; day++) {
      const scheduledFor = new Date(start);
      scheduledFor.setDate(scheduledFor.getDate() + day);
      scheduledFor.setHours(hours, minutes, 0, 0);

      // Vary the topic slightly per day to keep content fresh
      const dayTopic = day === 0 ? topic : `${topic} (day ${day + 1} variation)`;

      const generated = await generateContent({
        platform,
        contentType: "promotional",
        topic: dayTopic,
        additionalContext,
        businessName: business.name,
        industry: business.industry,
        tone: business.tone,
        targetAudience: business.targetAudience ?? undefined,
      });

      const post = await prisma.post.create({
        data: {
          businessId: business.id,
          platform,
          status: "scheduled",
          caption: generated.caption,
          hashtags: generated.hashtags,
          imagePrompt: generated.imagePrompt,
          hook: generated.hook,
          variations: generated.variations,
          generatedTopic: topic,
          generatedContext: additionalContext ?? null,
          contentType: "promotional",
          scheduledFor,
          campaignId: campaign.id,
          tokenUsage: generated.tokenUsage,
          estimatedCost: generated.estimatedCost,
        },
      });

      posts.push({ day: day + 1, caption: generated.caption, scheduledFor });
    }

    return NextResponse.json({ campaignId: campaign.id, posts });
  } catch (error) {
    console.error("Campaign creation error:", error);
    const message = error instanceof Error ? error.message : "Campaign creation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const business = await prisma.business.findFirst({
    where: { userId: session.user.id },
  });

  if (!business) {
    return NextResponse.json({ campaigns: [] });
  }

  const campaigns = await prisma.campaign.findMany({
    where: { businessId: business.id },
    orderBy: { createdAt: "desc" },
    include: {
      posts: {
        select: { id: true, status: true, scheduledFor: true, publishedAt: true },
        orderBy: { scheduledFor: "asc" },
      },
    },
  });

  return NextResponse.json({ campaigns });
}
