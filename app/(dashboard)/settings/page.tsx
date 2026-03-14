"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import {
  Settings,
  User,
  Building2,
  Bell,
  Key,
  Trash2,
  Save,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { INDUSTRIES, TONES } from "@/lib/utils";

interface Business {
  id: string;
  name: string;
  industry: string;
  description?: string;
  targetAudience?: string;
  tone: string;
  logo?: string;
}

export default function SettingsPage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  const { data: business } = useQuery({
    queryKey: ["business"],
    queryFn: async () => {
      const res = await fetch("/api/business");
      return res.json() as Promise<Business>;
    },
  });

  const [businessForm, setBusinessForm] = useState({
    name: business?.name ?? "",
    industry: business?.industry ?? "",
    description: business?.description ?? "",
    targetAudience: business?.targetAudience ?? "",
    tone: business?.tone ?? "professional",
    logo: business?.logo ?? "",
  });

  // Sync form when business loads
  useState(() => {
    if (business) {
      setBusinessForm({
        name: business.name ?? "",
        industry: business.industry ?? "",
        description: business.description ?? "",
        targetAudience: business.targetAudience ?? "",
        tone: business.tone ?? "professional",
        logo: business.logo ?? "",
      });
    }
  });

  const updateBusinessMutation = useMutation({
    mutationFn: async (data: typeof businessForm) => {
      const res = await fetch("/api/business", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Update failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Business updated successfully");
      queryClient.invalidateQueries({ queryKey: ["business"] });
    },
    onError: () => toast.error("Failed to update business"),
  });

  const ENV_VARS = [
    { key: "OPENAI_API_KEY", label: "OpenAI API Key", description: "Required for AI content generation" },
    { key: "KIE_AI_API_KEY", label: "kie.ai API Key", description: "Required for AI image generation" },
    { key: "DATABASE_URL", label: "Database URL", description: "PostgreSQL connection string" },
    { key: "UPSTASH_REDIS_REST_URL", label: "Upstash Redis URL", description: "Required for post scheduling queue" },
  ];

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Settings className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-bold">Settings</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Manage your account, business profile, and integrations
        </p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="profile" className="gap-1.5 text-xs">
            <User className="h-3.5 w-3.5" /> Profile
          </TabsTrigger>
          <TabsTrigger value="business" className="gap-1.5 text-xs">
            <Building2 className="h-3.5 w-3.5" /> Business
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-1.5 text-xs">
            <Bell className="h-3.5 w-3.5" /> Notifications
          </TabsTrigger>
          <TabsTrigger value="api" className="gap-1.5 text-xs">
            <Key className="h-3.5 w-3.5" /> API Keys
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Your personal account details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Name</Label>
                <Input value={session?.user?.name ?? ""} readOnly className="opacity-60" />
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input value={session?.user?.email ?? ""} readOnly className="opacity-60" />
              </div>
              <p className="text-xs text-muted-foreground">
                Profile details are managed through your OAuth provider (Google).
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Business Tab */}
        <TabsContent value="business">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>Business Profile</CardTitle>
              <CardDescription>Update your business information used for AI generation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Business Name</Label>
                  <Input
                    value={business?.name ?? businessForm.name}
                    onChange={(e) => setBusinessForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Industry</Label>
                  <select
                    value={business?.industry ?? businessForm.industry}
                    onChange={(e) => setBusinessForm((p) => ({ ...p, industry: e.target.value }))}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>{ind}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Description</Label>
                <Textarea
                  value={business?.description ?? businessForm.description}
                  onChange={(e) => setBusinessForm((p) => ({ ...p, description: e.target.value }))}
                  rows={3}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Target Audience</Label>
                <Textarea
                  value={business?.targetAudience ?? businessForm.targetAudience}
                  onChange={(e) => setBusinessForm((p) => ({ ...p, targetAudience: e.target.value }))}
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label>Brand Tone</Label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                  {TONES.map((tone) => (
                    <button
                      key={tone.value}
                      type="button"
                      onClick={() => setBusinessForm((p) => ({ ...p, tone: tone.value }))}
                      className={`rounded-lg border-2 p-2 text-xs font-medium transition-all ${
                        (business?.tone ?? businessForm.tone) === tone.value
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border/50 text-muted-foreground hover:border-border"
                      }`}
                    >
                      {tone.label}
                    </button>
                  ))}
                </div>
              </div>
              <Button
                onClick={() => updateBusinessMutation.mutate(businessForm)}
                disabled={updateBusinessMutation.isPending}
                className="gap-2 bg-gradient-purple-gold text-white hover:opacity-90 border-0"
              >
                {updateBusinessMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Choose when you want to be notified</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Post published", description: "When a scheduled post is published" },
                { label: "Post failed", description: "When a post fails to publish" },
                { label: "Weekly report", description: "Summary of your weekly performance" },
                { label: "New features", description: "Updates about new PostMatrix features" },
              ].map((pref) => (
                <div key={pref.label} className="flex items-center justify-between py-1">
                  <div>
                    <p className="text-sm font-medium">{pref.label}</p>
                    <p className="text-xs text-muted-foreground">{pref.description}</p>
                  </div>
                  <Switch defaultChecked={pref.label !== "New features"} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* API Keys Tab */}
        <TabsContent value="api">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>API Configuration</CardTitle>
              <CardDescription>
                These keys are configured via environment variables in your deployment
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {ENV_VARS.map((envVar) => (
                <div key={envVar.key} className="rounded-lg border border-border/50 p-3">
                  <div className="flex items-center justify-between mb-1">
                    <code className="text-xs font-mono text-primary">{envVar.key}</code>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                      Set in .env.local
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{envVar.description}</p>
                </div>
              ))}
              <p className="text-xs text-muted-foreground">
                Edit your <code className="text-primary">.env.local</code> file to configure these keys.
                See <code className="text-primary">.env.example</code> for all available options.
              </p>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-destructive/30 mt-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-4 w-4" />
                Danger Zone
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Separator className="border-destructive/20" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Delete Account</p>
                  <p className="text-xs text-muted-foreground">Permanently delete your account and all data</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 border-destructive/50 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                  onClick={() => toast.error("Account deletion is disabled in this demo")}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
