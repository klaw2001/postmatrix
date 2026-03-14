import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reelsScriptSchema } from "@/lib/validations/tools";
import { generateReelsScript } from "@/lib/ai/tools";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const validated = reelsScriptSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validated.error.flatten() },
        { status: 400 }
      );
    }

    const { topic, duration, style } = validated.data;

    const business = await prisma.business.findFirst({
      where: { userId: session.user.id },
    });

    if (!business) {
      return NextResponse.json(
        { error: "No business found. Complete onboarding first." },
        { status: 404 }
      );
    }

    const result = await generateReelsScript(business, topic, duration, style);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Reels script generation error:", error);
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
