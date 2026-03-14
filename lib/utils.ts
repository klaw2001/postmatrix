import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import crypto from "crypto";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const PLATFORM_COLORS: Record<string, { bg: string; text: string; border: string; gradient: string }> = {
  instagram: {
    bg: "bg-pink-500/10",
    text: "text-pink-400",
    border: "border-pink-500/30",
    gradient: "from-[#E1306C] to-[#833AB4]",
  },
  facebook: {
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    border: "border-blue-500/30",
    gradient: "from-[#1877F2] to-[#0D5BBE]",
  },
  twitter: {
    bg: "bg-sky-500/10",
    text: "text-sky-400",
    border: "border-sky-500/30",
    gradient: "from-[#1DA1F2] to-[#0C7ABF]",
  },
  linkedin: {
    bg: "bg-blue-700/10",
    text: "text-blue-300",
    border: "border-blue-700/30",
    gradient: "from-[#0A66C2] to-[#084E96]",
  },
  tiktok: {
    bg: "bg-slate-800/50",
    text: "text-white",
    border: "border-slate-600/30",
    gradient: "from-[#010101] to-[#2a2a2a]",
  },
};

export const PLATFORM_CHAR_LIMITS: Record<string, number> = {
  twitter: 280,
  instagram: 2200,
  facebook: 63206,
  linkedin: 3000,
  tiktok: 2200,
};

export const INDUSTRIES = [
  "E-commerce & Retail",
  "Food & Beverage",
  "Health & Wellness",
  "Technology & Software",
  "Finance & Banking",
  "Real Estate",
  "Education & Training",
  "Fashion & Apparel",
  "Travel & Hospitality",
  "Entertainment & Media",
  "Automotive",
  "Beauty & Cosmetics",
  "Sports & Fitness",
  "Non-profit & Social",
  "Professional Services",
  "Manufacturing",
  "Healthcare",
  "Marketing & Advertising",
  "Other",
];

export const TONES = [
  { value: "professional", label: "Professional", description: "Formal and authoritative" },
  { value: "casual", label: "Casual", description: "Friendly and conversational" },
  { value: "humorous", label: "Humorous", description: "Fun and entertaining" },
  { value: "inspirational", label: "Inspirational", description: "Motivating and uplifting" },
  { value: "educational", label: "Educational", description: "Informative and instructive" },
];

export const CONTENT_TYPES = [
  { value: "promotional", label: "Promotional", description: "Showcase products or services" },
  { value: "educational", label: "Educational", description: "Teach or inform your audience" },
  { value: "engagement", label: "Engagement", description: "Encourage interaction" },
  { value: "announcement", label: "Announcement", description: "Share news or updates" },
  { value: "story", label: "Behind the scenes", description: "Show your authentic side" },
];

export function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

export function getEngagementRate(post: {
  likes: number;
  comments: number;
  shares: number;
  impressions: number;
}): string {
  if (post.impressions === 0) return "0%";
  const engagement = ((post.likes + post.comments + post.shares) / post.impressions) * 100;
  return `${engagement.toFixed(1)}%`;
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}

// Encrypt/decrypt tokens for secure storage
export function encryptToken(token: string): string {
  if (!process.env.ENCRYPTION_KEY) return token; // fallback for dev
  const key = Buffer.from(process.env.ENCRYPTION_KEY, "hex");
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  let encrypted = cipher.update(token, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag().toString("hex");
  return `${iv.toString("hex")}:${authTag}:${encrypted}`;
}

export function decryptToken(encryptedToken: string): string {
  if (!process.env.ENCRYPTION_KEY) return encryptedToken; // fallback for dev
  if (!encryptedToken.includes(":")) return encryptedToken; // not encrypted
  const key = Buffer.from(process.env.ENCRYPTION_KEY, "hex");
  const [ivHex, authTagHex, encrypted] = encryptedToken.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);
  let decrypted = decipher.update(encrypted, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}
