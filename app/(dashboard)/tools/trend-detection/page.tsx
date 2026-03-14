"use client";

import { useState } from "react";
import {
  TrendingUp,
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  Music2,
  Copy,
  RotateCcw,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import type { TrendResult } from "@/lib/ai/tools";

type Platform = "instagram" | "facebook" | "twitter" | "linkedin" | "tiktok";
type Step = "setup" | "generating" | "results";

const PLATFORM_CONFIG = {
  instagram: { label: "Instagram", icon: Instagram, color: "text-pink-400" },
  facebook: { label: "Facebook", icon: Facebook, color: "text-blue-400" },
  twitter: { label: "X / Twitter", icon: Twitter, color: "text-sky-400" },
  linkedin: { label: "LinkedIn", icon: Linkedin, color: "text-blue-300" },
  tiktok: { label: "TikTok", icon: Music2, color: "text-purple-400" },
};

const ENGAGEMENT_BADGE: Record<string, string> = {
  high: "bg-green-500/10 text-green-400 border-green-500/20",
  medium: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  low: "bg-muted text-muted-foreground",
};

export default function TrendDetectionPage() {
  const [platform, setPlatform] = useState<Platform>("instagram");
  const [niche, setNiche] = useState("");
  const [step, setStep] = useState<Step>("setup");
  const [trends, setTrends] = useState<TrendResult[]>([]);

  async function handleDetect() {
    setStep("generating");
    try {
      const res = await fetch("/api/tools/trend-detection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform, niche: niche.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Detection failed");
      setTrends(data.trends);
      setStep("results");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Detection failed");
      setStep("setup");
    }
  }

  function copyIdea(caption: string, hashtags: string[]) {
    navigator.clipboard.writeText(
      `${caption}\n\n${hashtags.map((h) => `#${h}`).join(" ")}`
    );
    toast.success("Copied!");
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">AI Trend Detection</h1>
            <p className="text-sm text-muted-foreground">
              Discover trending content opportunities for your niche
            </p>
          </div>
        </div>
      </div>

      {/* ── SETUP ── */}
      {step === "setup" && (
        <div className="space-y-6">
          {/* Platform */}
          <div className="space-y-2">
            <Label>Platform</Label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {(Object.keys(PLATFORM_CONFIG) as Platform[]).map((p) => {
                const cfg = PLATFORM_CONFIG[p];
                const Icon = cfg.icon;
                return (
                  <button
                    key={p}
                    onClick={() => setPlatform(p)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition-all ${
                      platform === p
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border/50 text-muted-foreground hover:border-border hover:text-foreground"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${cfg.color}`} />
                    {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Niche override */}
          <div className="space-y-2">
            <Label>
              Niche <span className="text-muted-foreground font-normal">(optional)</span>
            </Label>
            <Input
              placeholder="Defaults to your business industry"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
            />
          </div>

          <Button
            className="w-full bg-gradient-purple-gold text-white hover:opacity-90 border-0 gap-2"
            size="lg"
            onClick={handleDetect}
          >
            <TrendingUp className="h-4 w-4" />
            Detect Trends
          </Button>
        </div>
      )}

      {/* ── GENERATING ── */}
      {step === "generating" && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="relative mb-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
              <TrendingUp className="h-10 w-10 text-primary" />
            </div>
            <div className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary">
              <Loader2 className="h-3.5 w-3.5 text-white animate-spin" />
            </div>
          </div>
          <h2 className="text-xl font-bold mb-2">Scanning trending content for your niche...</h2>
          <p className="text-muted-foreground max-w-sm">
            AI is identifying high-engagement content opportunities for{" "}
            {PLATFORM_CONFIG[platform].label}.
          </p>
          <div className="mt-6 flex gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-2 w-2 rounded-full bg-primary animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── RESULTS ── */}
      {step === "results" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">{trends.length} Trending Opportunities</h2>
              <p className="text-sm text-muted-foreground">
                {PLATFORM_CONFIG[platform].label}
                {niche ? ` · ${niche}` : ""}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setStep("setup")}
              className="gap-1 text-muted-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Regenerate
            </Button>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {trends.map((trend, i) => (
              <Card key={i} className="border-border/50">
                <CardContent className="p-4 space-y-3">
                  {/* Topic + engagement badge */}
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold">{trend.trendTopic}</p>
                    <Badge
                      className={`text-xs shrink-0 ${ENGAGEMENT_BADGE[trend.engagementPotential] ?? ENGAGEMENT_BADGE.low}`}
                    >
                      {trend.engagementPotential}
                    </Badge>
                  </div>

                  {/* Why */}
                  <p className="text-sm text-muted-foreground">{trend.why}</p>

                  <Separator />

                  {/* Content ideas */}
                  <div className="space-y-3">
                    {trend.contentIdeas.map((idea, j) => (
                      <div key={j}>
                        <div className="flex items-start gap-2">
                          <p className="text-sm flex-1 line-clamp-3">{idea.caption}</p>
                          <button
                            onClick={() => copyIdea(idea.caption, idea.hashtags)}
                            className="flex-shrink-0 flex h-7 w-7 items-center justify-center rounded-lg border border-border/50 hover:border-border hover:bg-muted/50 transition-all"
                          >
                            <Copy className="h-3 w-3 text-muted-foreground" />
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {idea.hashtags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                            >
                              #{tag}
                            </span>
                          ))}
                          {idea.hashtags.length > 3 && (
                            <span className="text-xs text-muted-foreground">
                              +{idea.hashtags.length - 3} more
                            </span>
                          )}
                        </div>
                        {j < trend.contentIdeas.length - 1 && (
                          <Separator className="mt-3 opacity-50" />
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
