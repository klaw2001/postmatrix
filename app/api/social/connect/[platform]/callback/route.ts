import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { exchangeInstagramCode } from "@/lib/social/instagram";
import { exchangeFacebookCode } from "@/lib/social/facebook";
import { exchangeTwitterCode } from "@/lib/social/twitter";
import { exchangeLinkedInCode } from "@/lib/social/linkedin";
import { encryptToken } from "@/lib/utils";
import { cookies } from "next/headers";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ platform: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.redirect(new URL("/login", process.env.NEXTAUTH_URL!));
  }

  const { platform } = await params;
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");
  const baseUrl = process.env.NEXTAUTH_URL!;

  if (error) {
    return NextResponse.redirect(
      new URL(`/accounts?error=${encodeURIComponent(error)}`, baseUrl)
    );
  }

  if (!code) {
    return NextResponse.redirect(new URL("/accounts?error=no_code", baseUrl));
  }

  // Verify state
  const cookieStore = await cookies();
  const savedState = cookieStore.get(`oauth_state_${platform}`)?.value;
  if (state !== savedState) {
    return NextResponse.redirect(new URL("/accounts?error=invalid_state", baseUrl));
  }
  cookieStore.delete(`oauth_state_${platform}`);

  try {
    const business = await prisma.business.findFirst({
      where: { userId: session.user.id },
    });

    if (!business) {
      return NextResponse.redirect(new URL("/onboarding", baseUrl));
    }

    let tokenData: { accessToken: string; userId: string; username: string };

    switch (platform) {
      case "instagram":
        tokenData = await exchangeInstagramCode(code);
        break;
      case "facebook":
        tokenData = await exchangeFacebookCode(code);
        break;
      case "twitter":
        tokenData = await exchangeTwitterCode(code);
        break;
      case "linkedin":
        tokenData = await exchangeLinkedInCode(code);
        break;
      default:
        return NextResponse.redirect(new URL("/accounts?error=unsupported", baseUrl));
    }

    // Upsert the social account
    await prisma.socialAccount.upsert({
      where: { businessId_platform: { businessId: business.id, platform } },
      create: {
        businessId: business.id,
        platform,
        platformUserId: tokenData.userId,
        username: tokenData.username,
        accessToken: encryptToken(tokenData.accessToken),
        isActive: true,
      },
      update: {
        platformUserId: tokenData.userId,
        username: tokenData.username,
        accessToken: encryptToken(tokenData.accessToken),
        isActive: true,
        updatedAt: new Date(),
      },
    });

    return NextResponse.redirect(
      new URL(`/accounts?connected=${platform}`, baseUrl)
    );
  } catch (err) {
    console.error(`OAuth callback error for ${platform}:`, err);
    return NextResponse.redirect(
      new URL(`/accounts?error=connection_failed`, baseUrl)
    );
  }
}
