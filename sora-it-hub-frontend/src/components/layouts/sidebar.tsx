"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/utils";
import { Button } from "@/components/common/ui/button";
import { Badge } from "@/components/common/ui/badge";
import {
    LayoutDashboard,
    MessageSquare,
    Users,
    Wallet,
    User,
    Zap,
    Trophy,
} from "lucide-react";

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface SidebarProps {
    // No props needed for this component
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
];

export function Sidebar({ }: SidebarProps) {
    const pathname = usePathname();

    return (
        <div className="w-64 glass-effect border-r border-border/50">
            <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex items-center p-4 border-b border-border/50">
                    <div className="flex items-center space-x-3">
                        <div className="relative">
                            <Image
                                src="/logo.png"
                                alt="SoraITHub Logo"
                                width={32}
                                height={32}
                                className="w-8 h-8 rounded-lg object-contain"
                            />
                            <div className="absolute inset-0 rounded-lg crypto-glow opacity-30"></div>
                        </div>
                        <div>
                            <h1 className="text-lg font-orbitron font-bold text-gradient-animated">SoraITHub</h1>
                            <p className="text-xs text-muted-foreground">Web3 IT Platform</p>
                        </div>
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
                                    "flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 card-hover",
                                    isActive
                                        ? "web3-gradient text-white shadow-lg crypto-glow"
                                        : "text-muted-foreground hover:text-foreground hover:bg-primary/10 hover:crypto-border"
                                )}
                            >
                                <item.icon className="w-5 h-5 flex-shrink-0" />
                                <span className="flex-1">{item.name}</span>
                                {item.badge && (
                                    <Badge variant="secondary" className="text-xs">
                                        {item.badge}
                                    </Badge>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Quick Actions */}
                <div className="p-4 border-t border-border/50 space-y-2">
                    {quickActions.map((action) => {
                        if (action.href) {
                            return (
                                <Link key={action.name} href={action.href}>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="w-full justify-start crypto-border hover:crypto-border-hover button-glow"
                                    >
                                        <action.icon className="w-4 h-4 mr-2" />
                                        {action.name}
                                    </Button>
                                </Link>
                            );
                        }
                        return (
                            <Button
                                key={action.name}
                                variant="outline"
                                size="sm"
                                className="w-full justify-start crypto-border hover:crypto-border-hover button-glow"
                                onClick={() => {
                                    if (action.action === "connect-wallet") {
                                        // Handle wallet connection
                                    }
                                }}
                            >
                                <action.icon className="w-4 h-4 mr-2" />
                                {action.name}
                            </Button>
                        );
                    })}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-border/50">
                    <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                        <Zap className="w-3 h-3 text-primary" />
                        <span>Powered by Web3 & AI</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
