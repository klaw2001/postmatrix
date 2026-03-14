import { z } from "zod";

export const createPostSchema = z.object({
  platform: z.enum(["instagram", "facebook", "twitter", "linkedin", "tiktok"]),
  caption: z.string().min(1, "Caption is required").max(63206),
  hashtags: z.array(z.string()).default([]),
  imageUrl: z.string().url().optional().or(z.literal("")),
  imagePrompt: z.string().optional(),
  scheduledFor: z.string().datetime().optional(),
  status: z.enum(["draft", "scheduled"]).default("draft"),
  socialAccountId: z.string().optional(),
});

export const updatePostSchema = createPostSchema.partial().extend({
  id: z.string(),
  hook: z.string().optional(),
  variations: z.array(z.string()).optional(),
  generatedTopic: z.string().optional(),
  generatedContext: z.string().optional(),
  contentType: z.string().optional(),
  tokenUsage: z.number().int().optional(),
  estimatedCost: z.number().optional(),
});

export type CreatePostValues = z.infer<typeof createPostSchema>;
export type UpdatePostValues = z.infer<typeof updatePostSchema>;
