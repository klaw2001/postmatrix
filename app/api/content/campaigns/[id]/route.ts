import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const patchSchema = z.object({
  action: z.enum(["pause", "resume", "cancel"]),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const business = await prisma.business.findFirst({
    where: { userId: session.user.id },
  });
  if (!business) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const campaign = await prisma.campaign.findFirst({
    where: { id, businessId: business.id },
    include: {
      posts: { orderBy: { scheduledFor: "asc" } },
    },
  });

  if (!campaign) {
    return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
  }

  return NextResponse.json({ campaign });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const body = await req.json();
  const validated = patchSchema.safeParse(body);
  if (!validated.success) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const business = await prisma.business.findFirst({
    where: { userId: session.user.id },
  });
  if (!business) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const campaign = await prisma.campaign.findFirst({
    where: { id, businessId: business.id },
  });
  if (!campaign) {
    return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
  }

  const { action } = validated.data;
  const now = new Date();

  if (action === "pause") {
    await prisma.$transaction([
      prisma.campaign.update({ where: { id }, data: { status: "paused" } }),
      prisma.post.updateMany({
        where: { campaignId: id, status: "scheduled", scheduledFor: { gt: now } },
        data: { status: "draft" },
      }),
    ]);
  } else if (action === "resume") {
    // Re-schedule future draft posts from the campaign
    const draftPosts = await prisma.post.findMany({
      where: { campaignId: id, status: "draft" },
      orderBy: { scheduledFor: "asc" },
    });

    await prisma.campaign.update({ where: { id }, data: { status: "active" } });

    for (const post of draftPosts) {
      if (post.scheduledFor && post.scheduledFor > now) {
        await prisma.post.update({
          where: { id: post.id },
          data: { status: "scheduled" },
        });
      }
    }
  } else if (action === "cancel") {
    await prisma.$transaction([
      prisma.campaign.update({ where: { id }, data: { status: "cancelled" } }),
      prisma.post.updateMany({
        where: { campaignId: id, status: { in: ["scheduled", "draft"] } },
        data: { status: "draft" },
      }),
    ]);
  }

  const updated = await prisma.campaign.findUnique({ where: { id } });
  return NextResponse.json({ campaign: updated });
}
