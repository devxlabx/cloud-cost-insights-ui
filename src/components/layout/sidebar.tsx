"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  GitCompare,
  Globe,
  DollarSign,
  Lightbulb,
  BookOpen,
  Bookmark,
  CloudCog,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: <LayoutDashboard className="h-4 w-4" aria-hidden="true" />,
  },
  {
    href: "/compare",
    label: "Compare",
    icon: <GitCompare className="h-4 w-4" aria-hidden="true" />,
  },
  {
    href: "/regions",
    label: "Regions",
    icon: <Globe className="h-4 w-4" aria-hidden="true" />,
  },
  {
    href: "/currency",
    label: "Currency",
    icon: <DollarSign className="h-4 w-4" aria-hidden="true" />,
  },
  {
    href: "/insights",
    label: "Insights",
    icon: <Lightbulb className="h-4 w-4" aria-hidden="true" />,
  },
  {
    href: "/saved-scenarios",
    label: "Saved Scenarios",
    icon: <Bookmark className="h-4 w-4" aria-hidden="true" />,
  },
  {
    href: "/methodology",
    label: "Methodology",
    icon: <BookOpen className="h-4 w-4" aria-hidden="true" />,
  },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex h-full w-64 flex-col border-r bg-card",
        className
      )}
      aria-label="Main navigation"
    >
      {/* Logo / brand */}
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <CloudCog className="h-6 w-6 text-primary" aria-hidden="true" />
        <span className="text-sm font-semibold tracking-tight leading-tight">
          Cloud Cost
          <br />
          <span className="text-muted-foreground font-normal">Insights</span>
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3" aria-label="Sidebar">
        <ul role="list" className="space-y-0.5">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  {item.icon}
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="border-t px-6 py-3">
        <p className="text-xs text-muted-foreground">
          Data is estimated &mdash; not official pricing.
        </p>
      </div>
    </aside>
  );
}
