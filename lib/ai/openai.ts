import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface GenerateContentOptions {
  platform: string;
  contentType: string;
  topic: string;
  additionalContext?: string;
  businessName: string;
  industry: string;
  tone: string;
  targetAudience?: string;
}

interface GeneratedContent {
  caption: string;
  hook: string;
  hashtags: string[];
  imagePrompt: string;
  variations: string[];
  tokenUsage: number;
  estimatedCost: number;
}

const PLATFORM_INSTRUCTIONS: Record<string, string> = {
  instagram: "Instagram (max 80 words, emoji-friendly, punchy and story-driven, 10-15 hashtags at end)",
  facebook: "Facebook (max 60 words, conversational, no fluff, 1-3 hashtags optional)",
  twitter: "X/Twitter (max 280 chars, punchy, 1-2 hashtags inline)",
  linkedin: "LinkedIn (max 100 words, professional, thought leadership tone, no filler, 3-5 hashtags)",
  tiktok: "TikTok (max 60 words, energetic, trend-aware, hook in first line, 5-10 hashtags)",
};

export async function generateContent(options: GenerateContentOptions): Promise<GeneratedContent> {
  const platformInstructions = PLATFORM_INSTRUCTIONS[options.platform] || options.platform;

  const systemPrompt = `You are an expert social media content creator specializing in ${options.industry} businesses.
Business: ${options.businessName}
Industry: ${options.industry}
Brand Tone: ${options.tone}
Target Audience: ${options.targetAudience || "general audience"}

Create highly engaging, platform-optimized content. Follow the tone consistently. Use industry-relevant language.`;

  const userPrompt = `Create a ${options.contentType} post for ${platformInstructions}.

Topic/Theme: ${options.topic}
${options.additionalContext ? `Additional Context: ${options.additionalContext}` : ""}

Be concise and punchy. No filler sentences. Every word must earn its place. Keep the caption short and to the point.

Return a JSON object with these exact keys:
{
  "caption": "The post caption — short, punchy, platform-optimized. No waffle.",
  "hook": "An alternative attention-grabbing opening line (1 sentence)",
  "hashtags": ["array", "of", "relevant", "hashtags", "without", "the", "hash", "symbol"],
  "imagePrompt": "A concise prompt for AI image generation. Describe style, composition, colors, key elements.",
  "variations": ["A variation of the caption", "An even shorter version"]
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.8,
    max_tokens: 800,
  });

  const content = response.choices[0].message.content;
  if (!content) throw new Error("No content generated");

  const parsed = JSON.parse(content) as Omit<GeneratedContent, "tokenUsage" | "estimatedCost">;

  // Enforce platform character limits
  if (options.platform === "twitter" && parsed.caption.length > 280) {
    parsed.caption = parsed.caption.slice(0, 277) + "...";
  }

  const usage = response.usage;
  const tokenUsage = usage?.total_tokens ?? 0;
  const estimatedCost = usage
    ? (usage.prompt_tokens * 0.0000025) + (usage.completion_tokens * 0.00001)
    : 0;

  return { ...parsed, tokenUsage, estimatedCost };
}

export async function generateImagePrompt(
  caption: string,
  platform: string,
  industry: string
): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `You create detailed image generation prompts for social media posts in the ${industry} industry.`,
      },
      {
        role: "user",
        content: `Create a detailed image generation prompt for this ${platform} post caption:
"${caption}"

Return JSON: { "prompt": "detailed image generation prompt here" }

The prompt should describe: visual style, composition, colors, mood, key objects, lighting. Make it suitable for professional social media.`,
      },
    ],
    response_format: { type: "json_object" },
    max_tokens: 300,
  });

  const content = response.choices[0].message.content;
  if (!content) throw new Error("No prompt generated");
  const parsed = JSON.parse(content);
  return parsed.prompt;
}
