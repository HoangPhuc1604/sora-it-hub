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
    Search,
    Bell,
    Wallet,
    User,
    Settings,
    LogOut,
    Zap,
    MessageSquare,
    Users,
    LayoutDashboard,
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
];

export function Navbar({ onMenuClick }: NavbarProps) {
    const pathname = usePathname();
    const [isWalletConnected, setIsWalletConnected] = useState(false);
    const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);

    return (
        <header className="bg-card/80 backdrop-blur-md border-b border-border sticky top-0 z-30">
            <div className="px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Left side - Mobile menu and navigation */}
                    <div className="flex items-center space-x-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onMenuClick}
                            className="lg:hidden"
                        >
                            <Menu className="w-5 h-5" />
                        </Button>

                        {/* Desktop Navigation */}
                        <nav className="hidden lg:flex space-x-1">
                            {navigation.map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link key={item.name} href={item.href}>
                                        <Button
                                            variant={isActive ? "default" : "ghost"}
                                            size="sm"
                                            className="flex items-center space-x-2"
                                        >
                                            <item.icon className="w-4 h-4" />
                                            <span>{item.name}</span>
                                        </Button>
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    {/* Center - Search */}
                    <div className="flex-1 max-w-lg mx-2 sm:mx-4 hidden md:block">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Search posts, users, or topics..."
                                className="w-full pl-10 pr-4 py-2 bg-muted/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition-all duration-200"
                            />
                        </div>
                    </div>

                    {/* Right side - Actions and user menu */}
                    <div className="flex items-center space-x-2">
                        {/* Notifications */}
                        <Button variant="ghost" size="sm" className="relative">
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
                                className="flex items-center space-x-2 crypto-border"
                            >
                                <Wallet className="w-4 h-4" />
                                <span className="hidden sm:inline">Connect Wallet</span>
                            </Button>
                        ) : (
                            <Button
                                variant="outline"
                                size="sm"
                                className="flex items-center space-x-2 crypto-border nft-glow"
                            >
                                <Zap className="w-4 h-4 text-green-400" />
                                <span className="hidden sm:inline text-green-400">0x1234...5678</span>
                            </Button>
                        )}

                        {/* User Menu */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src="/placeholder-avatar.jpg" alt="User" />
                                        <AvatarFallback>
                                            <User className="w-4 h-4" />
                                        </AvatarFallback>
                                    </Avatar>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end" forceMount>
                                <DropdownMenuLabel className="font-normal">
                                    <div className="flex flex-col space-y-1">
                                        <p className="text-sm font-medium leading-none">John Doe</p>
                                        <p className="text-xs leading-none text-muted-foreground">
                                            john@example.com
                                        </p>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                    <Link href="/profile">
                                        <User className="mr-2 h-4 w-4" />
                                        <span>Profile</span>
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/settings">
                                        <Settings className="mr-2 h-4 w-4" />
                                        <span>Settings</span>
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem>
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
