import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { contentCalendarSchema } from "@/lib/validations/tools";
import { generateContentCalendar } from "@/lib/ai/tools";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const validated = contentCalendarSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validated.error.flatten() },
        { status: 400 }
      );
    }

    const { platform, startDate, saveDrafts } = validated.data;

    const business = await prisma.business.findFirst({
      where: { userId: session.user.id },
    });

    if (!business) {
      return NextResponse.json(
        { error: "No business found. Complete onboarding first." },
        { status: 404 }
      );
    }

    const { entries, tokenUsage } = await generateContentCalendar(
      business,
      platform,
      startDate
    );

    let savedCount = 0;

    if (saveDrafts && entries.length > 0) {
      const result = await prisma.post.createMany({
        data: entries.map((entry) => ({
          businessId: business.id,
          platform,
          status: "draft",
          caption: entry.caption,
          hashtags: entry.hashtags,
          imagePrompt: entry.imagePrompt,
          hook: entry.hook,
          generatedTopic: entry.topic,
          scheduledFor: new Date(`${entry.date}T${entry.postTime}:00`),
          tokenUsage,
        })),
      });
      savedCount = result.count;
    }

    return NextResponse.json({
      calendar: entries,
      savedCount: saveDrafts ? savedCount : undefined,
      tokenUsage,
    });
  } catch (error) {
    console.error("Content calendar generation error:", error);
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
