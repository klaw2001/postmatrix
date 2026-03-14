import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateContentSchema } from "@/lib/validations/generate";
import { generateContent } from "@/lib/ai/openai";
import { generateSocialMediaImage } from "@/lib/ai/kie";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const validated = generateContentSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validated.error.flatten() },
        { status: 400 }
      );
    }

    const { platform, contentType, topic, additionalContext, generateImage } = validated.data;

    // Get business context
    const business = await prisma.business.findFirst({
      where: { userId: session.user.id },
    });

    if (!business) {
      return NextResponse.json({ error: "No business found. Complete onboarding first." }, { status: 404 });
    }

    // Generate content with OpenAI
    const generated = await generateContent({
      platform,
      contentType,
      topic,
      additionalContext,
      businessName: business.name,
      industry: business.industry,
      tone: business.tone,
      targetAudience: business.targetAudience ?? undefined,
    });

    let imageUrl: string | undefined;

    // Generate image with kie.ai if requested
    if (generateImage && generated.imagePrompt) {
      try {
        imageUrl = await generateSocialMediaImage(generated.imagePrompt, platform);
      } catch (imageError) {
        console.error("Image generation failed:", imageError);
        // Continue without image — don't fail the whole request
      }
    }

    // Auto-save the generated post as a draft
    const post = await prisma.post.create({
      data: {
        businessId: business.id,
        platform,
        status: "draft",
        caption: generated.caption,
        hashtags: generated.hashtags,
        imageUrl: imageUrl ?? null,
        imagePrompt: generated.imagePrompt,
        hook: generated.hook,
        variations: generated.variations,
        generatedTopic: topic,
        generatedContext: additionalContext ?? null,
        contentType,
        tokenUsage: generated.tokenUsage,
        estimatedCost: generated.estimatedCost,
      },
    });

    return NextResponse.json({
      postId: post.id,
      caption: generated.caption,
      hook: generated.hook,
      hashtags: generated.hashtags,
      imagePrompt: generated.imagePrompt,
      imageUrl,
      variations: generated.variations,
      platform,
      tokenUsage: generated.tokenUsage,
      estimatedCost: generated.estimatedCost,
    });
  } catch (error) {
    console.error("Content generation error:", error);
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
