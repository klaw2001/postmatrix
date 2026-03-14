import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "PostMatrix — AI-Powered Social Media Automation",
    template: "%s | PostMatrix",
  },
  description:
    "Generate AI-powered social media content, manage posts across platforms, and auto-publish with PostMatrix.",
  keywords: ["social media", "AI content", "automation", "scheduling", "marketing"],
  authors: [{ name: "PostMatrix" }],
  openGraph: {
    title: "PostMatrix — AI-Powered Social Media Automation",
    description: "Generate, schedule, and publish AI-powered content across all platforms.",
    url: "https://postmatrix.io",
    siteName: "PostMatrix",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PostMatrix",
    description: "AI-powered social media automation platform.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className="antialiased font-sans">
        <Providers>{children}</Providers>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
