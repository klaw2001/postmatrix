import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface BusinessContext {
  name: string;
  industry: string;
  tone: string;
  targetAudience?: string | null;
  description?: string | null;
}

// ─── Content Calendar ──────────────────────────────────────────────────────────

export interface CalendarEntry {
  day: number;
  date: string;
  postTime: string;
  topic: string;
  caption: string;
  hook: string;
  hashtags: string[];
  imagePrompt: string;
}

export interface ContentCalendarResult {
  entries: CalendarEntry[];
  tokenUsage: number;
}

export async function generateContentCalendar(
  business: BusinessContext,
  platform: string,
  startDate?: string
): Promise<ContentCalendarResult> {
  const start = startDate
    ? new Date(startDate)
    : (() => { const d = new Date(); d.setDate(d.getDate() + 1); return d; })();

  const systemPrompt = `You are an expert social media strategist for ${business.name}, a ${business.industry} business.
Brand tone: ${business.tone}.
Target audience: ${business.targetAudience ?? "general audience"}.
${business.description ? `About: ${business.description}` : ""}

Generate diverse, engaging content — mix promotional, educational, engagement, and inspirational posts.`;

  const userPrompt = `Generate a 30-day ${platform} posting calendar starting from ${start.toISOString().split("T")[0]}.

Each day should have a different topic and post type. Vary between promotional, educational, story, and engagement content.

Return a JSON object with this exact structure:
{
  "entries": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "postTime": "HH:MM",
      "topic": "Short topic label",
      "caption": "Platform-optimized post caption",
      "hook": "Attention-grabbing opening line (1 sentence)",
      "hashtags": ["hashtag1", "hashtag2"],
      "imagePrompt": "Detailed AI image generation prompt"
    }
  ]
}

Include all 30 entries. Vary posting times between 8:00-20:00 for optimal engagement. No duplicate topics.`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.8,
    max_tokens: 6000,
  });

  const content = response.choices[0].message.content;
  if (!content) throw new Error("No calendar generated");

  const parsed = JSON.parse(content) as { entries: CalendarEntry[] };
  const tokenUsage = response.usage?.total_tokens ?? 0;

  return { entries: parsed.entries, tokenUsage };
}

// ─── Trend Detection ───────────────────────────────────────────────────────────

export interface TrendContentIdea {
  caption: string;
  hashtags: string[];
}

export interface TrendResult {
  trendTopic: string;
  engagementPotential: "high" | "medium" | "low";
  why: string;
  contentIdeas: TrendContentIdea[];
}

export interface TrendDetectionResult {
  trends: TrendResult[];
  tokenUsage: number;
}

export async function generateTrendDetection(
  business: BusinessContext,
  platform: string,
  niche: string
): Promise<TrendDetectionResult> {
  const systemPrompt = `You are an expert social media trend analyst specializing in ${niche} content on ${platform}.
You identify high-engagement content opportunities and create ready-to-publish post ideas based on proven trends.`;

  const userPrompt = `Identify 8 trending content opportunities for a ${niche} business on ${platform}.

Focus on:
- Evergreen high-engagement formats (how-tos, myths, behind-the-scenes, transformations, etc.)
- Trending topics in the ${niche} space
- Platform-native formats that perform well on ${platform}

Return a JSON object with this exact structure:
{
  "trends": [
    {
      "trendTopic": "Name of the trend or content format",
      "engagementPotential": "high" | "medium" | "low",
      "why": "One sentence explaining why this trend works right now",
      "contentIdeas": [
        {
          "caption": "Ready-to-use post caption for ${business.name ?? "the business"}",
          "hashtags": ["hashtag1", "hashtag2"]
        },
        {
          "caption": "Second caption variation",
          "hashtags": ["hashtag1", "hashtag2"]
        },
        {
          "caption": "Third caption variation",
          "hashtags": ["hashtag1", "hashtag2"]
        }
      ]
    }
  ]
}

Include all 8 trends. Prioritize "high" engagement potential trends first.`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.8,
    max_tokens: 3000,
  });

  const content = response.choices[0].message.content;
  if (!content) throw new Error("No trends generated");

  const parsed = JSON.parse(content) as { trends: TrendResult[] };
  const tokenUsage = response.usage?.total_tokens ?? 0;

  return { trends: parsed.trends, tokenUsage };
}

// ─── Reels Script ──────────────────────────────────────────────────────────────

export interface ScriptLine {
  timestamp: string;
  visual: string;
  dialogue: string;
}

export interface ShotListItem {
  shot: string;
  description: string;
}

export interface ReelsScriptResult {
  hook: string;
  script: ScriptLine[];
  shotList: ShotListItem[];
  caption: string;
  hashtags: string[];
  musicSuggestion: string;
  tokenUsage: number;
}

export async function generateReelsScript(
  business: BusinessContext,
  topic: string,
  duration: string,
  style: string
): Promise<ReelsScriptResult> {
  const systemPrompt = `You are a viral Reels scriptwriter for ${business.name}, a ${business.industry} business.
Style: ${style}. Brand tone: ${business.tone}.
You write scroll-stopping scripts that hook viewers in the first 3 seconds and drive saves, shares, and follows.`;

  const userPrompt = `Write a complete ${duration}-second ${style} Reels script about: "${topic}"

Return a JSON object with this exact structure:
{
  "hook": "The first 3 seconds — one punchy line that stops the scroll",
  "script": [
    {
      "timestamp": "0:00-0:03",
      "visual": "What is shown on screen",
      "dialogue": "What is said or shown as text overlay"
    }
  ],
  "shotList": [
    {
      "shot": "Shot name (e.g., Close-up, Wide shot, POV)",
      "description": "Detailed description of what to capture"
    }
  ],
  "caption": "Instagram/TikTok caption for the Reel (${style} tone, with CTA)",
  "hashtags": ["hashtag1", "hashtag2"],
  "musicSuggestion": "Genre or specific song suggestion that fits the mood"
}

Script should fill the full ${duration} seconds with 3-5 second segments. Include all transitions and text overlays in dialogue.`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.8,
    max_tokens: 2000,
  });

  const content = response.choices[0].message.content;
  if (!content) throw new Error("No script generated");

  const parsed = JSON.parse(content) as Omit<ReelsScriptResult, "tokenUsage">;
  const tokenUsage = response.usage?.total_tokens ?? 0;

  return { ...parsed, tokenUsage };
}
