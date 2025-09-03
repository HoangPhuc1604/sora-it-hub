"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Trophy,
    Crown,
    Medal,
    Star,
    Zap,
    TrendingUp,
    Users,
    MessageSquare,
    Code,
    Calendar,
    Filter,
} from "lucide-react";

interface LeaderboardEntry {
    rank: number;
    user: {
        name: string;
        avatar: string;
        verified: boolean;
    };
    points: number;
    nfts: number;
    contributions: number;
    change: number;
    badges: string[];
}

const leaderboardData: LeaderboardEntry[] = [
    {
        rank: 1,
        user: {
            name: "Alice Johnson",
            avatar: "/placeholder-avatar.jpg",
            verified: true,
        },
        points: 2847,
        nfts: 23,
        contributions: 156,
        change: 12,
        badges: ["Top Contributor", "NFT Creator", "Code Master"],
    },
    {
        rank: 2,
        user: {
            name: "Bob Smith",
            avatar: "/placeholder-avatar.jpg",
            verified: true,
        },
        points: 2156,
        nfts: 18,
        contributions: 134,
        change: 8,
        badges: ["AI Expert", "Problem Solver"],
    },
    {
        rank: 3,
        user: {
            name: "Carol Davis",
            avatar: "/placeholder-avatar.jpg",
            verified: false,
        },
        points: 1923,
        nfts: 15,
        contributions: 98,
        change: 15,
        badges: ["Rising Star", "Community Helper"],
    },
    {
        rank: 4,
        user: {
            name: "David Wilson",
            avatar: "/placeholder-avatar.jpg",
            verified: true,
        },
        points: 1756,
        nfts: 12,
        contributions: 87,
        change: -3,
        badges: ["Mentor", "Documentation Expert"],
    },
    {
        rank: 5,
        user: {
            name: "Eva Brown",
            avatar: "/placeholder-avatar.jpg",
            verified: false,
        },
        points: 1634,
        nfts: 9,
        contributions: 76,
        change: 22,
        badges: ["Newcomer", "Active Learner"],
    },
];

const categories = [
    { id: "all", name: "Overall", icon: Trophy },
    { id: "nft", name: "NFT Creators", icon: Zap },
    { id: "ai", name: "AI Interactions", icon: MessageSquare },
    { id: "code", name: "Code Contributors", icon: Code },
];

export function Leaderboard() {
    return (
        <div className="min-h-screen p-6 cyber-grid">
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-orbitron font-bold text-foreground mb-2">Leaderboard</h1>
                        <p className="text-muted-foreground text-lg">
                            Top contributors and NFT creators in the SoraITHub community
                        </p>
                    </div>
                    <div className="flex items-center space-x-3">
                        <Button variant="outline" size="sm" className="crypto-border hover:crypto-border-hover">
                            <Calendar className="w-4 h-4 mr-2" />
                            This Month
                        </Button>
                        <Button variant="outline" size="sm" className="crypto-border hover:crypto-border-hover">
                            <Filter className="w-4 h-4 mr-2" />
                            Filter
                        </Button>
                    </div>
                </div>

                {/* Categories */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {categories.map((category) => {
                        const Icon = category.icon;
                        return (
                            <Card key={category.id} className="glass-effect border-border/50 card-hover cursor-pointer">
                                <CardContent className="p-4 text-center">
                                    <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center mx-auto mb-3">
                                        <Icon className="w-5 h-5 text-primary" />
                                    </div>
                                    <h3 className="font-medium text-foreground">{category.name}</h3>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                {/* Top 3 Podium */}
                <Card className="glass-effect border-border/50">
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <Trophy className="w-6 h-6 text-primary" />
                            <span>Top Contributors</span>
                        </CardTitle>
                        <CardDescription>
                            The most active and valuable community members
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* 2nd Place */}
                            <div className="flex flex-col items-center space-y-4 p-6 glass-effect-light border border-border/30 rounded-lg">
                                <div className="relative">
                                    <Avatar className="w-16 h-16">
                                        <AvatarImage src={leaderboardData[1].user.avatar} />
                                        <AvatarFallback className="bg-primary/20 text-primary">{leaderboardData[1].user.name[0]}</AvatarFallback>
                                    </Avatar>
                                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center">
                                        <Medal className="w-5 h-5 text-white" />
                                    </div>
                                </div>
                                <div className="text-center">
                                    <h3 className="font-semibold text-foreground">{leaderboardData[1].user.name}</h3>
                                    <p className="text-2xl font-bold text-foreground">{leaderboardData[1].points}</p>
                                    <p className="text-sm text-muted-foreground">points</p>
                                </div>
                            </div>

                            {/* 1st Place */}
                            <div className="flex flex-col items-center space-y-4 p-6 glass-effect border border-primary/30 rounded-lg crypto-glow">
                                <div className="relative">
                                    <Avatar className="w-20 h-20">
                                        <AvatarImage src={leaderboardData[0].user.avatar} />
                                        <AvatarFallback className="bg-primary/20 text-primary">{leaderboardData[0].user.name[0]}</AvatarFallback>
                                    </Avatar>
                                    <div className="absolute -top-2 -right-2 w-8 h-8 web3-gradient rounded-full flex items-center justify-center">
                                        <Crown className="w-5 h-5 text-white" />
                                    </div>
                                </div>
                                <div className="text-center">
                                    <h3 className="font-semibold text-foreground">{leaderboardData[0].user.name}</h3>
                                    <p className="text-3xl font-bold text-foreground">{leaderboardData[0].points}</p>
                                    <p className="text-sm text-muted-foreground">points</p>
                                </div>
                            </div>

                            {/* 3rd Place */}
                            <div className="flex flex-col items-center space-y-4 p-6 glass-effect-light border border-border/30 rounded-lg">
                                <div className="relative">
                                    <Avatar className="w-16 h-16">
                                        <AvatarImage src={leaderboardData[2].user.avatar} />
                                        <AvatarFallback className="bg-primary/20 text-primary">{leaderboardData[2].user.name[0]}</AvatarFallback>
                                    </Avatar>
                                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                                        <Medal className="w-5 h-5 text-white" />
                                    </div>
                                </div>
                                <div className="text-center">
                                    <h3 className="font-semibold text-foreground">{leaderboardData[2].user.name}</h3>
                                    <p className="text-2xl font-bold text-foreground">{leaderboardData[2].points}</p>
                                    <p className="text-sm text-muted-foreground">points</p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Full Leaderboard */}
                <Card className="glass-effect border-border/50">
                    <CardHeader>
                        <CardTitle>Complete Leaderboard</CardTitle>
                        <CardDescription>
                            All community members ranked by their contributions
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {leaderboardData.map((entry) => (
                                <div
                                    key={entry.rank}
                                    className="flex items-center space-x-4 p-4 rounded-lg glass-effect-light border border-border/30 hover:border-border/50 transition-colors"
                                >
                                    {/* Rank */}
                                    <div className="flex-shrink-0 w-8 text-center">
                                        {entry.rank <= 3 ? (
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${entry.rank === 1 ? "web3-gradient" :
                                                entry.rank === 2 ? "bg-gray-400" :
                                                    "bg-orange-500"
                                                }`}>
                                                {entry.rank}
                                            </div>
                                        ) : (
                                            <span className="text-lg font-semibold text-muted-foreground">
                                                {entry.rank}
                                            </span>
                                        )}
                                    </div>

                                    {/* User Info */}
                                    <div className="flex items-center space-x-3 flex-1">
                                        <Avatar className="w-12 h-12">
                                            <AvatarImage src={entry.user.avatar} />
                                            <AvatarFallback className="bg-primary/20 text-primary">{entry.user.name[0]}</AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-2">
                                                <h3 className="font-semibold text-foreground">{entry.user.name}</h3>
                                                {entry.user.verified && (
                                                    <Crown className="w-4 h-4 text-yellow-400" />
                                                )}
                                            </div>
                                            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                                                <div className="flex items-center space-x-1">
                                                    <Star className="w-4 h-4" />
                                                    <span>{entry.points} points</span>
                                                </div>
                                                <div className="flex items-center space-x-1">
                                                    <Zap className="w-4 h-4" />
                                                    <span>{entry.nfts} NFTs</span>
                                                </div>
                                                <div className="flex items-center space-x-1">
                                                    <Code className="w-4 h-4" />
                                                    <span>{entry.contributions} contributions</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Badges */}
                                    <div className="flex flex-wrap gap-1">
                                        {entry.badges.slice(0, 2).map((badge, index) => (
                                            <Badge key={index} variant="secondary" className="text-xs crypto-border">
                                                {badge}
                                            </Badge>
                                        ))}
                                        {entry.badges.length > 2 && (
                                            <Badge variant="outline" className="text-xs crypto-border">
                                                +{entry.badges.length - 2}
                                            </Badge>
                                        )}
                                    </div>

                                    {/* Change */}
                                    <div className="flex items-center space-x-1">
                                        {entry.change > 0 ? (
                                            <TrendingUp className="w-4 h-4 text-primary" />
                                        ) : (
                                            <TrendingUp className="w-4 h-4 text-red-400 rotate-180" />
                                        )}
                                        <span className={`text-sm font-medium ${entry.change > 0 ? "text-primary" : "text-red-400"
                                            }`}>
                                            {entry.change > 0 ? "+" : ""}{entry.change}%
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Your Position */}
                <Card className="glass-effect border-border/50">
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <Users className="w-5 h-5 text-primary" />
                            <span>Your Position</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between p-4 glass-effect-light border border-primary/20 rounded-lg">
                            <div className="flex items-center space-x-4">
                                <Avatar className="w-12 h-12">
                                    <AvatarImage src="/placeholder-avatar.jpg" />
                                    <AvatarFallback className="bg-primary/20 text-primary">Y</AvatarFallback>
                                </Avatar>
                                <div>
                                    <h3 className="font-semibold text-foreground">You</h3>
                                    <p className="text-sm text-muted-foreground">Keep contributing to climb the ranks!</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-2xl font-bold text-foreground">#42</p>
                                <p className="text-sm text-muted-foreground">1,234 points</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
