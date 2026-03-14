export interface PublishResult {
  platformPostId: string;
  success: boolean;
}

export async function publishToFacebook(
  accessToken: string,
  pageId: string,
  caption: string,
  hashtags: string[],
  imageUrl?: string
): Promise<PublishResult> {
  const fullCaption = formatCaption(caption, hashtags);

  try {
    if (imageUrl) {
      const res = await fetch(`https://graph.facebook.com/v18.0/${pageId}/photos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: imageUrl,
          caption: fullCaption,
          access_token: accessToken,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(`Facebook photo post error: ${JSON.stringify(err)}`);
      }

      const data = await res.json();
      return { platformPostId: data.post_id || data.id, success: true };
    } else {
      const res = await fetch(`https://graph.facebook.com/v18.0/${pageId}/feed`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: fullCaption,
          access_token: accessToken,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(`Facebook text post error: ${JSON.stringify(err)}`);
      }

      const data = await res.json();
      return { platformPostId: data.id, success: true };
    }
  } catch (error) {
    throw error;
  }
}

function formatCaption(caption: string, hashtags: string[]): string {
  const tags = hashtags.map((h) => `#${h.replace(/^#/, "")}`).join(" ");
  if (tags) return `${caption}\n\n${tags}`;
  return caption;
}

export async function getFacebookAuthUrl(state: string): Promise<string> {
  const params = new URLSearchParams({
    client_id: process.env.FACEBOOK_APP_ID!,
    redirect_uri:
      process.env.META_REDIRECT_URI!.replace("instagram", "facebook"),
    scope: "pages_show_list,pages_read_engagement,pages_manage_posts",
    response_type: "code",
    state,
  });
  return `https://www.facebook.com/v18.0/dialog/oauth?${params.toString()}`;
}

export async function exchangeFacebookCode(code: string): Promise<{
  accessToken: string;
  userId: string;
  username: string;
}> {
  const redirectUri = process.env.META_REDIRECT_URI!.replace("instagram", "facebook");

  const tokenRes = await fetch("https://graph.facebook.com/v18.0/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.FACEBOOK_APP_ID!,
      client_secret: process.env.FACEBOOK_APP_SECRET!,
      redirect_uri: redirectUri,
      code,
    }),
  });

  const tokenData = await tokenRes.json();
  if (!tokenData.access_token) throw new Error("Failed to get Facebook access token");

  // Get pages
  const pagesRes = await fetch(
    `https://graph.facebook.com/v18.0/me/accounts?access_token=${tokenData.access_token}`
  );
  const pagesData = await pagesRes.json();
  const page = pagesData.data?.[0];

  return {
    accessToken: page?.access_token ?? tokenData.access_token,
    userId: page?.id ?? "",
    username: page?.name ?? "",
  };
}
