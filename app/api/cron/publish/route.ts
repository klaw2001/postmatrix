import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ message: "Not implemented" }, { status: 501 });
}

// import { NextRequest, NextResponse } from "next/server";
// import { prisma } from "@/lib/prisma";
// import { acquirePostLock, releasePostLock } from "@/lib/queue";
// import { publishToInstagram } from "@/lib/social/instagram";
// import { publishToFacebook } from "@/lib/social/facebook";
// import { publishToTwitter } from "@/lib/social/twitter";
// import { publishToLinkedIn } from "@/lib/social/linkedin";
// import { decryptToken } from "@/lib/utils";

// const MAX_RETRY_COUNT = 3;

// export async function GET(req: NextRequest) {
//   // Verify cron secret
//   const authHeader = req.headers.get("authorization");
//   if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
//     return NextResponse.json({ error: "Forbidden" }, { status: 403 });
//   }

//   const now = new Date();

//   // Find posts due for publishing (scheduled and scheduledFor <= now)
//   const duePosts = await prisma.post.findMany({
//     where: {
//       status: "scheduled",
//       scheduledFor: { lte: now },
//       retryCount: { lt: MAX_RETRY_COUNT },
//     },
//     include: { socialAccount: true, business: true },
//     take: 50,
//   });

//   const results = {
//     processed: 0,
//     published: 0,
//     failed: 0,
//     skipped: 0,
//   };

//   for (const post of duePosts) {
//     // Acquire lock to prevent double-publishing
//     const locked = await acquirePostLock(post.id);
//     if (!locked) {
//       results.skipped++;
//       continue;
//     }

//     results.processed++;

//     try {
//       // Get social account (prefer linked one, fallback to platform default)
//       const socialAccount =
//         post.socialAccount ??
//         (await prisma.socialAccount.findFirst({
//           where: {
//             businessId: post.businessId,
//             platform: post.platform,
//             isActive: true,
//           },
//         }));

//       if (!socialAccount) {
//         await prisma.post.update({
//           where: { id: post.id },
//           data: {
//             status: "failed",
//             errorMessage: "No connected account for this platform",
//           },
//         });
//         results.failed++;
//         continue;
//       }

//       const accessToken = decryptToken(socialAccount.accessToken);
//       let platformPostId: string;

//       switch (post.platform) {
//         case "instagram":
//           ({ platformPostId } = await publishToInstagram(
//             accessToken,
//             socialAccount.platformUserId,
//             post.caption,
//             post.hashtags,
//             post.imageUrl ?? undefined
//           ));
//           break;
//         case "facebook":
//           ({ platformPostId } = await publishToFacebook(
//             accessToken,
//             socialAccount.platformUserId,
//             post.caption,
//             post.hashtags,
//             post.imageUrl ?? undefined
//           ));
//           break;
//         case "twitter":
//           ({ platformPostId } = await publishToTwitter(
//             accessToken,
//             post.caption,
//             post.hashtags,
//             post.imageUrl ?? undefined
//           ));
//           break;
//         case "linkedin":
//           ({ platformPostId } = await publishToLinkedIn(
//             accessToken,
//             socialAccount.platformUserId,
//             post.caption,
//             post.hashtags,
//             post.imageUrl ?? undefined
//           ));
//           break;
//         default:
//           throw new Error(`Unsupported platform: ${post.platform}`);
//       }

//       await prisma.post.update({
//         where: { id: post.id },
//         data: {
//           status: "published",
//           publishedAt: new Date(),
//           platformPostId,
//           errorMessage: null,
//           socialAccountId: socialAccount.id,
//         },
//       });

//       results.published++;
//     } catch (error) {
//       const errorMsg = error instanceof Error ? error.message : "Unknown error";
//       const newRetryCount = post.retryCount + 1;

//       await prisma.post.update({
//         where: { id: post.id },
//         data: {
//           status: newRetryCount >= MAX_RETRY_COUNT ? "failed" : "scheduled",
//           errorMessage: errorMsg,
//           retryCount: newRetryCount,
//         },
//       });

//       results.failed++;
//       console.error(`Failed to publish post ${post.id}:`, error);
//     } finally {
//       await releasePostLock(post.id);
//     }
//   }

//   return NextResponse.json({
//     success: true,
//     timestamp: now.toISOString(),
//     ...results,
//   });
// }
