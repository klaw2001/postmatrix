"use client";

import { useState } from "react";
import { Sparkles, PlusCircle, LayoutList } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GenerateForm } from "@/components/content/GenerateForm";
import { PostPreview } from "@/components/content/PostPreview";
import { PostEditor } from "@/components/content/PostEditor";
import { PostsList } from "@/components/content/PostsList";

interface GeneratedContent {
  postId: string;
  caption: string;
  hook: string;
  hashtags: string[];
  imagePrompt: string;
  imageUrl?: string;
  variations: string[];
  platform: string;
}

interface RestoredPost {
  id: string;
  platform: string;
  caption: string;
  hashtags: string[];
  imageUrl?: string;
  imagePrompt?: string;
  hook?: string;
  variations?: string[];
}

export default function GeneratePage() {
  const [generated, setGenerated] = useState<GeneratedContent | null>(null);
  const [activeTab, setActiveTab] = useState("create");

  const handleGenerated = (content: GeneratedContent) => {
    setGenerated(content);
  };

  const handleSaved = () => {
    setGenerated(null);
    setActiveTab("list");
  };

  const handleRestore = (post: RestoredPost) => {
    setGenerated({
      postId: post.id,
      platform: post.platform,
      caption: post.caption,
      hashtags: post.hashtags,
      imageUrl: post.imageUrl,
      imagePrompt: post.imagePrompt ?? "",
      hook: post.hook ?? "",
      variations: post.variations ?? [],
    });
    setActiveTab("create");
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-bold">Generate Content</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Create AI-powered posts optimized for each platform
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-col">
        <TabsList className="w-fit">
          <TabsTrigger value="create" className="gap-2">
            <PlusCircle className="h-4 w-4" />
            Create
          </TabsTrigger>
          <TabsTrigger value="list" className="gap-2">
            <LayoutList className="h-4 w-4" />
            My Posts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="create" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <GenerateForm onGenerated={handleGenerated} />

            <div className="space-y-4">
              {generated ? (
                <>
                  <PostPreview
                    platform={generated.platform}
                    caption={generated.caption}
                    hashtags={generated.hashtags}
                    imageUrl={generated.imageUrl}
                    hook={generated.hook}
                    variations={generated.variations}
                  />
                  <PostEditor
                    platform={generated.platform}
                    caption={generated.caption}
                    hashtags={generated.hashtags}
                    imageUrl={generated.imageUrl}
                    imagePrompt={generated.imagePrompt}
                    postId={generated.postId}
                    onSaved={handleSaved}
                  />
                </>
              ) : (
                <div className="flex h-96 items-center justify-center rounded-xl border-2 border-dashed border-border/40">
                  <div className="text-center space-y-2">
                    <Sparkles className="h-10 w-10 text-muted-foreground/40 mx-auto" />
                    <p className="text-sm text-muted-foreground">
                      Your generated content will appear here
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="list" className="mt-6">
          <PostsList onRestore={handleRestore} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
