import { z } from "zod";

const platforms = ["instagram", "facebook", "twitter", "linkedin", "tiktok"] as const;

export const contentCalendarSchema = z.object({
  platform: z.enum(platforms),
  startDate: z.string().datetime().optional(),
  saveDrafts: z.boolean().default(false),
});

export const trendDetectionSchema = z.object({
  platform: z.enum(platforms),
  niche: z.string().min(2).max(200).optional(),
});

export const reelsScriptSchema = z.object({
  topic: z.string().min(3).max(200),
  duration: z.enum(["15", "30", "60"]),
  style: z.enum(["educational", "entertaining", "promotional", "testimonial"]),
});

export type ContentCalendarInput = z.infer<typeof contentCalendarSchema>;
export type TrendDetectionInput = z.infer<typeof trendDetectionSchema>;
export type ReelsScriptInput = z.infer<typeof reelsScriptSchema>;
