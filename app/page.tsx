import Link from "next/link";
import Image from "next/image";
import {
  Sparkles,
  Calendar,
  BarChart3,
  Zap,
  Shield,
  Globe,
  ArrowRight,
  CheckCircle,
  Instagram,
  Linkedin,
  Twitter,
  Facebook,
  Star,
  Bot,
  Clock,
  TrendingUp,
  Users,
  XCircle,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: Sparkles,
    title: "AI Content Generation",
    description:
      "Generate platform-optimized captions, hooks, and hashtags with GPT-4o. Every post tailored to your brand voice.",
  },
  {
    icon: Bot,
    title: "30-Day Autopilot",
    description:
      "Generate a full month of content in minutes. Set a schedule, flip the switch, and let PostMatrix post every day.",
  },
  {
    icon: Calendar,
    title: "Visual Content Calendar",
    description:
      "Drag-and-drop scheduling across all platforms. See your entire content strategy at a glance.",
  },
  {
    icon: Zap,
    title: "Auto-Publishing",
    description:
      "Schedule once and forget. PostMatrix publishes at the perfect time, every time.",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description:
      "Track engagement, reach, and performance across all platforms in one unified dashboard.",
  },
  {
    icon: Globe,
    title: "Multi-Platform",
    description:
      "Instagram, Facebook, X/Twitter, and LinkedIn — managed from a single interface.",
  },
  {
    icon: Shield,
    title: "Enterprise Security",
    description:
      "Your data and social credentials are encrypted and protected with industry-standard security.",
  },
  {
    icon: TrendingUp,
    title: "Smart Scheduling",
    description:
      "AI recommends the best posting times based on your audience's activity patterns.",
  },
];

const steps = [
  {
    number: "01",
    title: "Connect Your Accounts",
    description: "Link your Instagram, Facebook, X, and LinkedIn in minutes with secure OAuth.",
  },
  {
    number: "02",
    title: "Generate with AI",
    description: "Describe your topic, select your platform, and let GPT-4o craft the perfect post.",
  },
  {
    number: "03",
    title: "Schedule & Publish",
    description: "Pick a time or publish instantly. PostMatrix handles the rest automatically.",
  },
];

const plans = [
  {
    name: "Starter",
    price: "$0",
    period: "forever",
    description: "Perfect for getting started",
    features: ["3 social accounts", "20 AI-generated posts/mo", "Basic analytics", "Content calendar"],
    cta: "Get Started Free",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$29",
    period: "per month",
    description: "For growing businesses",
    features: [
      "10 social accounts",
      "Unlimited AI posts",
      "Autopilot campaigns (7/14/30 days)",
      "Advanced analytics",
      "AI image generation",
      "Priority support",
      "Custom templates",
    ],
    cta: "Start Free Trial",
    highlighted: true,
  },
  {
    name: "Agency",
    price: "$99",
    period: "per month",
    description: "For agencies & teams",
    features: [
      "Unlimited accounts",
      "Unlimited everything",
      "White-label reports",
      "Team collaboration",
      "API access",
      "Dedicated support",
    ],
    cta: "Contact Sales",
    highlighted: false,
  },
];

const testimonials = [
  {
    quote:
      "PostMatrix cut my content creation time by 80%. I can focus on strategy while AI handles the writing.",
    author: "Sarah Chen",
    role: "Marketing Director, TechCorp",
    rating: 5,
    avatar: "https://img.freepik.com/free-photo/portrait-young-businesswoman_23-2148178429.jpg",
  },
  {
    quote:
      "The AI understands our brand voice perfectly. Every post feels authentically ours but 10x faster.",
    author: "Marcus Johnson",
    role: "Founder, StyleBrand",
    rating: 5,
    avatar: "https://img.freepik.com/free-photo/handsome-confident-smiling-man_176420-18663.jpg",
  },
  {
    quote:
      "Managing 5 client accounts used to take 20 hours a week. Now it takes 4. PostMatrix is a game-changer.",
    author: "Lisa Park",
    role: "Social Media Agency Owner",
    rating: 5,
    avatar: "https://img.freepik.com/free-photo/confident-attractive-caucasian-girl_176420-12897.jpg",
  },
];

const stats = [
  { value: "50K+", label: "Marketers" },
  { value: "10M+", label: "Posts Generated" },
  { value: "20 hrs", label: "Saved per Week" },
  { value: "4", label: "Platforms Supported" },
];

const comparisonRows = [
  { without: "Write each post manually (30+ min each)", with: "AI generates in seconds" },
  { without: "Scattered, multi-app scheduling", with: "Unified drag-drop calendar" },
  { without: "Miss posting days when busy", with: "Autopilot never misses" },
  { without: "Log in to each platform separately", with: "One dashboard for all" },
  { without: "Guessing what content works", with: "Analytics-backed insights" },
];

const platformDetails = [
  {
    name: "Instagram",
    icon: Instagram,
    color: "text-pink-400",
    bg: "bg-pink-500/10",
    border: "border-pink-500/20",
    bullets: ["Emoji-rich captions", "10–15 targeted hashtags", "Story & Reel copy", "Optimal image prompts"],
  },
  {
    name: "Facebook",
    icon: Facebook,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
    bullets: ["Conversational posts", "Link preview copy", "Event announcements", "Audience-specific tone"],
  },
  {
    name: "X / Twitter",
    icon: Twitter,
    color: "text-sky-400",
    bg: "bg-sky-500/10",
    border: "border-sky-500/20",
    bullets: ["280-char punchy tweets", "Thread starters", "Trending hashtags", "Viral hook writing"],
  },
  {
    name: "LinkedIn",
    icon: Linkedin,
    color: "text-blue-300",
    bg: "bg-blue-700/10",
    border: "border-blue-700/20",
    bullets: ["Thought leadership posts", "Professional tone", "Industry insights", "CTA-driven content"],
  },
];

const faqs = [
  {
    q: "Do I need to know anything about AI?",
    a: "Not at all. Just describe your topic in plain English and PostMatrix handles the rest.",
  },
  {
    q: "Will posts sound like my brand?",
    a: "Yes. During onboarding you define your brand tone and audience. Every generated post adapts to that profile.",
  },
  {
    q: "Can I edit posts before they go live?",
    a: "Absolutely. All generated posts are saved as drafts you can review, edit, or discard before scheduling.",
  },
  {
    q: "What is the Autopilot feature?",
    a: "Autopilot lets you generate 7, 14, or 30 days of content in one go. Set a daily posting time and the system publishes automatically every day — no manual action needed.",
  },
  {
    q: "Is my data safe?",
    a: "Yes. Social credentials are encrypted at rest and in transit. We never share your data with third parties.",
  },
  {
    q: "What happens after my free trial?",
    a: "You automatically move to the free Starter plan. No charges unless you choose to upgrade.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-purple-gold">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">PostMatrix</span>
            </div>
            <div className="hidden items-center gap-8 md:flex">
              <Link href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Features
              </Link>
              <Link href="#autopilot" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Autopilot
              </Link>
              <Link href="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                How It Works
              </Link>
              <Link href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Pricing
              </Link>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" size="sm">Sign In</Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="bg-gradient-purple-gold text-white hover:opacity-90 border-0">
                  Start Free
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]" />
          <div className="absolute top-20 right-1/4 h-[300px] w-[300px] rounded-full bg-gold/5 blur-[80px]" />
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          <Badge className="mb-6 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
            <Sparkles className="mr-1 h-3 w-3" /> Powered by GPT-4o + AI Image Generation
          </Badge>
          <h1 className="mb-6 text-5xl font-bold tracking-tight sm:text-7xl">
            <span className="gradient-text">AI-Powered</span>
            <br />
            Social Media on Autopilot
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground sm:text-xl">
            Generate, schedule, and publish stunning content across Instagram, Facebook, X, and
            LinkedIn — all from one intelligent platform. Save 20+ hours per week.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/register">
              <Button size="lg" className="bg-gradient-purple-gold text-white hover:opacity-90 border-0 gap-2 text-base px-8">
                Start for Free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="#how-it-works">
              <Button size="lg" variant="outline" className="gap-2 text-base px-8">
                See How It Works
              </Button>
            </Link>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            No credit card required · 14-day Pro trial
          </p>

          {/* Platform icons */}
          <div className="mt-12 flex items-center justify-center gap-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-500/10 text-pink-400">
              <Instagram className="h-5 w-5" />
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/10 text-blue-400">
              <Facebook className="h-5 w-5" />
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500/10 text-sky-400">
              <Twitter className="h-5 w-5" />
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-700/10 text-blue-300">
              <Linkedin className="h-5 w-5" />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="border-y border-border/40 bg-card/30 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-bold gradient-text sm:text-4xl">{stat.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Preview */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Your entire social media,{" "}
              <span className="gradient-text">beautifully managed</span>
            </h2>
            <p className="mt-3 text-muted-foreground">
              One dashboard. All platforms. Zero chaos.
            </p>
          </div>
          <div className="relative overflow-hidden rounded-2xl border border-border/50 shadow-2xl shadow-primary/10">
            {/* Browser chrome */}
            <div className="flex items-center gap-2 border-b border-border/50 bg-card/80 px-4 py-3">
              <div className="flex gap-1.5">
                <div className="h-3 w-3 rounded-full bg-red-500/60" />
                <div className="h-3 w-3 rounded-full bg-yellow-500/60" />
                <div className="h-3 w-3 rounded-full bg-green-500/60" />
              </div>
              <div className="mx-auto flex h-6 items-center rounded-md bg-secondary px-3 text-xs text-muted-foreground">
                app.postmatrix.io/dashboard
              </div>
            </div>
            <div className="relative aspect-[16/9] bg-card/50">
              <Image
                src="https://img.freepik.com/free-photo/social-media-marketing-concept-marketing-with-smartphone_23-2150063134.jpg"
                alt="PostMatrix dashboard — social media management"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 1024px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">Features</Badge>
            <h2 className="text-3xl font-bold sm:text-5xl">
              Everything you need to{" "}
              <span className="gradient-text">dominate social media</span>
            </h2>
            <p className="mt-4 text-muted-foreground">
              A complete toolkit built for modern marketers and businesses.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.title} className="glass-card border-border/50 transition-all duration-300 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
                <CardContent className="p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="mb-2 text-base font-semibold">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Autopilot Feature Highlight */}
      <section id="autopilot" className="bg-card/30 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
                <Bot className="mr-1 h-3 w-3" /> New Feature
              </Badge>
              <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
                Generate a full month of content{" "}
                <span className="gradient-text">in one click</span>
              </h2>
              <p className="mb-6 text-muted-foreground">
                With Autopilot, describe your topic once and PostMatrix generates 7, 14, or 30 days of unique posts. Set a daily time and watch your social media run itself.
              </p>
              <div className="space-y-4">
                {[
                  { icon: Sparkles, text: "AI generates unique content for every single day" },
                  { icon: Clock, text: "Posts publish automatically at your chosen time" },
                  { icon: Users, text: "Content adapts to your brand voice and audience" },
                  { icon: Zap, text: "Pause, resume, or cancel campaigns any time" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-3">
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <span className="text-sm">{text}</span>
                  </div>
                ))}
              </div>
              <div className="mt-8 flex gap-4">
                {["7 Days", "14 Days", "30 Days"].map((d) => (
                  <div key={d} className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-2 text-center">
                    <p className="text-lg font-bold gradient-text">{d}</p>
                    <p className="text-xs text-muted-foreground">campaign</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative overflow-hidden rounded-2xl border border-border/50 shadow-xl shadow-primary/5">
              <div className="relative aspect-[4/3] bg-card/50">
                <Image
                  src="https://img.freepik.com/free-photo/social-media-marketing-concept-marketing-with-smartphone_23-2150063134.jpg"
                  alt="Autopilot — AI content scheduling"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 512px"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-transparent" />
                {/* Floating badge */}
                <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-primary/30 bg-background/80 backdrop-blur-sm p-3">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-purple-gold">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold">Autopilot Active</p>
                      <p className="text-xs text-muted-foreground">30 posts scheduled · Next at 9:00 AM</p>
                    </div>
                    <div className="ml-auto h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-12 text-center">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">Why PostMatrix</Badge>
            <h2 className="text-3xl font-bold sm:text-4xl">
              The old way vs.{" "}
              <span className="gradient-text">the PostMatrix way</span>
            </h2>
          </div>
          <div className="overflow-hidden rounded-2xl border border-border/50">
            {/* Header row */}
            <div className="grid grid-cols-2 border-b border-border/50">
              <div className="flex items-center gap-2 bg-card/30 px-6 py-4 text-sm font-semibold text-muted-foreground">
                <XCircle className="h-4 w-4 text-red-400" /> Without PostMatrix
              </div>
              <div className="flex items-center gap-2 bg-primary/5 px-6 py-4 text-sm font-semibold text-primary">
                <CheckCircle className="h-4 w-4" /> With PostMatrix
              </div>
            </div>
            {comparisonRows.map((row, i) => (
              <div
                key={i}
                className={`grid grid-cols-2 ${i < comparisonRows.length - 1 ? "border-b border-border/30" : ""}`}
              >
                <div className="flex items-start gap-2 px-6 py-4 text-sm text-muted-foreground bg-card/10">
                  <XCircle className="h-4 w-4 text-red-400/60 mt-0.5 flex-shrink-0" />
                  {row.without}
                </div>
                <div className="flex items-start gap-2 bg-primary/5 px-6 py-4 text-sm">
                  <CheckCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  {row.with}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Deep-Dive */}
      <section className="bg-card/30 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">Platforms</Badge>
            <h2 className="text-3xl font-bold sm:text-4xl">
              Optimized for every <span className="gradient-text">platform</span>
            </h2>
            <p className="mt-3 text-muted-foreground">
              PostMatrix knows each platform&apos;s quirks. Content is always native, never generic.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {platformDetails.map((p) => (
              <Card key={p.name} className={`border ${p.border} bg-card/50`}>
                <CardContent className="p-6">
                  <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${p.bg}`}>
                    <p.icon className={`h-6 w-6 ${p.color}`} />
                  </div>
                  <h3 className="mb-3 font-semibold">{p.name}</h3>
                  <ul className="space-y-2">
                    {p.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2 text-xs text-muted-foreground">
                        <div className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${p.color.replace("text-", "bg-")}`} />
                        {b}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-16 text-center">
            <Badge className="mb-4 bg-gold/10 text-yellow-400 border-gold/20">How It Works</Badge>
            <h2 className="text-3xl font-bold sm:text-5xl">
              From idea to published in{" "}
              <span className="gradient-text">under 60 seconds</span>
            </h2>
          </div>
          <div className="space-y-8">
            {steps.map((step, i) => (
              <div key={step.number} className="flex gap-6 items-start">
                <div className="flex-shrink-0">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-purple-gold text-white font-bold text-lg">
                    {step.number}
                  </div>
                </div>
                <div className="pt-1">
                  <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
                {i < steps.length - 1 && (
                  <div className="absolute mt-14 ml-6 h-8 w-0.5 bg-border" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-card/30 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">Pricing</Badge>
            <h2 className="text-3xl font-bold sm:text-5xl">
              Simple, transparent <span className="gradient-text">pricing</span>
            </h2>
            <p className="mt-4 text-muted-foreground">Start free, scale as you grow.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {plans.map((plan) => (
              <Card
                key={plan.name}
                className={`relative ${
                  plan.highlighted
                    ? "border-primary shadow-lg shadow-primary/20 scale-105"
                    : "border-border/50"
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-gradient-purple-gold text-white border-0">Most Popular</Badge>
                  </div>
                )}
                <CardContent className="p-6">
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold">{plan.name}</h3>
                    <p className="text-sm text-muted-foreground">{plan.description}</p>
                  </div>
                  <div className="mb-6">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground ml-1">/{plan.period}</span>
                  </div>
                  <ul className="mb-6 space-y-3">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-primary flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link href="/register">
                    <Button
                      className={`w-full ${
                        plan.highlighted
                          ? "bg-gradient-purple-gold text-white hover:opacity-90 border-0"
                          : ""
                      }`}
                      variant={plan.highlighted ? "default" : "outline"}
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Trusted by <span className="gradient-text">thousands of marketers</span>
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <Card key={t.author} className="glass-card border-border/50">
                <CardContent className="p-6">
                  <div className="mb-3 flex gap-1">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="mb-5 text-sm text-muted-foreground italic">&ldquo;{t.quote}&rdquo;</p>
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-10 overflow-hidden rounded-full border border-border/50 flex-shrink-0">
                      <Image
                        src={t.avatar}
                        alt={t.author}
                        fill
                        className="object-cover"
                        sizes="40px"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{t.author}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-card/30 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <div className="mb-12 text-center">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">FAQ</Badge>
            <h2 className="text-3xl font-bold sm:text-4xl">
              Common <span className="gradient-text">questions</span>
            </h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-xl border border-border/50 bg-card/50 px-5 py-4 open:border-primary/30"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium">
                  {faq.q}
                  <ChevronDown className="h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm text-muted-foreground">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden px-4 py-24 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-primary/5" />
          <div className="absolute left-1/2 top-1/2 h-[400px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[100px]" />
        </div>
        <div className="relative mx-auto max-w-3xl text-center">
          <h2 className="mb-6 text-4xl font-bold sm:text-5xl">
            Ready to transform your <span className="gradient-text">social media</span>?
          </h2>
          <p className="mb-8 text-lg text-muted-foreground">
            Join thousands of businesses saving hours every week with AI-powered content creation.
          </p>
          <Link href="/register">
            <Button size="lg" className="bg-gradient-purple-gold text-white hover:opacity-90 border-0 gap-2 text-base px-10">
              Start for Free Today <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <p className="mt-4 text-sm text-muted-foreground">No credit card required · 14-day Pro trial</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 sm:grid-cols-4">
            {/* Brand */}
            <div className="sm:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-purple-gold">
                  <Sparkles className="h-3.5 w-3.5 text-white" />
                </div>
                <span className="font-bold gradient-text">PostMatrix</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                AI-powered social media automation. Generate, schedule, and publish content that converts.
              </p>
              <div className="mt-4 flex gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/50 text-muted-foreground hover:text-foreground hover:border-border cursor-pointer transition-colors">
                  <Instagram className="h-4 w-4" />
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/50 text-muted-foreground hover:text-foreground hover:border-border cursor-pointer transition-colors">
                  <Twitter className="h-4 w-4" />
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/50 text-muted-foreground hover:text-foreground hover:border-border cursor-pointer transition-colors">
                  <Linkedin className="h-4 w-4" />
                </div>
              </div>
            </div>

            {/* Product */}
            <div>
              <p className="mb-3 text-sm font-semibold">Product</p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#features" className="hover:text-foreground transition-colors">Features</Link></li>
                <li><Link href="#autopilot" className="hover:text-foreground transition-colors">Autopilot</Link></li>
                <li><Link href="#how-it-works" className="hover:text-foreground transition-colors">How It Works</Link></li>
                <li><Link href="#pricing" className="hover:text-foreground transition-colors">Pricing</Link></li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <p className="mb-3 text-sm font-semibold">Company</p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#" className="hover:text-foreground transition-colors">About</Link></li>
                <li><Link href="#" className="hover:text-foreground transition-colors">Blog</Link></li>
                <li><Link href="#" className="hover:text-foreground transition-colors">Contact</Link></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <p className="mb-3 text-sm font-semibold">Legal</p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
                <li><Link href="#" className="hover:text-foreground transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-border/50 pt-6 text-center text-xs text-muted-foreground">
            © 2025 PostMatrix.io · AI-Powered Social Media Automation
          </div>
        </div>
      </footer>
    </div>
  );
}
