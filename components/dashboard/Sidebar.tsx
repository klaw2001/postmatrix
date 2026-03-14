"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Sparkles,
  Calendar,
  Share2,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Menu,
  X,
  Sun,
  Moon,
  Bot,
  Wrench,
  CalendarRange,
  TrendingUp,
  Clapperboard,
  type LucideIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

type NavItem = {
  kind: "link";
  href: string;
  icon: LucideIcon;
  label: string;
};

type NavGroupChild = {
  href: string;
  icon: LucideIcon;
  label: string;
};

type NavGroup = {
  kind: "group";
  icon: LucideIcon;
  label: string;
  children: NavGroupChild[];
};

type NavEntry = NavItem | NavGroup;

const navItems: NavEntry[] = [
  { kind: "link", href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { kind: "link", href: "/generate", icon: Sparkles, label: "Generate" },
  { kind: "link", href: "/autopilot", icon: Bot, label: "Autopilot" },
  { kind: "link", href: "/calendar", icon: Calendar, label: "Calendar" },
  { kind: "link", href: "/accounts", icon: Share2, label: "Accounts" },
  { kind: "link", href: "/analytics", icon: BarChart3, label: "Analytics" },
  {
    kind: "group",
    icon: Wrench,
    label: "Tools",
    children: [
      { href: "/tools/content-calendar", icon: CalendarRange, label: "AI Content Calendar" },
      { href: "/tools/trend-detection", icon: TrendingUp, label: "AI Trend Detection" },
      { href: "/tools/reels-script", icon: Clapperboard, label: "AI Reels Script" },
    ],
  },
  { kind: "link", href: "/settings", icon: Settings, label: "Settings" },
];

interface SidebarProps {
  business: { name: string; industry: string; logo?: string | null };
}

export function Sidebar({ business }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (pathname.startsWith("/tools")) setToolsOpen(true);
  }, [pathname]);

  const isGroupActive = (group: NavGroup) =>
    group.children.some(
      (c) => pathname === c.href || pathname.startsWith(c.href + "/")
    );

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className={cn("flex items-center gap-2 px-3 py-4", collapsed && "justify-center")}>
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-purple-gold">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        {!collapsed && (
          <span className="text-lg font-bold gradient-text">PostMatrix</span>
        )}
      </div>

      {/* Business info */}
      {!collapsed && (
        <div className="mx-3 mb-4 rounded-lg border border-border/50 bg-card/50 px-3 py-2">
          <p className="text-xs font-medium truncate">{business.name}</p>
          <p className="text-xs text-muted-foreground truncate">{business.industry}</p>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-2">
        {navItems.map((entry) => {
          if (entry.kind === "link") {
            const isActive = pathname === entry.href || pathname.startsWith(entry.href + "/");
            return collapsed ? (
              <Tooltip key={entry.href}>
                <TooltipTrigger>
                  <Link
                    href={entry.href}
                    className={cn(
                      "flex h-10 w-full items-center justify-center rounded-lg transition-all",
                      isActive
                        ? "bg-primary/15 text-primary shadow-sm"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    )}
                  >
                    <entry.icon className="h-5 w-5" />
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right">{entry.label}</TooltipContent>
              </Tooltip>
            ) : (
              <Link
                key={entry.href}
                href={entry.href}
                className={cn(
                  "flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition-all",
                  isActive
                    ? "bg-primary/15 text-primary font-medium shadow-sm"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <entry.icon className="h-4.5 w-4.5 flex-shrink-0" />
                {entry.label}
                {isActive && (
                  <div className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
                )}
              </Link>
            );
          }

          // Group entry
          const groupActive = isGroupActive(entry);

          if (collapsed) {
            return (
              <Popover key={entry.label}>
                <PopoverTrigger
                  className={cn(
                    "flex h-10 w-full items-center justify-center rounded-lg transition-all",
                    groupActive
                      ? "bg-primary/15 text-primary shadow-sm"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <entry.icon className="h-5 w-5" />
                </PopoverTrigger>
                <PopoverContent side="right" sideOffset={8} align="start" className="w-52 p-1">
                  <p className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    {entry.label}
                  </p>
                  {entry.children.map((child) => {
                    const childActive = pathname === child.href || pathname.startsWith(child.href + "/");
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={cn(
                          "flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-all",
                          childActive
                            ? "bg-primary/15 text-primary font-medium"
                            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                        )}
                      >
                        <child.icon className="h-4 w-4 flex-shrink-0" />
                        {child.label}
                      </Link>
                    );
                  })}
                </PopoverContent>
              </Popover>
            );
          }

          // Expanded sidebar: inline accordion
          return (
            <div key={entry.label}>
              <button
                onClick={() => setToolsOpen((prev) => !prev)}
                className={cn(
                  "flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm transition-all",
                  groupActive
                    ? "bg-primary/15 text-primary font-medium shadow-sm"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <entry.icon className="h-4.5 w-4.5 flex-shrink-0" />
                {entry.label}
                <span className="ml-auto">
                  {toolsOpen
                    ? <ChevronUp className="h-3.5 w-3.5" />
                    : <ChevronDown className="h-3.5 w-3.5" />
                  }
                </span>
              </button>

              {toolsOpen && (
                <div className="mt-0.5 ml-3 space-y-0.5 border-l border-border/40 pl-3">
                  {entry.children.map((child) => {
                    const childActive = pathname === child.href || pathname.startsWith(child.href + "/");
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={cn(
                          "flex h-9 items-center gap-2.5 rounded-lg px-2 text-sm transition-all",
                          childActive
                            ? "bg-primary/15 text-primary font-medium shadow-sm"
                            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                        )}
                      >
                        <child.icon className="h-4 w-4 flex-shrink-0" />
                        {child.label}
                        {childActive && (
                          <div className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* User section */}
      <div className="p-2 mt-2 border-t border-border/50">
        {collapsed ? (
          <>
            <Tooltip>
              <TooltipTrigger>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-full text-muted-foreground hover:text-foreground"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                >
                  {mounted && theme === "dark" ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                {mounted && theme === "dark" ? "Light Mode" : "Dark Mode"}
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-full text-muted-foreground hover:text-foreground"
                  onClick={() => signOut({ callbackUrl: "/" })}
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">Sign Out</TooltipContent>
            </Tooltip>
          </>
        ) : (
          <div className="flex items-center gap-2 rounded-lg px-2 py-1.5">
            <Avatar className="h-7 w-7">
              <AvatarImage src={session?.user?.image ?? ""} />
              <AvatarFallback className="text-xs bg-primary/20 text-primary">
                {session?.user?.name?.[0] ?? session?.user?.email?.[0] ?? "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">
                {session?.user?.name ?? session?.user?.email ?? "User"}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {mounted && theme === "dark" ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              <LogOut className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          "absolute -right-3 top-16 z-10 hidden h-6 w-6 rounded-full border border-border bg-background shadow-sm lg:flex",
          "text-muted-foreground hover:text-foreground"
        )}
        onClick={() => setCollapsed(!collapsed)}
      >
        {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </Button>
    </>
  );

  return (
    <>
      {/* Mobile toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed left-4 top-4 z-50 lg:hidden"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-sidebar border-r border-sidebar-border transition-transform duration-300 lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarContent />
      </aside>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          "relative hidden h-screen flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300 lg:flex",
          collapsed ? "w-14" : "w-56"
        )}
      >
        <SidebarContent />
      </aside>
    </>
  );
}
