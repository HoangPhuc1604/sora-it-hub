"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MOCK_STATS, MOCK_ACTIVITIES } from "@/lib/mock-data";
import {
    MessageSquare,
    Code,
    Zap,
    Trophy,
    FileText,
    Activity,
    ArrowUpRight,
    ArrowDownRight,
    Sparkles,
    TrendingUp,
} from "lucide-react";

const stats = MOCK_STATS;

const recentActivities = MOCK_ACTIVITIES;

const topContributors = [
    {
        rank: 1,
        name: "Alice Johnson",
        avatar: "/placeholder-avatar.jpg",
        points: 2847,
        nfts: 23,
        change: "+12%",
    },
    {
        rank: 2,
        name: "Bob Smith",
        avatar: "/placeholder-avatar.jpg",
        points: 2156,
        nfts: 18,
        change: "+8%",
    },
    {
        rank: 3,
        name: "Carol Davis",
        avatar: "/placeholder-avatar.jpg",
        points: 1923,
        nfts: 15,
        change: "+15%",
    },
];

export function Dashboard() {
    return (
        <div className="min-h-screen p-6 cyber-grid">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
                    <div>
                        <h1 className="text-4xl font-orbitron font-bold text-foreground mb-2">Dashboard</h1>
                        <p className="text-muted-foreground text-lg">
                            Welcome to SoraITHub - Your IT Support & Knowledge Platform
                        </p>
                    </div>
                    <div className="flex items-center space-x-3">
                        <Badge variant="secondary" className="flex items-center space-x-2 crypto-border">
                            <Activity className="w-3 h-3 text-primary" />
                            <span className="font-medium">Live</span>
                        </Badge>
                        <Button className="web3-gradient text-white shadow-lg button-glow">
                            <Sparkles className="w-4 h-4 mr-2" />
                            Quick Start
                        </Button>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map((stat) => {
                        const Icon = stat.icon;
                        return (
                            <Card key={stat.title} className="glass-effect border-border/50 card-hover">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">
                                        {stat.title}
                                    </CardTitle>
                                    <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                                        <Icon className="h-4 w-4 text-primary" />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-foreground mb-2">{stat.value}</div>
                                    <div className="flex items-center space-x-1 text-xs mb-2">
                                        {stat.changeType === "positive" ? (
                                            <ArrowUpRight className="h-3 w-3 text-primary" />
                                        ) : (
                                            <ArrowDownRight className="h-3 w-3 text-red-400" />
                                        )}
                                        <span className={stat.changeType === "positive" ? "text-primary" : "text-red-400"}>
                                            {stat.change}
                                        </span>
                                        <span className="text-muted-foreground">from last month</span>
                                    </div>
                                    <p className="text-xs text-muted-foreground">{stat.description}</p>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Recent Activity */}
                    <Card className="lg:col-span-2 glass-effect border-border/50">
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Activity className="w-5 h-5 text-primary" />
                                <span>Recent Activity</span>
                            </CardTitle>
                            <CardDescription>
                                Latest community interactions and NFT activities
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {recentActivities.map((activity) => (
                                    <div key={activity.id} className="flex items-center space-x-4 p-4 rounded-lg glass-effect-light border border-border/30">
                                        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                                            {activity.type === "nft_minted" && <Zap className="w-5 h-5 text-primary" />}
                                            {activity.type === "ai_chat" && <MessageSquare className="w-5 h-5 text-primary" />}
                                            {activity.type === "code_shared" && <Code className="w-5 h-5 text-primary" />}
                                            {activity.type === "question_answered" && <FileText className="w-5 h-5 text-primary" />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-foreground">
                                                <span className="font-semibold">{activity.user}</span> {activity.action}
                                            </p>
                                            <p className="text-sm text-muted-foreground">{activity.target}</p>
                                            <div className="flex items-center space-x-2 mt-1">
                                                <span className="text-xs text-muted-foreground">{activity.time}</span>
                                                <Badge variant="outline" className="text-xs crypto-border">
                                                    {activity.value}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Top Contributors */}
                    <Card className="glass-effect border-border/50">
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Trophy className="w-5 h-5 text-primary" />
                                <span>Top Contributors</span>
                            </CardTitle>
                            <CardDescription>
                                Community leaders this month
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {topContributors.map((contributor) => (
                                    <div key={contributor.rank} className="flex items-center space-x-3 p-3 rounded-lg glass-effect-light border border-border/30">
                                        <div className="w-8 h-8 rounded-lg web3-gradient flex items-center justify-center text-sm font-bold text-white">
                                            {contributor.rank}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-foreground">{contributor.name}</p>
                                            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                                                <span>{contributor.points} points</span>
                                                <span>•</span>
                                                <span>{contributor.nfts} NFTs</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <Badge variant="secondary" className="text-xs crypto-border">
                                                {contributor.change}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Actions */}
                <Card className="glass-effect border-border/50">
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <TrendingUp className="w-5 h-5 text-primary" />
                            <span>Quick Actions</span>
                        </CardTitle>
                        <CardDescription>
                            Get started with the most popular features
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Button variant="outline" className="h-24 flex flex-col items-center justify-center space-y-3 crypto-border hover:crypto-border-hover card-hover">
                                <div className="w-10 h-10 rounded-lg web3-gradient flex items-center justify-center">
                                    <MessageSquare className="w-5 h-5 text-white" />
                                </div>
                                <span className="font-medium">Start AI Chat</span>
                            </Button>
                            <Button variant="outline" className="h-24 flex flex-col items-center justify-center space-y-3 crypto-border hover:crypto-border-hover card-hover">
                                <div className="w-10 h-10 rounded-lg web3-gradient flex items-center justify-center">
                                    <Trophy className="w-5 h-5 text-white" />
                                </div>
                                <span className="font-medium">View Leaderboard</span>
                            </Button>
                            <Button variant="outline" className="h-24 flex flex-col items-center justify-center space-y-3 crypto-border hover:crypto-border-hover card-hover">
                                <div className="w-10 h-10 rounded-lg web3-gradient flex items-center justify-center">
                                    <Zap className="w-5 h-5 text-white" />
                                </div>
                                <span className="font-medium">Mint NFT</span>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
