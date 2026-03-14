import { TwitterApi } from "twitter-api-v2";

export interface PublishResult {
  platformPostId: string;
  success: boolean;
}

export async function publishToTwitter(
  accessToken: string,
  caption: string,
  hashtags: string[],
  imageUrl?: string
): Promise<PublishResult> {
  // Build tweet text with hashtags (respecting 280 char limit)
  let tweetText = caption;
  const tags = hashtags
    .slice(0, 2)
    .map((h) => `#${h.replace(/^#/, "")}`)
    .join(" ");

  if (tags && tweetText.length + tags.length + 2 <= 280) {
    tweetText = `${tweetText} ${tags}`;
  }

  if (tweetText.length > 280) {
    tweetText = tweetText.slice(0, 277) + "...";
  }

  try {
    // accessToken format: "accessToken:accessSecret" for OAuth 1.0a
    const [token, secret] = accessToken.split(":");
    const client = new TwitterApi({
      appKey: process.env.TWITTER_CLIENT_ID!,
      appSecret: process.env.TWITTER_CLIENT_SECRET!,
      accessToken: token,
      accessSecret: secret,
    });

    if (imageUrl) {
      // Download image and upload to Twitter
      const imageRes = await fetch(imageUrl);
      const imageBuffer = Buffer.from(await imageRes.arrayBuffer());
      const mediaId = await client.v1.uploadMedia(imageBuffer, { mimeType: "image/jpeg" });

      const tweet = await client.v2.tweet({
        text: tweetText,
        media: { media_ids: [mediaId] },
      });

      return { platformPostId: tweet.data.id, success: true };
    } else {
      const tweet = await client.v2.tweet({ text: tweetText });
      return { platformPostId: tweet.data.id, success: true };
    }
  } catch (error) {
    throw error;
  }
}

export function getTwitterAuthUrl(state: string): string {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: process.env.TWITTER_CLIENT_ID!,
    redirect_uri: process.env.TWITTER_REDIRECT_URI!,
    scope: "tweet.read tweet.write users.read offline.access",
    state,
    code_challenge: "challenge",
    code_challenge_method: "plain",
  });
  return `https://twitter.com/i/oauth2/authorize?${params.toString()}`;
}

export async function exchangeTwitterCode(code: string): Promise<{
  accessToken: string;
  userId: string;
  username: string;
}> {
  const credentials = Buffer.from(
    `${process.env.TWITTER_CLIENT_ID}:${process.env.TWITTER_CLIENT_SECRET}`
  ).toString("base64");

  const tokenRes = await fetch("https://api.twitter.com/2/oauth2/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${credentials}`,
    },
    body: new URLSearchParams({
      code,
      grant_type: "authorization_code",
      redirect_uri: process.env.TWITTER_REDIRECT_URI!,
      code_verifier: "challenge",
    }),
  });

  const tokenData = await tokenRes.json();
  if (!tokenData.access_token) throw new Error("Failed to get Twitter access token");

  // Get user info
  const userRes = await fetch("https://api.twitter.com/2/users/me", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  const userData = await userRes.json();

  return {
    accessToken: tokenData.access_token,
    userId: userData.data?.id ?? "",
    username: userData.data?.username ?? "",
  };
}
