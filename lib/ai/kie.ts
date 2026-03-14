interface KieTaskResponse {
  code: number;
  msg: string;
  data: {
    taskId: string;
  };
}

interface KieRecordResponse {
  code: number;
  msg: string;
  data: {
    taskId: string;
    state: "waiting" | "queuing" | "generating" | "success" | "fail";
    resultJson?: string;
    progress?: number;
  };
}

interface KieGenerateOptions {
  prompt: string;
  aspectRatio?: string;
  model?: string;
}

export async function generateImage(options: KieGenerateOptions): Promise<string> {
  const apiKey = process.env.KIE_AI_API_KEY;
  if (!apiKey) {
    throw new Error("KIE_AI_API_KEY is not configured");
  }

  const response = await fetch("https://api.kie.ai/api/v1/jobs/createTask", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: options.model ?? "nano-banana-2",
      input: {
        prompt: options.prompt,
        aspect_ratio: options.aspectRatio ?? "1:1",
        resolution: "2K",
        output_format: "jpg",
      },
    }),
  });

  console.log({ response })

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`kie.ai API error ${response.status}: ${errorText}`);
  }

  const data = (await response.json()) as KieTaskResponse;

  if (data.code !== 200 || !data.data?.taskId) {
    throw new Error(`kie.ai error: ${data.msg}`);
  }

  return await pollForImage(data.data.taskId, apiKey);
}

async function pollForImage(
  taskId: string,
  apiKey: string,
  maxAttempts: number = 20,
  intervalMs: number = 3000
): Promise<string> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, intervalMs));

    const statusResponse = await fetch(
      `https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${taskId}`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
      }
    );

    if (!statusResponse.ok) continue;

    const statusData = (await statusResponse.json()) as KieRecordResponse;

    if (statusData.data?.state === "success" && statusData.data.resultJson) {
      const result = JSON.parse(statusData.data.resultJson) as { resultUrls: string[] };
      const url = result.resultUrls?.[0];
      if (url) return url;
    }

    if (statusData.data?.state === "fail") {
      throw new Error("kie.ai image generation failed");
    }
  }

  throw new Error("kie.ai image generation timed out");
}

export async function generateSocialMediaImage(
  imagePrompt: string,
  platform: string
): Promise<string> {
  const aspectRatios: Record<string, string> = {
    instagram: "1:1",
    facebook: "16:9",
    twitter: "16:9",
    linkedin: "16:9",
    tiktok: "9:16",
  };

  const aspectRatio = aspectRatios[platform] ?? "1:1";
  const enhancedPrompt = `${imagePrompt}, professional photography, high quality, vibrant colors, social media optimized`;

  return generateImage({ prompt: enhancedPrompt, aspectRatio });
}
