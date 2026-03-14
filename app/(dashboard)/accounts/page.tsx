"use client";

import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import {
  Share2,
  CheckCircle2,
  XCircle,
  Loader2,
  ExternalLink,
  Trash2,
} from "lucide-react";
import { Instagram, Facebook, Twitter, Linkedin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { format } from "date-fns";
import { cn, PLATFORM_COLORS } from "@/lib/utils";

const PLATFORMS = [
  {
    id: "instagram",
    name: "Instagram",
    description: "Post photos and reels to your Instagram business account",
    icon: Instagram,
    features: ["Feed posts", "Image content", "Hashtags"],
  },
  {
    id: "facebook",
    name: "Facebook",
    description: "Share content to your Facebook pages",
    icon: Facebook,
    features: ["Page posts", "Images & text", "Link sharing"],
  },
  {
    id: "twitter",
    name: "X / Twitter",
    description: "Tweet to your X/Twitter profile",
    icon: Twitter,
    features: ["Tweets", "Media uploads", "Thread support"],
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    description: "Share professional content to LinkedIn",
    icon: Linkedin,
    features: ["Professional posts", "Articles", "Company pages"],
  },
];

interface SocialAccount {
  id: string;
  platform: string;
  username?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function AccountsPage() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["business"],
    queryFn: async () => {
      const res = await fetch("/api/business");
      return res.json() as Promise<{ socialAccounts: SocialAccount[] }>;
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async (platform: string) => {
      const res = await fetch(`/api/social/disconnect?platform=${platform}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to disconnect");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["business"] });
      toast.success("Account disconnected");
    },
    onError: () => toast.error("Failed to disconnect account"),
  });

  useEffect(() => {
    const connected = searchParams.get("connected");
    const error = searchParams.get("error");
    if (connected) {
      toast.success(`${connected} connected successfully!`);
      queryClient.invalidateQueries({ queryKey: ["business"] });
    }
    if (error) {
      toast.error(`Connection failed: ${error.replace(/_/g, " ")}`);
    }
  }, [searchParams, queryClient]);

  const connectedAccounts = data?.socialAccounts ?? [];
  const getAccount = (platform: string) =>
    connectedAccounts.find((a) => a.platform === platform);

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Share2 className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-bold">Social Accounts</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Connect your social media accounts to enable publishing
        </p>
      </div>

      {/* Connected summary */}
      <div className="flex items-center gap-3 rounded-lg border border-border/50 bg-card/50 px-4 py-3">
        <CheckCircle2 className="h-4 w-4 text-green-400" />
        <span className="text-sm">
          <span className="font-semibold">{connectedAccounts.filter((a) => a.isActive).length}</span>
          {" of "}
          <span className="font-semibold">{PLATFORMS.length}</span>
          {" platforms connected"}
        </span>
      </div>

      {/* Platform cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        {PLATFORMS.map((platform) => {
          const account = getAccount(platform.id);
          const colors = PLATFORM_COLORS[platform.id];
          const Icon = platform.icon;

          return (
            <Card
              key={platform.id}
              className={cn(
                "border-border/50 transition-all",
                account?.isActive && "border-primary/20 shadow-sm shadow-primary/5"
              )}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "flex h-11 w-11 items-center justify-center rounded-xl",
                        colors?.bg ?? "bg-muted"
                      )}
                    >
                      <Icon className={cn("h-5 w-5", colors?.text ?? "text-foreground")} />
                    </div>
                    <div>
                      <CardTitle className="text-base">{platform.name}</CardTitle>
                      {account?.username && (
                        <p className="text-xs text-muted-foreground">@{account.username}</p>
                      )}
                    </div>
                  </div>
                  {account?.isActive ? (
                    <Badge className="bg-green-400/10 text-green-400 border-green-400/30 gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Connected
                    </Badge>
                  ) : (
                    <Badge className="bg-muted text-muted-foreground border-border gap-1">
                      <XCircle className="h-3 w-3" />
                      Not connected
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <CardDescription className="text-xs">{platform.description}</CardDescription>

                <div className="flex flex-wrap gap-1">
                  {platform.features.map((f) => (
                    <Badge key={f} variant="secondary" className="text-xs bg-secondary/60">
                      {f}
                    </Badge>
                  ))}
                </div>

                {account?.isActive && (
                  <p className="text-xs text-muted-foreground">
                    Connected {format(new Date(account.updatedAt), "MMM d, yyyy")}
                  </p>
                )}

                <div className="flex gap-2 pt-1">
                  {account?.isActive ? (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 gap-1.5 text-xs"
                        onClick={() =>
                          window.location.href = `/api/social/connect/${platform.id}`
                        }
                      >
                        <ExternalLink className="h-3 w-3" />
                        Reconnect
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5 text-xs text-destructive hover:text-destructive hover:border-destructive/50"
                        onClick={() => disconnectMutation.mutate(platform.id)}
                        disabled={disconnectMutation.isPending}
                      >
                        {disconnectMutation.isPending ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Trash2 className="h-3 w-3" />
                        )}
                        Disconnect
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="sm"
                      className={cn(
                        "flex-1 gap-1.5 text-white border-0",
                        `bg-gradient-to-r ${colors?.gradient ?? "from-primary to-primary"} hover:opacity-90`
                      )}
                      onClick={() =>
                        window.location.href = `/api/social/connect/${platform.id}`
                      }
                      disabled={isLoading}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      Connect {platform.name}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* TikTok coming soon */}
      <Card className="border-border/30 opacity-60">
        <CardContent className="flex items-center gap-4 p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted">
            <span className="text-xl">🎵</span>
          </div>
          <div className="flex-1">
            <p className="font-medium text-sm">TikTok</p>
            <p className="text-xs text-muted-foreground">Coming soon — TikTok integration in development</p>
          </div>
          <Badge variant="secondary" className="text-xs">Coming Soon</Badge>
        </CardContent>
      </Card>
    </div>
  );
}
