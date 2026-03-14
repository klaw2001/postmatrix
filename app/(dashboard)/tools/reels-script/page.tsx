"use client";

import { useState } from "react";
import {
  Clapperboard,
  Zap,
  RotateCcw,
  Loader2,
  Copy,
  Music2,
  Camera,
  FileText,
  BookOpen,
  Laugh,
  Megaphone,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import type { ReelsScriptResult } from "@/lib/ai/tools";

type Duration = "15" | "30" | "60";
type Style = "educational" | "entertaining" | "promotional" | "testimonial";
type Step = "setup" | "generating" | "results";

const STYLES: {
  value: Style;
  label: string;
  icon: React.ElementType;
  description: string;
}[] = [
  { value: "educational", label: "Educational", icon: BookOpen, description: "Teach something valuable" },
  { value: "entertaining", label: "Entertaining", icon: Laugh, description: "Fun & shareable content" },
  { value: "promotional", label: "Promotional", icon: Megaphone, description: "Showcase your product" },
  { value: "testimonial", label: "Testimonial", icon: MessageSquare, description: "Social proof & results" },
];

export default function ReelsScriptPage() {
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState<Duration>("30");
  const [style, setStyle] = useState<Style>("educational");
  const [step, setStep] = useState<Step>("setup");
  const [result, setResult] = useState<ReelsScriptResult | null>(null);

  async function handleGenerate() {
    if (!topic.trim()) return toast.error("Please enter a topic");
    setStep("generating");
    try {
      const res = await fetch("/api/tools/reels-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, duration, style }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Generation failed");
      setResult(data);
      setStep("results");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Generation failed");
      setStep("setup");
    }
  }

  function copyFullScript() {
    if (!result) return;
    const lines = [
      `# ${topic} — ${duration}s ${style} Reel`,
      "",
      "## Hook",
      result.hook,
      "",
      "## Script",
      ...result.script.map((l) => `[${l.timestamp}] ${l.visual} | ${l.dialogue}`),
      "",
      "## Shot List",
      ...result.shotList.map((s, i) => `${i + 1}. ${s.shot}: ${s.description}`),
      "",
      "## Caption",
      result.caption,
      "",
      "## Hashtags",
      result.hashtags.map((h) => `#${h}`).join(" "),
      "",
      "## Music",
      result.musicSuggestion,
    ];
    navigator.clipboard.writeText(lines.join("\n"));
    toast.success("Full script copied!");
  }

  // Shared form UI used in both setup and results steps
  const setupForm = (
    <div className="space-y-6">
      {/* Topic */}
      <div className="space-y-2">
        <Label>Topic *</Label>
        <Input
          placeholder="e.g. 3 morning habits that changed my life"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
      </div>

      {/* Duration */}
      <div className="space-y-2">
        <Label>Duration</Label>
        <div className="flex gap-3">
          {(["15", "30", "60"] as Duration[]).map((d) => (
            <button
              key={d}
              onClick={() => setDuration(d)}
              className={`flex-1 rounded-xl border py-3 text-sm font-semibold transition-all ${
                duration === d
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border/50 text-muted-foreground hover:border-border hover:text-foreground"
              }`}
            >
              {d}s
            </button>
          ))}
        </div>
      </div>

      {/* Style */}
      <div className="space-y-2">
        <Label>Style</Label>
        <div className="grid grid-cols-2 gap-3">
          {STYLES.map(({ value, label, icon: Icon, description }) => (
            <button
              key={value}
              onClick={() => setStyle(value)}
              className={`rounded-xl border p-3 text-left transition-all ${
                style === value
                  ? "border-primary bg-primary/10"
                  : "border-border/50 hover:border-border"
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Icon
                  className={`h-4 w-4 ${style === value ? "text-primary" : "text-muted-foreground"}`}
                />
                <span
                  className={`text-sm font-medium ${style === value ? "text-primary" : ""}`}
                >
                  {label}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{description}</p>
            </button>
          ))}
        </div>
      </div>

      <Button
        className="w-full bg-gradient-purple-gold text-white hover:opacity-90 border-0 gap-2"
        size="lg"
        onClick={handleGenerate}
        disabled={!topic.trim()}
      >
        <Clapperboard className="h-4 w-4" />
        Generate Script
      </Button>
    </div>
  );

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Clapperboard className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">AI Reels Script Generator</h1>
            <p className="text-sm text-muted-foreground">
              Generate a complete Reels package — hook, script, shot list, and caption
            </p>
          </div>
        </div>
      </div>

      {/* ── SETUP ── */}
      {step === "setup" && setupForm}

      {/* ── GENERATING ── */}
      {step === "generating" && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="relative mb-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
              <Clapperboard className="h-10 w-10 text-primary" />
            </div>
            <div className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary">
              <Loader2 className="h-3.5 w-3.5 text-white animate-spin" />
            </div>
          </div>
          <h2 className="text-xl font-bold mb-2">Writing your script...</h2>
          <p className="text-muted-foreground max-w-sm">
            Crafting a {duration}s {style} reel for &ldquo;{topic}&rdquo;.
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
      {step === "results" && result && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left: form for regenerating */}
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-4">Adjust &amp; Regenerate</p>
            {setupForm}
          </div>

          {/* Right: script display */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Your Script</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="gap-1" onClick={copyFullScript}>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Full Script
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setStep("setup")}
                  className="gap-1 text-muted-foreground"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Start Over
                </Button>
              </div>
            </div>

            <ScrollArea className="h-[600px] pr-2">
              <div className="space-y-4">
                {/* Hook */}
                <Card className="border-primary/30 bg-primary/5">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-primary" />
                        <span className="text-sm font-semibold">Hook</span>
                      </div>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(result.hook);
                          toast.success("Hook copied!");
                        }}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-border/50 hover:border-border hover:bg-muted/50 transition-all"
                      >
                        <Copy className="h-3 w-3 text-muted-foreground" />
                      </button>
                    </div>
                    <p className="text-base font-medium">{result.hook}</p>
                  </CardContent>
                </Card>

                {/* Script Timeline */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-semibold">Script Timeline</span>
                  </div>
                  <div className="rounded-xl border border-border/50 overflow-hidden">
                    {result.script.map((line, i) => (
                      <div
                        key={i}
                        className={`flex gap-3 p-3 text-sm ${i % 2 !== 0 ? "bg-muted/20" : ""}`}
                      >
                        <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-mono text-primary">
                          {line.timestamp}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs text-muted-foreground mb-0.5">{line.visual}</p>
                          <p className="text-sm">{line.dialogue}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Shot List */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Camera className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-semibold">Shot List</span>
                  </div>
                  <div className="space-y-2">
                    {result.shotList.map((shot, i) => (
                      <div key={i} className="flex gap-3">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                          {i + 1}
                        </span>
                        <div>
                          <p className="text-sm font-medium">{shot.shot}</p>
                          <p className="text-xs text-muted-foreground">{shot.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Caption & Hashtags */}
                <Card className="border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold">Caption &amp; Hashtags</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(
                            `${result.caption}\n\n${result.hashtags.map((h) => `#${h}`).join(" ")}`
                          );
                          toast.success("Caption copied!");
                        }}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-border/50 hover:border-border hover:bg-muted/50 transition-all"
                      >
                        <Copy className="h-3 w-3 text-muted-foreground" />
                      </button>
                    </div>
                    <p className="text-sm mb-3">{result.caption}</p>
                    <div className="flex flex-wrap gap-1">
                      {result.hashtags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Music Suggestion */}
                <div className="flex items-center gap-2 rounded-xl bg-muted/50 px-4 py-3">
                  <Music2 className="h-4 w-4 text-primary shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Music Suggestion</p>
                    <p className="text-sm font-medium">{result.musicSuggestion}</p>
                  </div>
                </div>
              </div>
            </ScrollArea>
          </div>
        </div>
      )}
    </div>
  );
}
