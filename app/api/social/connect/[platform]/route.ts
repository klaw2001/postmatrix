import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getInstagramAuthUrl } from "@/lib/social/instagram";
import { getFacebookAuthUrl } from "@/lib/social/facebook";
import { getTwitterAuthUrl } from "@/lib/social/twitter";
import { getLinkedInAuthUrl } from "@/lib/social/linkedin";
import { cookies } from "next/headers";
import crypto from "crypto";

const SUPPORTED_PLATFORMS = ["instagram", "facebook", "twitter", "linkedin"];

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ platform: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.redirect(new URL("/login", process.env.NEXTAUTH_URL!));
  }

  const { platform } = await params;

  if (!SUPPORTED_PLATFORMS.includes(platform)) {
    return NextResponse.json({ error: "Unsupported platform" }, { status: 400 });
  }

  // Generate state for CSRF protection
  const state = crypto.randomBytes(16).toString("hex");
  const cookieStore = await cookies();
  cookieStore.set(`oauth_state_${platform}`, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600, // 10 minutes
  });

  let authUrl: string;

  switch (platform) {
    case "instagram":
      authUrl = await getInstagramAuthUrl(state);
      break;
    case "facebook":
      authUrl = await getFacebookAuthUrl(state);
      break;
    case "twitter":
      authUrl = getTwitterAuthUrl(state);
      break;
    case "linkedin":
      authUrl = getLinkedInAuthUrl(state);
      break;
    default:
      return NextResponse.json({ error: "Unsupported platform" }, { status: 400 });
  }

  return NextResponse.redirect(authUrl);
}
