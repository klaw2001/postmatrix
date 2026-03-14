"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight, ArrowLeft, Building2, Users, Mic, Upload, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { cn, INDUSTRIES, TONES } from "@/lib/utils";
import { toast } from "sonner";

const STEPS = [
  { id: 1, title: "Business Info", icon: Building2, description: "Tell us about your business" },
  { id: 2, title: "Your Audience", icon: Users, description: "Who are you talking to?" },
  { id: 3, title: "Brand Tone", icon: Mic, description: "How do you want to sound?" },
  { id: 4, title: "Finishing Up", icon: CheckCircle, description: "You're almost done!" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    industry: "",
    description: "",
    targetAudience: "",
    tone: "professional",
    logo: "",
  });

  const updateForm = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const canProceed = () => {
    switch (step) {
      case 1: return form.name.length > 0 && form.industry.length > 0;
      case 2: return true;
      case 3: return form.tone.length > 0;
      case 4: return true;
      default: return false;
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/business", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to create business");
      }

      toast.success("Business profile created! Welcome to PostMatrix.");
      router.push("/dashboard");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-0 left-1/2 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-primary/8 blur-[120px]" />
      </div>

      <div className="relative w-full max-w-2xl">
        {/* Logo */}
        <div className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-purple-gold">
            <Sparkles className="h-4.5 w-4.5 text-white" />
          </div>
          <span className="text-xl font-bold gradient-text">PostMatrix</span>
        </div>

        {/* Step indicators */}
        <div className="mb-8 flex items-center justify-center">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center">
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-all",
                  step === s.id
                    ? "bg-gradient-purple-gold text-white shadow-lg shadow-primary/30"
                    : step > s.id
                    ? "bg-primary/20 text-primary"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {step > s.id ? <CheckCircle className="h-4 w-4" /> : s.id}
              </div>
              {i < STEPS.length - 1 && (
                <div className={cn("mx-2 h-0.5 w-12 transition-all", step > s.id ? "bg-primary/50" : "bg-border")} />
              )}
            </div>
          ))}
        </div>

        <Card className="glass-card border-border/50">
          <CardContent className="p-8">
            {/* Step header */}
            <div className="mb-6 text-center">
              <h1 className="text-2xl font-bold">{STEPS[step - 1].title}</h1>
              <p className="text-muted-foreground mt-1">{STEPS[step - 1].description}</p>
            </div>

            {/* Step 1: Business Info */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Business Name *</Label>
                  <Input
                    id="name"
                    placeholder="e.g. Acme Corporation"
                    value={form.name}
                    onChange={(e) => updateForm("name", e.target.value)}
                    className="h-11"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="industry">Industry *</Label>
                  <select
                    id="industry"
                    value={form.industry}
                    onChange={(e) => updateForm("industry", e.target.value)}
                    className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">Select your industry...</option>
                    {INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>{ind}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="description">Business Description (optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="Briefly describe what your business does..."
                    value={form.description}
                    onChange={(e) => updateForm("description", e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
            )}

            {/* Step 2: Target Audience */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="audience">Target Audience</Label>
                  <Textarea
                    id="audience"
                    placeholder="e.g. Health-conscious millennials aged 25-35 who are interested in sustainable living and wellness products..."
                    value={form.targetAudience}
                    onChange={(e) => updateForm("targetAudience", e.target.value)}
                    rows={5}
                  />
                  <p className="text-xs text-muted-foreground">
                    The more detail you provide, the better your AI-generated content will be.
                  </p>
                </div>
                <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                  <p className="text-sm text-primary font-medium mb-1">Pro Tip</p>
                  <p className="text-xs text-muted-foreground">
                    Include demographics, interests, pain points, and aspirations. This helps our AI craft content that truly resonates.
                  </p>
                </div>
              </div>
            )}

            {/* Step 3: Brand Tone */}
            {step === 3 && (
              <div className="space-y-3">
                {TONES.map((tone) => (
                  <button
                    key={tone.value}
                    type="button"
                    onClick={() => updateForm("tone", tone.value)}
                    className={cn(
                      "w-full rounded-xl border-2 p-4 text-left transition-all hover:border-primary/50",
                      form.tone === tone.value
                        ? "border-primary bg-primary/10 shadow-md shadow-primary/10"
                        : "border-border/50 bg-card/50"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-sm">{tone.label}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{tone.description}</p>
                      </div>
                      {form.tone === tone.value && (
                        <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Step 4: Logo & Finish */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <Label htmlFor="logo">Logo URL (optional)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="logo"
                      placeholder="https://example.com/logo.png"
                      value={form.logo}
                      onChange={(e) => updateForm("logo", e.target.value)}
                      className="h-11"
                    />
                    <Button variant="outline" size="icon" className="h-11 w-11 flex-shrink-0">
                      <Upload className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Summary */}
                <div className="rounded-xl border border-border/50 bg-card/50 p-5 space-y-3">
                  <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Your Business Summary</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Name</span>
                      <span className="font-medium">{form.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Industry</span>
                      <span className="font-medium">{form.industry}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tone</span>
                      <span className="font-medium capitalize">{form.tone}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="mt-8 flex gap-3">
              {step > 1 && (
                <Button variant="outline" onClick={() => setStep(step - 1)} className="flex-1 gap-2">
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
              )}
              {step < 4 ? (
                <Button
                  onClick={() => setStep(step + 1)}
                  disabled={!canProceed()}
                  className="flex-1 gap-2 bg-gradient-purple-gold text-white hover:opacity-90 border-0"
                >
                  Continue <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="flex-1 gap-2 bg-gradient-purple-gold text-white hover:opacity-90 border-0"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  {isSubmitting ? "Setting up..." : "Launch PostMatrix"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
