"use client";

import { useState } from "react";
import {
  Bot,
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  Play,
  Pause,
  X,
  ChevronRight,
  CalendarDays,
  Clock,
  Zap,
  CheckCircle,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

type Platform = "instagram" | "facebook" | "twitter" | "linkedin";
type DurationDays = 7 | 14 | 30;

interface GeneratedPost {
  day: number;
  caption: string;
  scheduledFor: string;
}

interface Campaign {
  id: string;
  name: string;
  platform: Platform;
  topic: string;
  durationDays: number;
  scheduleTime: string;
  status: string;
  startDate: string;
  postCount: number;
  posts: { id: string; status: string; scheduledFor: string; publishedAt: string | null }[];
}

const PLATFORM_CONFIG = {
  instagram: { label: "Instagram", icon: Instagram, color: "text-pink-400", bg: "bg-pink-500/10" },
  facebook: { label: "Facebook", icon: Facebook, color: "text-blue-400", bg: "bg-blue-500/10" },
  twitter: { label: "X / Twitter", icon: Twitter, color: "text-sky-400", bg: "bg-sky-500/10" },
  linkedin: { label: "LinkedIn", icon: Linkedin, color: "text-blue-300", bg: "bg-blue-700/10" },
};

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  active: { label: "Active", className: "bg-green-500/10 text-green-400 border-green-500/20" },
  paused: { label: "Paused", className: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" },
  completed: { label: "Completed", className: "bg-primary/10 text-primary border-primary/20" },
  cancelled: { label: "Cancelled", className: "bg-muted text-muted-foreground" },
};

type Step = "setup" | "generating" | "review";

export default function AutopilotPage() {
  const [activeTab, setActiveTab] = useState("new");

  // Setup form state
  const [platform, setPlatform] = useState<Platform>("instagram");
  const [duration, setDuration] = useState<DurationDays>(7);
  const [topic, setTopic] = useState("");
  const [additionalContext, setAdditionalContext] = useState("");
  const [scheduleTime, setScheduleTime] = useState("09:00");
  const [campaignName, setCampaignName] = useState("");
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  });

  // Wizard state
  const [step, setStep] = useState<Step>("setup");
  const [generatedPosts, setGeneratedPosts] = useState<GeneratedPost[]>([]);
  const [createdCampaignId, setCreatedCampaignId] = useState<string | null>(null);

  // Campaigns list state
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [campaignsLoaded, setCampaignsLoaded] = useState(false);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  async function loadCampaigns() {
    try {
      const res = await fetch("/api/content/campaigns");
      const data = await res.json();
      setCampaigns(data.campaigns ?? []);
      setCampaignsLoaded(true);
    } catch {
      toast.error("Failed to load campaigns");
    }
  }

  async function handleGenerate() {
    if (!topic.trim()) return toast.error("Please enter a topic");
    if (!campaignName.trim()) return toast.error("Please enter a campaign name");

    setStep("generating");

    try {
      const res = await fetch("/api/content/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: campaignName,
          platform,
          topic,
          additionalContext: additionalContext || undefined,
          durationDays: duration,
          scheduleTime,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          startDate: new Date(startDate + "T" + scheduleTime + ":00").toISOString(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Generation failed");
      }

      setGeneratedPosts(data.posts);
      setCreatedCampaignId(data.campaignId);
      setStep("review");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Generation failed");
      setStep("setup");
    }
  }

  function handleLaunch() {
    toast.success(`Autopilot launched! ${duration} posts scheduled.`);
    setStep("setup");
    setTopic("");
    setAdditionalContext("");
    setCampaignName("");
    setGeneratedPosts([]);
    setCreatedCampaignId(null);
    setActiveTab("campaigns");
    setCampaignsLoaded(false);
  }

  async function handleCampaignAction(campaignId: string, action: "pause" | "resume" | "cancel") {
    setLoadingAction(campaignId + action);
    try {
      const res = await fetch(`/api/content/campaigns/${campaignId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) throw new Error("Action failed");
      toast.success(`Campaign ${action}d successfully`);
      setCampaignsLoaded(false);
      await loadCampaigns();
    } catch {
      toast.error("Action failed");
    } finally {
      setLoadingAction(null);
    }
  }

  const PlatformIcon = PLATFORM_CONFIG[platform].icon;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Bot className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Autopilot</h1>
            <p className="text-sm text-muted-foreground">
              Generate and schedule a full content campaign — set it and forget it.
            </p>
          </div>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(v) => {
          setActiveTab(v);
          if (v === "campaigns" && !campaignsLoaded) loadCampaigns();
        }}
      >
        <TabsList className="mb-6">
          <TabsTrigger value="new">New Campaign</TabsTrigger>
          <TabsTrigger value="campaigns">My Campaigns</TabsTrigger>
        </TabsList>

        {/* ── NEW CAMPAIGN TAB ── */}
        <TabsContent value="new">
          {step === "setup" && (
            <div className="space-y-6">
              {/* Campaign name */}
              <div className="space-y-2">
                <Label>Campaign Name</Label>
                <Input
                  placeholder="e.g. March Product Launch"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                />
              </div>

              {/* Platform selector */}
              <div className="space-y-2">
                <Label>Platform</Label>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {(Object.keys(PLATFORM_CONFIG) as Platform[]).map((p) => {
                    const cfg = PLATFORM_CONFIG[p];
                    const Icon = cfg.icon;
                    return (
                      <button
                        key={p}
                        onClick={() => setPlatform(p)}
                        className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-all ${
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

              {/* Duration */}
              <div className="space-y-2">
                <Label>Duration</Label>
                <div className="flex gap-3">
                  {([7, 14, 30] as DurationDays[]).map((d) => (
                    <button
                      key={d}
                      onClick={() => setDuration(d)}
                      className={`flex-1 rounded-xl border py-3 text-sm font-semibold transition-all ${
                        duration === d
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border/50 text-muted-foreground hover:border-border hover:text-foreground"
                      }`}
                    >
                      {d} Days
                    </button>
                  ))}
                </div>
              </div>

              {/* Topic */}
              <div className="space-y-2">
                <Label>Topic / Theme</Label>
                <Input
                  placeholder="e.g. Healthy eating tips for busy professionals"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>

              {/* Additional context */}
              <div className="space-y-2">
                <Label>
                  Additional Context{" "}
                  <span className="text-muted-foreground font-normal">(optional)</span>
                </Label>
                <Textarea
                  placeholder="Promotions, tone notes, specific angles to cover..."
                  rows={3}
                  value={additionalContext}
                  onChange={(e) => setAdditionalContext(e.target.value)}
                />
              </div>

              {/* Schedule */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input
                    type="date"
                    value={startDate}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Daily Post Time</Label>
                  <Input
                    type="time"
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                  />
                </div>
              </div>

              {/* Summary card */}
              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Zap className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">Campaign Summary</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div>
                      <p className="text-2xl font-bold gradient-text">{duration}</p>
                      <p className="text-xs text-muted-foreground">posts</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold gradient-text">{scheduleTime}</p>
                      <p className="text-xs text-muted-foreground">daily</p>
                    </div>
                    <div>
                      <div className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full ${PLATFORM_CONFIG[platform].bg}`}>
                        <PlatformIcon className={`h-3.5 w-3.5 ${PLATFORM_CONFIG[platform].color}`} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{PLATFORM_CONFIG[platform].label}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Button
                className="w-full bg-gradient-purple-gold text-white hover:opacity-90 border-0 gap-2"
                size="lg"
                onClick={handleGenerate}
                disabled={!topic.trim() || !campaignName.trim()}
              >
                <Bot className="h-4 w-4" />
                Generate {duration} Posts with AI
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}

          {step === "generating" && (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="relative mb-6">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
                  <Bot className="h-10 w-10 text-primary" />
                </div>
                <div className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary">
                  <Loader2 className="h-3.5 w-3.5 text-white animate-spin" />
                </div>
              </div>
              <h2 className="text-xl font-bold mb-2">AI is crafting your posts...</h2>
              <p className="text-muted-foreground max-w-sm">
                Generating {duration} unique, on-brand posts for {PLATFORM_CONFIG[platform].label}. This takes about {Math.round(duration * 2)} seconds.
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

          {step === "review" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Review Your Campaign</h2>
                  <p className="text-sm text-muted-foreground">
                    {duration} posts ready to schedule · {scheduleTime} daily
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setStep("setup")}
                  className="gap-1 text-muted-foreground"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Start Over
                </Button>
              </div>

              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {generatedPosts.map((post) => (
                  <Card key={post.day} className="border-border/50">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                          D{post.day}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <CalendarDays className="h-3 w-3" />
                              {new Date(post.scheduledFor).toLocaleDateString("en-US", {
                                weekday: "short",
                                month: "short",
                                day: "numeric",
                              })}
                            </span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {scheduleTime}
                            </span>
                          </div>
                          <p className="text-sm text-foreground line-clamp-2">{post.caption}</p>
                        </div>
                        <CheckCircle className="h-4 w-4 text-green-400 flex-shrink-0 mt-0.5" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="pt-2">
                <Button
                  className="w-full bg-gradient-purple-gold text-white hover:opacity-90 border-0 gap-2"
                  size="lg"
                  onClick={handleLaunch}
                >
                  <Zap className="h-4 w-4" />
                  Launch Autopilot — {duration} Posts Scheduled
                </Button>
                <p className="text-center text-xs text-muted-foreground mt-2">
                  Posts will publish automatically at {scheduleTime} every day
                </p>
              </div>
            </div>
          )}
        </TabsContent>

        {/* ── MY CAMPAIGNS TAB ── */}
        <TabsContent value="campaigns">
          {!campaignsLoaded ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : campaigns.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted mb-4">
                <Bot className="h-7 w-7 text-muted-foreground" />
              </div>
              <p className="font-medium mb-1">No campaigns yet</p>
              <p className="text-sm text-muted-foreground mb-4">
                Create your first autopilot campaign to start posting on autopilot.
              </p>
              <Button size="sm" onClick={() => setActiveTab("new")}>
                Create Campaign
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {campaigns.map((campaign) => {
                const cfg = PLATFORM_CONFIG[campaign.platform as Platform];
                const Icon = cfg?.icon ?? Bot;
                const published = campaign.posts.filter((p) => p.status === "published").length;
                const total = campaign.postCount;
                const progress = Math.round((published / total) * 100);
                const statusInfo = STATUS_BADGE[campaign.status] ?? STATUS_BADGE.active;

                return (
                  <Card key={campaign.id} className="border-border/50">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${cfg?.bg}`}>
                            <Icon className={`h-5 w-5 ${cfg?.color}`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-0.5">
                              <p className="font-semibold text-sm">{campaign.name}</p>
                              <Badge className={`text-xs ${statusInfo.className}`}>
                                {statusInfo.label}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-1 max-w-xs">
                              {campaign.topic}
                            </p>
                            <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <CalendarDays className="h-3 w-3" />
                                {new Date(campaign.startDate).toLocaleDateString()}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {campaign.scheduleTime} daily
                              </span>
                              <span>{campaign.durationDays} days</span>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 flex-shrink-0">
                          {campaign.status === "active" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1 text-xs"
                              disabled={loadingAction === campaign.id + "pause"}
                              onClick={() => handleCampaignAction(campaign.id, "pause")}
                            >
                              {loadingAction === campaign.id + "pause" ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Pause className="h-3 w-3" />
                              )}
                              Pause
                            </Button>
                          )}
                          {campaign.status === "paused" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1 text-xs"
                              disabled={loadingAction === campaign.id + "resume"}
                              onClick={() => handleCampaignAction(campaign.id, "resume")}
                            >
                              {loadingAction === campaign.id + "resume" ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Play className="h-3 w-3" />
                              )}
                              Resume
                            </Button>
                          )}
                          {(campaign.status === "active" || campaign.status === "paused") && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="gap-1 text-xs text-muted-foreground hover:text-destructive"
                              disabled={loadingAction === campaign.id + "cancel"}
                              onClick={() => handleCampaignAction(campaign.id, "cancel")}
                            >
                              {loadingAction === campaign.id + "cancel" ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <X className="h-3 w-3" />
                              )}
                              Cancel
                            </Button>
                          )}
                        </div>
                      </div>

                      {/* Progress bar */}
                      <div className="mt-4">
                        <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                          <span>{published} / {total} posts published</span>
                          <span>{progress}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-secondary">
                          <div
                            className="h-full rounded-full bg-gradient-purple-gold transition-all"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
