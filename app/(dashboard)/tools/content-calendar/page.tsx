"use client";

import { useState } from "react";
import {
  CalendarRange,
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  Music2,
  Copy,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Loader2,
  CalendarDays,
  Clock,
  Hash,
  ImageIcon,
  BookmarkPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import type { CalendarEntry } from "@/lib/ai/tools";

type Platform = "instagram" | "facebook" | "twitter" | "linkedin" | "tiktok";
type Step = "setup" | "generating" | "results";

const PLATFORM_CONFIG = {
  instagram: { label: "Instagram", icon: Instagram, color: "text-pink-400" },
  facebook: { label: "Facebook", icon: Facebook, color: "text-blue-400" },
  twitter: { label: "X / Twitter", icon: Twitter, color: "text-sky-400" },
  linkedin: { label: "LinkedIn", icon: Linkedin, color: "text-blue-300" },
  tiktok: { label: "TikTok", icon: Music2, color: "text-purple-400" },
};

export default function ContentCalendarPage() {
  const [platform, setPlatform] = useState<Platform>("instagram");
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  });
  const [saveDrafts, setSaveDrafts] = useState(false);
  const [step, setStep] = useState<Step>("setup");
  const [calendar, setCalendar] = useState<CalendarEntry[]>([]);
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedCount, setSavedCount] = useState(0);

  async function handleGenerate(withSave = false) {
    setStep("generating");
    try {
      const res = await fetch("/api/tools/content-calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform, startDate, saveDrafts: withSave }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Generation failed");
      setCalendar(data.calendar);
      if (withSave && data.savedCount) {
        setSavedCount(data.savedCount);
        toast.success(`${data.savedCount} posts saved as drafts`);
      }
      setStep("results");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Generation failed");
      setStep("setup");
    }
  }

  async function handleSaveDrafts() {
    setSaving(true);
    try {
      const res = await fetch("/api/tools/content-calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform, startDate, saveDrafts: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Save failed");
      setSavedCount(data.savedCount ?? 0);
      toast.success(`${data.savedCount} posts saved as drafts`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function copyEntry(entry: CalendarEntry) {
    const hashtags = entry.hashtags
      .slice(0, 5)
      .map((h) => `#${h}`)
      .join(" ");
    navigator.clipboard.writeText(`${entry.caption}\n\n${hashtags}`);
    toast.success("Caption copied!");
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <CalendarRange className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">AI Content Calendar</h1>
            <p className="text-sm text-muted-foreground">
              Generate a complete 30-day posting strategy tailored to your business
            </p>
          </div>
        </div>
      </div>

      {/* ── SETUP ── */}
      {step === "setup" && (
        <div className="space-y-6">
          {/* Platform selector */}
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

          {/* Start Date */}
          <div className="space-y-2">
            <Label>Start Date</Label>
            <Input
              type="date"
              value={startDate}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => setStartDate(e.target.value)}
              className="max-w-xs"
            />
          </div>

          {/* Save as Drafts toggle */}
          <button
            type="button"
            onClick={() => setSaveDrafts(!saveDrafts)}
            className={`flex items-center justify-between rounded-lg border p-3 w-full transition-all text-left ${
              saveDrafts
                ? "border-primary/50 bg-primary/10"
                : "border-border/50 hover:border-border"
            }`}
          >
            <div className="flex items-center gap-2">
              <BookmarkPlus
                className={`h-4 w-4 ${saveDrafts ? "text-primary" : "text-muted-foreground"}`}
              />
              <div>
                <p className="text-sm font-medium">Save as Drafts</p>
                <p className="text-xs text-muted-foreground">
                  Automatically save all 30 posts to your Calendar as drafts
                </p>
              </div>
            </div>
            <div
              className={`h-5 w-9 rounded-full border-2 relative transition-colors ${
                saveDrafts ? "bg-primary border-primary" : "bg-muted border-border"
              }`}
            >
              <div
                className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-transform ${
                  saveDrafts ? "translate-x-[18px]" : "translate-x-0.5"
                }`}
              />
            </div>
          </button>

          <Button
            className="w-full bg-gradient-purple-gold text-white hover:opacity-90 border-0 gap-2"
            size="lg"
            onClick={() => handleGenerate(saveDrafts)}
          >
            <CalendarRange className="h-4 w-4" />
            Generate 30-Day Calendar
          </Button>
        </div>
      )}

      {/* ── GENERATING ── */}
      {step === "generating" && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="relative mb-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
              <CalendarRange className="h-10 w-10 text-primary" />
            </div>
            <div className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary">
              <Loader2 className="h-3.5 w-3.5 text-white animate-spin" />
            </div>
          </div>
          <h2 className="text-xl font-bold mb-2">Crafting your 30-day calendar...</h2>
          <p className="text-muted-foreground max-w-sm">
            AI is generating unique posts for each day, tailored to your business.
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
          {/* Header row */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">30 posts generated</h2>
              <p className="text-sm text-muted-foreground">
                {PLATFORM_CONFIG[platform].label} · Starting {startDate}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-1"
                onClick={handleSaveDrafts}
                disabled={saving}
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <BookmarkPlus className="h-3.5 w-3.5" />
                )}
                Save as Drafts
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => { setStep("setup"); setSavedCount(0); }}
                className="gap-1 text-muted-foreground"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Start Over
              </Button>
            </div>
          </div>

          {savedCount > 0 && (
            <Card className="border-green-500/20 bg-green-500/5">
              <CardContent className="p-3 text-sm text-green-400">
                ✓ {savedCount} posts saved as drafts to your Calendar
              </CardContent>
            </Card>
          )}

          {/* Calendar entries */}
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {calendar.map((entry) => {
              const isExpanded = expandedDay === entry.day;
              return (
                <Card key={entry.day} className="border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      {/* Day badge */}
                      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-purple-gold text-xs font-bold text-white">
                        D{entry.day}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <CalendarDays className="h-3 w-3" />
                            {new Date(entry.date + "T12:00:00").toLocaleDateString("en-US", {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {entry.postTime}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-primary mb-1">{entry.topic}</p>
                        <p className="text-sm text-foreground line-clamp-3">{entry.caption}</p>

                        {/* Hashtags */}
                        <div className="flex flex-wrap gap-1 mt-2">
                          {entry.hashtags.slice(0, 5).map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center gap-0.5 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                            >
                              <Hash className="h-2.5 w-2.5" />
                              {tag}
                            </span>
                          ))}
                          {entry.hashtags.length > 5 && (
                            <span className="text-xs text-muted-foreground">
                              +{entry.hashtags.length - 5} more
                            </span>
                          )}
                        </div>

                        {/* Image prompt (expandable) */}
                        {isExpanded && (
                          <div className="mt-3 rounded-lg bg-muted/50 p-3">
                            <p className="text-xs font-medium flex items-center gap-1 mb-1">
                              <ImageIcon className="h-3 w-3" /> Image Prompt
                            </p>
                            <p className="text-xs text-muted-foreground">{entry.imagePrompt}</p>
                          </div>
                        )}
                        <button
                          onClick={() => setExpandedDay(isExpanded ? null : entry.day)}
                          className="mt-2 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="h-3 w-3" /> Hide image prompt
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-3 w-3" /> Show image prompt
                            </>
                          )}
                        </button>
                      </div>

                      {/* Copy button */}
                      <button
                        onClick={() => copyEntry(entry)}
                        className="flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-lg border border-border/50 hover:border-border hover:bg-muted/50 transition-all"
                      >
                        <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Save CTA bottom */}
          <div className="pt-2">
            <Button
              className="w-full bg-gradient-purple-gold text-white hover:opacity-90 border-0 gap-2"
              size="lg"
              onClick={handleSaveDrafts}
              disabled={saving}
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <BookmarkPlus className="h-4 w-4" />
              )}
              Save 30 Posts as Drafts
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
