"use client";

import Image from "next/image";
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  Repeat2,
  Share2,
  Music,
  User,
  Image as ImageIcon,
  MoreHorizontal,
  Globe,
  ThumbsUp,
  Linkedin,
  Twitter,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PlatformMockupProps {
  platform: string;
  caption: string;
  hashtags: string[];
  imageUrl?: string;
  hook?: string;
}

function renderWithHashtags(text: string, hashtagClass = "text-sky-500") {
  return text.split(/(\s+)/).map((word, i) =>
    word.startsWith("#") ? (
      <span key={i} className={hashtagClass}>
        {word}
      </span>
    ) : (
      word
    )
  );
}

function AvatarPlaceholder({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-muted flex-shrink-0",
        className
      )}
      style={{ width: size, height: size }}
    >
      <User className="text-muted-foreground" style={{ width: size * 0.5, height: size * 0.5 }} />
    </div>
  );
}

function ImagePlaceholder({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center bg-muted/50", className)}>
      <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
        <ImageIcon className="h-8 w-8" />
        <span className="text-xs">No image</span>
      </div>
    </div>
  );
}

/* ─── Instagram ──────────────────────────────────────────────────── */

function InstagramMockup({ caption, hashtags, imageUrl }: PlatformMockupProps) {
  const fullText = caption + (hashtags.length ? " " + hashtags.map((h) => `#${h}`).join(" ") : "");
  const truncated = fullText.length > 125 ? fullText.slice(0, 125) : null;

  return (
    <div className="max-w-sm mx-auto rounded-xl border border-border/60 bg-card overflow-hidden shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <AvatarPlaceholder size={32} />
        <span className="text-sm font-semibold flex-1">username</span>
        <MoreHorizontal className="h-5 w-5 text-muted-foreground" />
      </div>

      {/* Image */}
      {imageUrl ? (
        <div className="relative aspect-square w-full">
          <Image src={imageUrl} alt="Post image" fill className="object-cover" sizes="384px" />
        </div>
      ) : (
        <ImagePlaceholder className="aspect-square w-full" />
      )}

      {/* Action row */}
      <div className="flex items-center px-3 py-2.5">
        <div className="flex items-center gap-4">
          <Heart className="h-6 w-6" />
          <MessageCircle className="h-6 w-6" />
          <Send className="h-6 w-6" />
        </div>
        <Bookmark className="h-6 w-6 ml-auto" />
      </div>

      {/* Likes */}
      <div className="px-3 pb-1">
        <span className="text-sm font-semibold">1,234 likes</span>
      </div>

      {/* Caption */}
      <div className="px-3 pb-1 text-sm leading-snug">
        <span className="font-semibold">username</span>{" "}
        {truncated ? (
          <>
            {renderWithHashtags(truncated)}
            <span className="text-muted-foreground cursor-pointer"> ...more</span>
          </>
        ) : (
          renderWithHashtags(fullText)
        )}
      </div>

      {/* Comments + timestamp */}
      <div className="px-3 pb-1">
        <p className="text-xs text-muted-foreground">View all 12 comments</p>
      </div>
      <div className="px-3 pb-3">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">2 hours ago</p>
      </div>
    </div>
  );
}

/* ─── Twitter / X ────────────────────────────────────────────────── */

function TwitterMockup({ caption, hashtags, imageUrl, hook }: PlatformMockupProps) {
  const tweetText = hook ? `${hook}\n\n${caption}` : caption;

  return (
    <div className="max-w-sm mx-auto rounded-xl border border-border/60 bg-card p-4 shadow-sm">
      <div className="flex gap-3">
        {/* Avatar */}
        <AvatarPlaceholder size={40} />

        {/* Content column */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-start">
            <div className="flex items-center gap-1 flex-1 min-w-0 flex-wrap">
              <span className="text-sm font-bold">Display Name</span>
              <span className="text-sm text-muted-foreground">@handle</span>
              <span className="text-sm text-muted-foreground">· 2h</span>
            </div>
            <Twitter className="h-4 w-4 text-sky-400 ml-2 flex-shrink-0 mt-0.5" />
          </div>

          {/* Tweet text */}
          <p className="mt-2 text-sm leading-relaxed whitespace-pre-line">
            {renderWithHashtags(tweetText + (hashtags.length ? " " + hashtags.map((h) => `#${h}`).join(" ") : ""))}
          </p>

          {/* Image */}
          {imageUrl ? (
            <div className="relative mt-3 aspect-video w-full overflow-hidden rounded-xl">
              <Image src={imageUrl} alt="Tweet image" fill className="object-cover" sizes="320px" />
            </div>
          ) : null}

          {/* Stats */}
          <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
            <span>1.2K Replies</span>
            <span>4.5K Reposts</span>
            <span>12K Likes</span>
            <span>890K Views</span>
          </div>

          {/* Action icons */}
          <div className="mt-3 flex items-center justify-between text-muted-foreground">
            {[MessageCircle, Repeat2, Heart, Bookmark, Share2].map((Icon, i) => (
              <Icon key={i} className="h-4 w-4 hover:text-foreground transition-colors cursor-pointer" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── LinkedIn ───────────────────────────────────────────────────── */

function LinkedInMockup({ caption, hashtags, imageUrl }: PlatformMockupProps) {
  const fullText = caption + (hashtags.length ? "\n\n" + hashtags.map((h) => `#${h}`).join(" ") : "");

  return (
    <div className="max-w-sm mx-auto rounded-xl border border-border/60 bg-card overflow-hidden shadow-sm">
      {/* Header */}
      <div className="flex items-start gap-3 p-4">
        <AvatarPlaceholder size={40} className="bg-blue-600/20" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-sm font-semibold">Your Name</span>
            <span className="text-[10px] px-1 py-0.5 rounded bg-blue-500/10 text-blue-500 font-medium leading-none">
              1st
            </span>
          </div>
          <p className="text-xs text-muted-foreground">Business Name · Promoted</p>
        </div>
        <Linkedin className="h-5 w-5 text-blue-500 flex-shrink-0" />
      </div>

      {/* Content */}
      <div className="px-4 pb-3 text-sm leading-relaxed whitespace-pre-line">
        {renderWithHashtags(fullText, "text-blue-500")}
      </div>

      {/* Image */}
      {imageUrl ? (
        <div className="relative aspect-video w-full">
          <Image src={imageUrl} alt="LinkedIn post image" fill className="object-cover" sizes="384px" />
        </div>
      ) : null}

      {/* Reactions */}
      <div className="flex items-center gap-1 px-4 py-2 text-xs text-muted-foreground border-t border-border/40">
        <span>👍</span>
        <span>❤️</span>
        <span>💡</span>
        <span className="ml-1">1,234 reactions</span>
        <span className="ml-auto">56 comments</span>
      </div>

      {/* Action buttons */}
      <div className="flex border-t border-border/40">
        {[
          { icon: ThumbsUp, label: "Like" },
          { icon: MessageCircle, label: "Comment" },
          { icon: Repeat2, label: "Repost" },
          { icon: Send, label: "Send" },
        ].map(({ icon: Icon, label }) => (
          <button
            key={label}
            className="flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs text-muted-foreground hover:bg-muted/50 transition-colors"
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── Facebook ───────────────────────────────────────────────────── */

function FacebookMockup({ caption, hashtags, imageUrl }: PlatformMockupProps) {
  const fullText = caption + (hashtags.length ? "\n\n" + hashtags.map((h) => `#${h}`).join(" ") : "");

  return (
    <div className="max-w-sm mx-auto rounded-xl border border-border/60 bg-card overflow-hidden shadow-sm">
      {/* Header */}
      <div className="flex items-start gap-3 p-4">
        <AvatarPlaceholder size={40} className="bg-blue-500/20" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">Your Name</p>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <span>Just now</span>
            <span>·</span>
            <Globe className="h-3 w-3" />
          </div>
        </div>
        <MoreHorizontal className="h-5 w-5 text-muted-foreground" />
      </div>

      {/* Content */}
      <div className="px-4 pb-3 text-sm leading-relaxed whitespace-pre-line">
        {renderWithHashtags(fullText, "text-blue-500")}
      </div>

      {/* Image */}
      {imageUrl ? (
        <div className="relative aspect-video w-full">
          <Image src={imageUrl} alt="Facebook post image" fill className="object-cover" sizes="384px" />
        </div>
      ) : null}

      {/* Reactions row */}
      <div className="flex items-center justify-between px-4 py-2 text-xs text-muted-foreground border-t border-border/40">
        <div className="flex items-center gap-0.5">
          <span>👍</span>
          <span>❤️</span>
          <span>😮</span>
          <span className="ml-1">1.2K</span>
        </div>
        <span>56 comments · 23 shares</span>
      </div>

      {/* Action buttons */}
      <div className="flex border-t border-border/40">
        {[
          { icon: ThumbsUp, label: "Like" },
          { icon: MessageCircle, label: "Comment" },
          { icon: Share2, label: "Share" },
        ].map(({ icon: Icon, label }) => (
          <button
            key={label}
            className="flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs text-muted-foreground hover:bg-muted/50 transition-colors"
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── TikTok ─────────────────────────────────────────────────────── */

function TikTokMockup({ caption, hashtags, imageUrl }: PlatformMockupProps) {
  const captionPreview = caption.length > 80 ? caption.slice(0, 80) + "..." : caption;

  return (
    <div className="mx-auto" style={{ width: 200 }}>
      <div className="relative w-full rounded-2xl overflow-hidden bg-black border-2 border-border/30 shadow-lg" style={{ height: 355 }}>
        {/* Background */}
        {imageUrl ? (
          <Image src={imageUrl} alt="TikTok post" fill className="object-cover opacity-80" sizes="200px" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-slate-800 to-slate-950" />
        )}

        {/* Right sidebar icons */}
        <div className="absolute right-2 bottom-20 flex flex-col items-center gap-4">
          {/* Avatar with + */}
          <div className="relative">
            <div className="w-9 h-9 rounded-full bg-muted border-2 border-white flex items-center justify-center">
              <User className="h-4 w-4 text-white" />
            </div>
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-red-500 flex items-center justify-center">
              <span className="text-white text-[9px] font-bold leading-none">+</span>
            </div>
          </div>

          {/* Heart */}
          <div className="flex flex-col items-center gap-0.5">
            <Heart className="h-7 w-7 text-white drop-shadow" />
            <span className="text-white text-[10px] drop-shadow">24.5K</span>
          </div>

          {/* Comment */}
          <div className="flex flex-col items-center gap-0.5">
            <MessageCircle className="h-7 w-7 text-white drop-shadow" />
            <span className="text-white text-[10px] drop-shadow">1,203</span>
          </div>

          {/* Share */}
          <div className="flex flex-col items-center gap-0.5">
            <Share2 className="h-7 w-7 text-white drop-shadow" />
            <span className="text-white text-[10px] drop-shadow">Share</span>
          </div>

          {/* Music */}
          <div className="w-8 h-8 rounded-full bg-white/20 border border-white/40 flex items-center justify-center">
            <Music className="h-4 w-4 text-white" />
          </div>
        </div>

        {/* Bottom overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent pr-14">
          <p className="text-white text-sm font-bold leading-tight">@username</p>
          <p className="text-white text-xs leading-snug mt-0.5 line-clamp-2">{captionPreview}</p>
          {hashtags.length > 0 && (
            <p className="text-sky-400 text-xs mt-0.5 truncate">
              {hashtags.slice(0, 4).map((h) => `#${h}`).join(" ")}
            </p>
          )}
          {/* Music ticker */}
          <div className="flex items-center gap-1 mt-1.5">
            <Music className="h-3 w-3 text-white flex-shrink-0" />
            <span className="text-white text-[10px] truncate">♫ Original Sound — username</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main export ────────────────────────────────────────────────── */

export function PlatformMockup(props: PlatformMockupProps) {
  switch (props.platform) {
    case "instagram":
      return <InstagramMockup {...props} />;
    case "twitter":
      return <TwitterMockup {...props} />;
    case "linkedin":
      return <LinkedInMockup {...props} />;
    case "facebook":
      return <FacebookMockup {...props} />;
    case "tiktok":
      return <TikTokMockup {...props} />;
    default:
      return null;
  }
}
