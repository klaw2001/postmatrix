import Link from "next/link";
import { Sparkles, Calendar, Share2, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const actions = [
  {
    icon: Sparkles,
    title: "Generate Post",
    description: "Create AI-powered content",
    href: "/generate",
    color: "bg-primary/10 text-primary",
  },
  {
    icon: Calendar,
    title: "View Calendar",
    description: "Manage your schedule",
    href: "/calendar",
    color: "bg-gold/10 text-yellow-400",
  },
  {
    icon: Share2,
    title: "Connect Account",
    description: "Add a social platform",
    href: "/accounts",
    color: "bg-green-400/10 text-green-400",
  },
];

export function QuickActions() {
  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {actions.map((action) => (
          <Link key={action.href} href={action.href}>
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 h-auto py-3 px-3 hover:bg-secondary/80"
            >
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${action.color}`}>
                <action.icon className="h-4 w-4" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-medium">{action.title}</p>
                <p className="text-xs text-muted-foreground">{action.description}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </Button>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
