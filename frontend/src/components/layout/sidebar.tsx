"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    LayoutDashboard,
    MessageSquare,
    Users,
    Wallet,
    Settings,
    User,
    X,
    ChevronLeft,
    ChevronRight,
    Zap,
    Trophy,
} from "lucide-react";

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

const navigation = [
    {
        name: "Dashboard",
        href: "/",
        icon: LayoutDashboard,
        badge: null,
    },
    {
        name: "AI Chat Bot",
        href: "/ai-chat",
        icon: MessageSquare,
        badge: "AI",
    },
    {
        name: "Social Feed",
        href: "/social-feed",
        icon: Users,
        badge: "NFT",
    },
    {
        name: "Leaderboard",
        href: "/leaderboard",
        icon: Trophy,
        badge: null,
    },
];

const quickActions = [
    {
        name: "Connect Wallet",
        icon: Wallet,
        action: "connect-wallet",
    },
    {
        name: "Profile",
        icon: User,
        href: "/profile",
    },
    {
        name: "Settings",
        icon: Settings,
        href: "/settings",
    },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <div
                className={cn(
                    "fixed inset-y-0 left-0 z-50 w-64 bg-card/95 backdrop-blur-sm border-r border-border transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 lg:bg-card/80",
                    isOpen ? "translate-x-0" : "-translate-x-full",
                    collapsed && "lg:w-16"
                )}
            >
                <div className="flex flex-col h-full">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-border">
                        {!collapsed && (
                            <div className="flex items-center space-x-3">
                                <div className="relative w-8 h-8">
                                    <Image
                                        src="/logo.png"
                                        alt="SoraITHub"
                                        fill
                                        className="object-contain"
                                    />
                                </div>
                                <div>
                                    <h1 className="text-lg font-bold text-foreground">SoraITHub</h1>
                                    <p className="text-xs text-muted-foreground">IT Platform</p>
                                </div>
                            </div>
                        )}
                        <div className="flex items-center space-x-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setCollapsed(!collapsed)}
                                className="hidden lg:flex"
                            >
                                {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={onClose}
                                className="lg:hidden"
                            >
                                <X className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 p-4 space-y-2">
                        {navigation.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={cn(
                                        "flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                                        isActive
                                            ? "bg-primary text-primary-foreground"
                                            : "text-muted-foreground hover:text-foreground hover:bg-accent"
                                    )}
                                >
                                    <item.icon className="w-5 h-5 flex-shrink-0" />
                                    {!collapsed && (
                                        <>
                                            <span className="flex-1">{item.name}</span>
                                            {item.badge && (
                                                <Badge variant="secondary" className="text-xs">
                                                    {item.badge}
                                                </Badge>
                                            )}
                                        </>
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Quick Actions */}
                    <div className="p-4 border-t border-border space-y-2">
                        {quickActions.map((action) => {
                            if (action.href) {
                                return (
                                    <Link key={action.name} href={action.href}>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="w-full justify-start"
                                        >
                                            <action.icon className="w-4 h-4 mr-2" />
                                            {!collapsed && action.name}
                                        </Button>
                                    </Link>
                                );
                            }
                            return (
                                <Button
                                    key={action.name}
                                    variant="outline"
                                    size="sm"
                                    className="w-full justify-start"
                                    onClick={() => {
                                        if (action.action === "connect-wallet") {
                                            // Handle wallet connection
                                            console.log("Connect wallet");
                                        }
                                    }}
                                >
                                    <action.icon className="w-4 h-4 mr-2" />
                                    {!collapsed && action.name}
                                </Button>
                            );
                        })}
                    </div>

                    {/* Footer */}
                    {!collapsed && (
                        <div className="p-4 border-t border-border">
                            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                                <Zap className="w-3 h-3" />
                                <span>Powered by Web3 & AI</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
