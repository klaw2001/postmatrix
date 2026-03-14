import { z } from "zod";

export const businessSchema = z.object({
  name: z.string().min(1, "Business name is required").max(100),
  industry: z.string().min(1, "Industry is required"),
  description: z.string().max(500).optional(),
  targetAudience: z.string().max(300).optional(),
  tone: z.enum(["professional", "casual", "humorous", "inspirational", "educational"]),
  logo: z.string().url().optional().or(z.literal("")),
});

export type BusinessFormValues = z.infer<typeof businessSchema>;
