import { z } from "zod";

export const generateContentSchema = z.object({
  platform: z.enum(["instagram", "facebook", "twitter", "linkedin", "tiktok"]),
  contentType: z.enum(["promotional", "educational", "engagement", "announcement", "story"]),
  topic: z.string().min(3, "Topic must be at least 3 characters").max(200),
  additionalContext: z.string().max(500).optional().or(z.literal("")),
  generateImage: z.boolean().default(false),
});

export type GenerateContentValues = z.infer<typeof generateContentSchema>;
export type GenerateContentInput = z.input<typeof generateContentSchema>;
