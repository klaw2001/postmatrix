import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { publishToInstagram } from "@/lib/social/instagram";
import { publishToFacebook } from "@/lib/social/facebook";
import { publishToTwitter } from "@/lib/social/twitter";
import { publishToLinkedIn } from "@/lib/social/linkedin";
import { decryptToken } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { postId } = await req.json();
    if (!postId) return NextResponse.json({ error: "postId required" }, { status: 400 });

    const business = await prisma.business.findFirst({
      where: { userId: session.user.id },
    });
    if (!business) return NextResponse.json({ error: "No business" }, { status: 404 });

    const post = await prisma.post.findFirst({
      where: { id: postId, businessId: business.id },
      include: { socialAccount: true },
    });

    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    if (post.status === "published") {
      return NextResponse.json({ error: "Post already published" }, { status: 409 });
    }

    // Get social account for this platform
    const socialAccount =
      post.socialAccount ??
      (await prisma.socialAccount.findFirst({
        where: { businessId: business.id, platform: post.platform, isActive: true },
      }));

    if (!socialAccount) {
      await prisma.post.update({
        where: { id: postId },
        data: { status: "failed", errorMessage: "No connected account for this platform" },
      });
      return NextResponse.json(
        { error: "No connected account for this platform" },
        { status: 400 }
      );
    }

    const accessToken = decryptToken(socialAccount.accessToken);
    let platformPostId: string;

    try {
      switch (post.platform) {
        case "instagram":
          ({ platformPostId } = await publishToInstagram(
            accessToken,
            socialAccount.platformUserId,
            post.caption,
            post.hashtags,
            post.imageUrl ?? undefined
          ));
          break;
        case "facebook":
          ({ platformPostId } = await publishToFacebook(
            accessToken,
            socialAccount.platformUserId,
            post.caption,
            post.hashtags,
            post.imageUrl ?? undefined
          ));
          break;
        case "twitter":
          ({ platformPostId } = await publishToTwitter(
            accessToken,
            post.caption,
            post.hashtags,
            post.imageUrl ?? undefined
          ));
          break;
        case "linkedin":
          ({ platformPostId } = await publishToLinkedIn(
            accessToken,
            socialAccount.platformUserId,
            post.caption,
            post.hashtags,
            post.imageUrl ?? undefined
          ));
          break;
        default:
          throw new Error(`Unsupported platform: ${post.platform}`);
      }

      await prisma.post.update({
        where: { id: postId },
        data: {
          status: "published",
          publishedAt: new Date(),
          platformPostId,
          errorMessage: null,
          socialAccountId: socialAccount.id,
        },
      });

      return NextResponse.json({ success: true, platformPostId });
    } catch (publishError) {
      const errorMsg =
        publishError instanceof Error ? publishError.message : "Unknown publish error";
      await prisma.post.update({
        where: { id: postId },
        data: {
          status: "failed",
          errorMessage: errorMsg,
          retryCount: { increment: 1 },
        },
      });
      return NextResponse.json({ error: errorMsg }, { status: 500 });
    }
  } catch (error) {
    console.error("Publish route error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
