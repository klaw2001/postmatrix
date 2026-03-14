"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Sparkles, Loader2, ImageIcon, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { generateContentSchema, type GenerateContentValues, type GenerateContentInput } from "@/lib/validations/generate";
import { CONTENT_TYPES } from "@/lib/utils";
import { PlatformIcon } from "@/components/shared/PlatformBadge";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const PLATFORMS = ["instagram", "facebook", "twitter", "linkedin"];

interface GeneratedContent {
  caption: string;
  hook: string;
  hashtags: string[];
  imagePrompt: string;
  imageUrl?: string;
  variations: string[];
  platform: string;
}

interface GenerateFormProps {
  onGenerated: (content: GeneratedContent) => void;
}

export function GenerateForm({ onGenerated }: GenerateFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<GenerateContentInput>({
    resolver: zodResolver(generateContentSchema),
    defaultValues: {
      platform: "instagram",
      contentType: "promotional",
      topic: "",
      additionalContext: "",
      generateImage: false,
    },
  });

  const selectedPlatform = watch("platform");
  const selectedType = watch("contentType");
  const generateImage = watch("generateImage");

  const generateMutation = useMutation({
    mutationFn: async (data: GenerateContentInput) => {
      const res = await fetch("/api/content/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Generation failed");
      }
      return res.json() as Promise<GeneratedContent>;
    },
    onSuccess: (data) => {
      onGenerated(data);
      toast.success("Content generated successfully!");
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Generate Content
        </CardTitle>
        <CardDescription>
          Describe your topic and let AI craft the perfect post
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit((data) => generateMutation.mutate(data))} className="space-y-5">
          {/* Platform */}
          <div className="space-y-2">
            <Label>Platform</Label>
            <div className="grid grid-cols-4 gap-2">
              {PLATFORMS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setValue("platform", p as GenerateContentInput["platform"])}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 transition-all",
                    selectedPlatform === p
                      ? "border-primary bg-primary/10"
                      : "border-border/50 hover:border-border"
                  )}
                >
                  <PlatformIcon platform={p} size="sm" />
                  <span className="text-xs capitalize font-medium">
                    {p === "twitter" ? "X" : p.charAt(0).toUpperCase() + p.slice(1)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Content Type */}
          <div className="space-y-2">
            <Label>Content Type</Label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CONTENT_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setValue("contentType", type.value as GenerateContentInput["contentType"])}
                  className={cn(
                    "rounded-lg border-2 p-2.5 text-left transition-all",
                    selectedType === type.value
                      ? "border-primary bg-primary/10"
                      : "border-border/50 hover:border-border"
                  )}
                >
                  <p className="text-xs font-semibold">{type.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{type.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Topic */}
          <div className="space-y-1.5">
            <Label htmlFor="topic">Topic / Theme *</Label>
            <Input
              id="topic"
              placeholder="e.g. Summer sale — 30% off all products"
              {...register("topic")}
              className={cn(errors.topic && "border-destructive")}
            />
            {errors.topic && (
              <p className="text-xs text-destructive">{errors.topic.message}</p>
            )}
          </div>

          {/* Additional context */}
          <div className="space-y-1.5">
            <Label htmlFor="context">
              Additional Context{" "}
              <span className="text-muted-foreground font-normal">(optional)</span>
            </Label>
            <Textarea
              id="context"
              placeholder="e.g. Include our website URL, mention the limited time offer..."
              {...register("additionalContext")}
              rows={2}
            />
          </div>

          {/* Generate image toggle */}
          <button
            type="button"
            onClick={() => setValue("generateImage", !generateImage)}
            className={cn(
              "flex items-center justify-between rounded-lg border p-3 w-full transition-all text-left",
              generateImage
                ? "border-primary/50 bg-primary/10"
                : "border-border/50 hover:border-border"
            )}
          >
            <div className="flex items-center gap-2">
              <ImageIcon className={cn("h-4 w-4", generateImage ? "text-primary" : "text-muted-foreground")} />
              <div>
                <p className="text-sm font-medium">Generate AI Image</p>
                <p className="text-xs text-muted-foreground">Create a matching image with kie.ai</p>
              </div>
            </div>
            <div className={cn(
              "h-5 w-9 rounded-full border-2 relative transition-colors",
              generateImage ? "bg-primary border-primary" : "bg-muted border-border"
            )}>
              <div className={cn(
                "absolute top-0.5 h-3 w-3 rounded-full bg-white transition-transform",
                generateImage ? "translate-x-[18px]" : "translate-x-0.5"
              )} />
            </div>
          </button>

          {generateImage && (
            <Alert className="border-yellow-400/30 bg-yellow-400/5">
              <AlertCircle className="h-4 w-4 text-yellow-400" />
              <AlertDescription className="text-xs text-muted-foreground">
                Image generation may take 15–30 seconds additional time.
              </AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            disabled={generateMutation.isPending}
            className="w-full gap-2 bg-gradient-purple-gold text-white hover:opacity-90 border-0"
          >
            {generateMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {generateImage ? "Generating content & image..." : "Generating..."}
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate with AI
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
