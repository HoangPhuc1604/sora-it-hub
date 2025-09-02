"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Users,
    MessageSquare,
    Code,
    Zap,
    Trophy,
    FileText,
    Activity,
    ArrowUpRight,
    ArrowDownRight,
} from "lucide-react";

const stats = [
    {
        title: "Total Users",
        value: "12,543",
        change: "+12.5%",
        changeType: "positive" as const,
        icon: Users,
        description: "Active community members",
    },
    {
        title: "AI Interactions",
        value: "8,432",
        change: "+23.1%",
        changeType: "positive" as const,
        icon: MessageSquare,
        description: "Chat sessions this month",
    },
    {
        title: "NFTs Minted",
        value: "3,247",
        change: "+8.7%",
        changeType: "positive" as const,
        icon: Zap,
        description: "Knowledge tokens created",
    },
    {
        title: "Leaderboard Rank",
        value: "#42",
        change: "+5",
        changeType: "positive" as const,
        icon: Trophy,
        description: "Your current ranking",
    },
];

const recentActivities = [
    {
        id: 1,
        type: "nft_minted",
        user: "Alice Johnson",
        action: "minted an NFT",
        target: "React Best Practices Guide",
        time: "2 minutes ago",
        value: "0.05 ETH",
    },
    {
        id: 2,
        type: "ai_chat",
        user: "Bob Smith",
        action: "completed AI chat session",
        target: "JavaScript Optimization",
        time: "5 minutes ago",
        value: "15 tokens",
    },
    {
        id: 3,
        type: "code_shared",
        user: "Carol Davis",
        action: "shared code repository",
        target: "Next.js Authentication",
        time: "12 minutes ago",
        value: "25 likes",
    },
    {
        id: 4,
        type: "question_answered",
        user: "David Wilson",
        action: "answered question",
        target: "TypeScript Generics",
        time: "18 minutes ago",
        value: "8 upvotes",
    },
];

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
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
                    <p className="text-muted-foreground">
                        Welcome to SoraITHub - Your IT Support & Knowledge Platform
                    </p>
                </div>
                <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="flex items-center space-x-1">
                        <Activity className="w-3 h-3" />
                        <span>Live</span>
                    </Badge>
                    <Button className="web3-gradient text-white">
                        <Zap className="w-4 h-4 mr-2" />
                        Quick Start
                    </Button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <Card key={stat.title} className="glass-effect crypto-border">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    {stat.title}
                                </CardTitle>
                                <Icon className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                                <div className="flex items-center space-x-1 text-xs">
                                    {stat.changeType === "positive" ? (
                                        <ArrowUpRight className="h-3 w-3 text-green-400" />
                                    ) : (
                                        <ArrowDownRight className="h-3 w-3 text-red-400" />
                                    )}
                                    <span className={stat.changeType === "positive" ? "text-green-400" : "text-red-400"}>
                                        {stat.change}
                                    </span>
                                    <span className="text-muted-foreground">from last month</span>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Activity */}
                <Card className="lg:col-span-2 glass-effect crypto-border">
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <Activity className="w-5 h-5" />
                            <span>Recent Activity</span>
                        </CardTitle>
                        <CardDescription>
                            Latest community interactions and NFT activities
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {recentActivities.map((activity) => (
                                <div key={activity.id} className="flex items-center space-x-4 p-3 rounded-lg bg-muted/20">
                                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                                        {activity.type === "nft_minted" && <Zap className="w-4 h-4 text-primary" />}
                                        {activity.type === "ai_chat" && <MessageSquare className="w-4 h-4 text-primary" />}
                                        {activity.type === "code_shared" && <Code className="w-4 h-4 text-primary" />}
                                        {activity.type === "question_answered" && <FileText className="w-4 h-4 text-primary" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-foreground">
                                            <span className="font-semibold">{activity.user}</span> {activity.action}
                                        </p>
                                        <p className="text-sm text-muted-foreground">{activity.target}</p>
                                        <div className="flex items-center space-x-2 mt-1">
                                            <span className="text-xs text-muted-foreground">{activity.time}</span>
                                            <Badge variant="outline" className="text-xs">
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
                <Card className="glass-effect crypto-border">
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <Trophy className="w-5 h-5" />
                            <span>Top Contributors</span>
                        </CardTitle>
                        <CardDescription>
                            Community leaders this month
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {topContributors.map((contributor) => (
                                <div key={contributor.rank} className="flex items-center space-x-3 p-3 rounded-lg bg-muted/20">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 flex items-center justify-center text-sm font-bold text-white">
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
                                        <Badge variant="secondary" className="text-xs">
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
            <Card className="glass-effect crypto-border">
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                    <CardDescription>
                        Get started with the most popular features
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2 crypto-border">
                            <MessageSquare className="w-6 h-6" />
                            <span>Start AI Chat</span>
                        </Button>
                        <Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2 crypto-border">
                            <Trophy className="w-6 h-6" />
                            <span>View Leaderboard</span>
                        </Button>
                        <Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2 crypto-border">
                            <Zap className="w-6 h-6" />
                            <span>Mint NFT</span>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
