import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { trendDetectionSchema } from "@/lib/validations/tools";
import { generateTrendDetection } from "@/lib/ai/tools";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const validated = trendDetectionSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validated.error.flatten() },
        { status: 400 }
      );
    }

    const { platform, niche } = validated.data;

    const business = await prisma.business.findFirst({
      where: { userId: session.user.id },
    });

    if (!business) {
      return NextResponse.json(
        { error: "No business found. Complete onboarding first." },
        { status: 404 }
      );
    }

    const resolvedNiche = niche ?? business.industry;

    const { trends, tokenUsage } = await generateTrendDetection(
      business,
      platform,
      resolvedNiche
    );

    return NextResponse.json({ trends, tokenUsage });
  } catch (error) {
    console.error("Trend detection error:", error);
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
