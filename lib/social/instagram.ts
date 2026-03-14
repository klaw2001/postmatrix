export interface PublishResult {
  platformPostId: string;
  success: boolean;
}

export async function publishToInstagram(
  accessToken: string,
  platformUserId: string,
  caption: string,
  hashtags: string[],
  imageUrl?: string
): Promise<PublishResult> {
  const fullCaption = formatCaption(caption, hashtags);

  try {
    if (imageUrl) {
      // Step 1: Create media container
      const containerRes = await fetch(
        `https://graph.instagram.com/v18.0/${platformUserId}/media`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image_url: imageUrl,
            caption: fullCaption,
            access_token: accessToken,
          }),
        }
      );

      if (!containerRes.ok) {
        const err = await containerRes.json();
        throw new Error(`Instagram container error: ${JSON.stringify(err)}`);
      }

      const container = await containerRes.json();
      const creationId = container.id;

      // Step 2: Wait for media to process
      await waitForMediaReady(platformUserId, creationId, accessToken);

      // Step 3: Publish
      const publishRes = await fetch(
        `https://graph.instagram.com/v18.0/${platformUserId}/media_publish`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            creation_id: creationId,
            access_token: accessToken,
          }),
        }
      );

      if (!publishRes.ok) {
        const err = await publishRes.json();
        throw new Error(`Instagram publish error: ${JSON.stringify(err)}`);
      }

      const result = await publishRes.json();
      return { platformPostId: result.id, success: true };
    } else {
      // Text-only post
      const res = await fetch(
        `https://graph.instagram.com/v18.0/${platformUserId}/media`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            media_type: "TEXT",
            text: fullCaption,
            access_token: accessToken,
          }),
        }
      );

      if (!res.ok) throw new Error("Instagram text post failed");
      const data = await res.json();
      return { platformPostId: data.id, success: true };
    }
  } catch (error) {
    throw error;
  }
}

async function waitForMediaReady(
  userId: string,
  creationId: string,
  accessToken: string,
  maxAttempts = 10
): Promise<void> {
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise((r) => setTimeout(r, 2000));

    const statusRes = await fetch(
      `https://graph.instagram.com/v18.0/${creationId}?fields=status_code&access_token=${accessToken}`
    );
    const status = await statusRes.json();

    if (status.status_code === "FINISHED") return;
    if (status.status_code === "ERROR") throw new Error("Instagram media processing failed");
  }
  throw new Error("Instagram media processing timed out");
}

function formatCaption(caption: string, hashtags: string[]): string {
  const tags = hashtags.map((h) => `#${h.replace(/^#/, "")}`).join(" ");
  if (tags) return `${caption}\n\n${tags}`;
  return caption;
}

export async function getInstagramAuthUrl(state: string): Promise<string> {
  const params = new URLSearchParams({
    client_id: process.env.INSTAGRAM_APP_ID!,
    redirect_uri: process.env.META_REDIRECT_URI!,
    scope: "instagram_basic,instagram_content_publish,pages_show_list",
    response_type: "code",
    state,
  });
  return `https://www.facebook.com/v18.0/dialog/oauth?${params.toString()}`;
}

export async function exchangeInstagramCode(code: string): Promise<{
  accessToken: string;
  userId: string;
  username: string;
}> {
  const tokenRes = await fetch("https://graph.facebook.com/v18.0/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.INSTAGRAM_APP_ID!,
      client_secret: process.env.INSTAGRAM_APP_SECRET!,
      redirect_uri: process.env.META_REDIRECT_URI!,
      code,
    }),
  });

  const tokenData = await tokenRes.json();
  if (!tokenData.access_token) throw new Error("Failed to get Instagram access token");

  // Get Instagram user ID
  const userRes = await fetch(
    `https://graph.facebook.com/v18.0/me/accounts?access_token=${tokenData.access_token}`
  );
  const userData = await userRes.json();

  return {
    accessToken: tokenData.access_token,
    userId: userData.data?.[0]?.id ?? "",
    username: userData.data?.[0]?.name ?? "",
  };
}
