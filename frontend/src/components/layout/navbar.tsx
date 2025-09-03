"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ConnectWalletModal } from "@/components/wallet/connect-wallet-modal";
import {
    Menu,
    Bell,
    Wallet,
    User,
    Settings,
    LogOut,
    Zap,
    MessageSquare,
    Users,
    LayoutDashboard,
    Trophy,
    Sparkles,
} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface NavbarProps {
    onMenuClick: () => void;
}

const navigation = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "AI Chat", href: "/ai-chat", icon: MessageSquare },
    { name: "Social Feed", href: "/social-feed", icon: Users },
    { name: "Leaderboard", href: "/leaderboard", icon: Trophy },
    { name: "Showcase", href: "/showcase", icon: Sparkles },
];

export function Navbar({ onMenuClick }: NavbarProps) {
    const pathname = usePathname();
    const [isWalletConnected, setIsWalletConnected] = useState(false);
    const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);

    return (
        <header className="glass-effect border-b border-border/50 sticky top-0 z-50">
            <div className="px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Left side - Mobile menu and Logo */}
                    <div className="flex items-center space-x-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onMenuClick}
                            className="lg:hidden hover:bg-primary/10"
                        >
                            <Menu className="w-5 h-5" />
                        </Button>

                        {/* Logo */}
                        <Link href="/" className="flex items-center space-x-3">
                            <div className="relative">
                                <img
                                    src="/logo.png"
                                    alt="SoraITHub Logo"
                                    className="w-10 h-10 rounded-lg object-contain"
                                />
                                <div className="absolute inset-0 rounded-lg crypto-glow opacity-50"></div>
                            </div>
                            <span className="font-orbitron font-bold text-xl text-gradient-animated">
                                SoraITHub
                            </span>
                        </Link>
                    </div>

                    {/* Center - Navigation */}
                    <nav className="hidden lg:flex items-center space-x-1">
                        {navigation.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link key={item.name} href={item.href}>
                                    <Button
                                        variant={isActive ? "default" : "ghost"}
                                        size="sm"
                                        className={`flex items-center space-x-2 transition-all duration-200 ${isActive
                                            ? "web3-gradient text-white shadow-lg"
                                            : "hover:bg-primary/10 hover:text-primary"
                                            }`}
                                    >
                                        <item.icon className="w-4 h-4" />
                                        <span className="font-medium">{item.name}</span>
                                    </Button>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right side - Actions and user menu */}
                    <div className="flex items-center space-x-3">
                        {/* Notifications */}
                        <Button variant="ghost" size="sm" className="relative hover:bg-primary/10">
                            <Bell className="w-5 h-5" />
                            <Badge
                                variant="destructive"
                                className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center text-xs"
                            >
                                3
                            </Badge>
                        </Button>

                        {/* Wallet Connection */}
                        {!isWalletConnected ? (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setIsWalletModalOpen(true)}
                                className="flex items-center space-x-2 crypto-border hover:crypto-border-hover button-glow"
                            >
                                <Wallet className="w-4 h-4" />
                                <span className="hidden sm:inline font-medium">Connect Wallet</span>
                            </Button>
                        ) : (
                            <Button
                                variant="outline"
                                size="sm"
                                className="flex items-center space-x-2 crypto-border crypto-glow"
                            >
                                <Zap className="w-4 h-4 text-primary" />
                                <span className="hidden sm:inline text-primary font-medium">0x1234...5678</span>
                            </Button>
                        )}

                        {/* User Menu */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="relative h-9 w-9 rounded-full hover:bg-primary/10">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src="/placeholder-avatar.jpg" alt="User" />
                                        <AvatarFallback className="bg-primary/20 text-primary">
                                            <User className="w-4 h-4" />
                                        </AvatarFallback>
                                    </Avatar>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56 glass-effect border-border/50" align="end" forceMount>
                                <DropdownMenuLabel className="font-normal">
                                    <div className="flex flex-col space-y-1">
                                        <p className="text-sm font-medium leading-none">John Doe</p>
                                        <p className="text-xs leading-none text-muted-foreground">
                                            john@example.com
                                        </p>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator className="bg-border/50" />
                                <DropdownMenuItem asChild className="hover:bg-primary/10">
                                    <Link href="/profile">
                                        <User className="mr-2 h-4 w-4" />
                                        <span>Profile</span>
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild className="hover:bg-primary/10">
                                    <Link href="/settings">
                                        <Settings className="mr-2 h-4 w-4" />
                                        <span>Settings</span>
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator className="bg-border/50" />
                                <DropdownMenuItem className="hover:bg-destructive/10 text-destructive">
                                    <LogOut className="mr-2 h-4 w-4" />
                                    <span>Log out</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </div>

            {/* Connect Wallet Modal */}
            <ConnectWalletModal
                isOpen={isWalletModalOpen}
                onClose={() => setIsWalletModalOpen(false)}
                onConnect={(walletId) => {
                    setIsWalletConnected(true);
                    console.log(`Connected to ${walletId}`);
                }}
            />
        </header>
    );
}
