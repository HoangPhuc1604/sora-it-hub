"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    TrendingUp,
    TrendingDown,
    Users,
    MessageSquare,
    Zap,

    DollarSign,
    Activity,
    BarChart3,
    PieChart,
    Calendar,
    Download,

} from "lucide-react";

const metrics = [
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
        title: "Revenue",
        value: "$45,678",
        change: "+15.3%",
        changeType: "positive" as const,
        icon: DollarSign,
        description: "Platform revenue",
    },
];

const chartData = [
    { month: "Jan", users: 8500, nfts: 1200, revenue: 32000 },
    { month: "Feb", users: 9200, nfts: 1450, revenue: 35000 },
    { month: "Mar", users: 9800, nfts: 1680, revenue: 38000 },
    { month: "Apr", users: 10500, nfts: 1920, revenue: 42000 },
    { month: "May", users: 11200, nfts: 2100, revenue: 45000 },
    { month: "Jun", users: 12543, nfts: 3247, revenue: 45678 },
];

const topContent = [
    {
        title: "React Performance Guide",
        author: "Alice Johnson",
        views: 1234,
        nftValue: "0.15 ETH",
        type: "NFT",
    },
    {
        title: "TypeScript Best Practices",
        author: "Bob Smith",
        views: 987,
        nftValue: "0.12 ETH",
        type: "NFT",
    },
    {
        title: "Next.js Authentication",
        author: "Carol Davis",
        views: 856,
        nftValue: "0.08 ETH",
        type: "Code",
    },
    {
        title: "AI Chat Session: Debugging",
        author: "David Wilson",
        views: 743,
        nftValue: null,
        type: "AI",
    },
];

export function Analytics() {
    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Analytics</h1>
                    <p className="text-muted-foreground">
                        Platform insights and performance metrics
                    </p>
                </div>
                <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm">
                        <Calendar className="w-4 h-4 mr-2" />
                        Last 30 Days
                    </Button>
                    <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-2" />
                        Export
                    </Button>
                </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {metrics.map((metric) => {
                    const Icon = metric.icon;
                    return (
                        <Card key={metric.title} className="glass-effect crypto-border">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    {metric.title}
                                </CardTitle>
                                <Icon className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-foreground">{metric.value}</div>
                                <div className="flex items-center space-x-1 text-xs">
                                    {metric.changeType === "positive" ? (
                                        <TrendingUp className="h-3 w-3 text-green-400" />
                                    ) : (
                                        <TrendingDown className="h-3 w-3 text-red-400" />
                                    )}
                                    <span className={metric.changeType === "positive" ? "text-green-400" : "text-red-400"}>
                                        {metric.change}
                                    </span>
                                    <span className="text-muted-foreground">from last month</span>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">{metric.description}</p>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Growth Chart */}
                <Card className="lg:col-span-2 glass-effect crypto-border">
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <BarChart3 className="w-5 h-5" />
                            <span>Growth Trends</span>
                        </CardTitle>
                        <CardDescription>
                            Platform growth over the last 6 months
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {chartData.map((data) => (
                                <div key={data.month} className="flex items-center space-x-4">
                                    <div className="w-12 text-sm font-medium text-muted-foreground">
                                        {data.month}
                                    </div>
                                    <div className="flex-1 space-y-2">
                                        <div className="flex items-center space-x-2">
                                            <div className="w-16 text-xs text-muted-foreground">Users</div>
                                            <div className="flex-1 bg-muted rounded-full h-2">
                                                <div
                                                    className="bg-primary h-2 rounded-full"
                                                    style={{ width: `${(data.users / 13000) * 100}%` }}
                                                ></div>
                                            </div>
                                            <div className="w-12 text-xs text-foreground">{data.users.toLocaleString()}</div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <div className="w-16 text-xs text-muted-foreground">NFTs</div>
                                            <div className="flex-1 bg-muted rounded-full h-2">
                                                <div
                                                    className="bg-green-500 h-2 rounded-full"
                                                    style={{ width: `${(data.nfts / 3500) * 100}%` }}
                                                ></div>
                                            </div>
                                            <div className="w-12 text-xs text-foreground">{data.nfts.toLocaleString()}</div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <div className="w-16 text-xs text-muted-foreground">Revenue</div>
                                            <div className="flex-1 bg-muted rounded-full h-2">
                                                <div
                                                    className="bg-yellow-500 h-2 rounded-full"
                                                    style={{ width: `${(data.revenue / 50000) * 100}%` }}
                                                ></div>
                                            </div>
                                            <div className="w-12 text-xs text-foreground">${data.revenue.toLocaleString()}</div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Top Content */}
                <Card className="glass-effect crypto-border">
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <PieChart className="w-5 h-5" />
                            <span>Top Content</span>
                        </CardTitle>
                        <CardDescription>
                            Most popular content this month
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {topContent.map((content, index) => (
                                <div key={index} className="flex items-center space-x-3 p-3 rounded-lg bg-muted/20">
                                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold">
                                        {index + 1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-medium text-foreground truncate">
                                            {content.title}
                                        </h4>
                                        <p className="text-xs text-muted-foreground">{content.author}</p>
                                        <div className="flex items-center space-x-2 mt-1">
                                            <span className="text-xs text-muted-foreground">{content.views} views</span>
                                            {content.nftValue && (
                                                <Badge variant="secondary" className="text-xs">
                                                    {content.nftValue}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                    <Badge variant="outline" className="text-xs">
                                        {content.type}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Activity Overview */}
            <Card className="glass-effect crypto-border">
                <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                        <Activity className="w-5 h-5" />
                        <span>Activity Overview</span>
                    </CardTitle>
                    <CardDescription>
                        Platform activity breakdown by category
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-4">
                            <h4 className="font-medium text-foreground">AI Interactions</h4>
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Chat Sessions</span>
                                    <span className="text-foreground">8,432</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Avg. Session Time</span>
                                    <span className="text-foreground">12.5 min</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Success Rate</span>
                                    <span className="text-green-400">94.2%</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h4 className="font-medium text-foreground">NFT Activity</h4>
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Total Minted</span>
                                    <span className="text-foreground">3,247</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Avg. Value</span>
                                    <span className="text-foreground">0.08 ETH</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Collection Rate</span>
                                    <span className="text-green-400">87.3%</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h4 className="font-medium text-foreground">Community</h4>
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Active Users</span>
                                    <span className="text-foreground">12,543</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">New Signups</span>
                                    <span className="text-foreground">1,234</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Retention Rate</span>
                                    <span className="text-green-400">78.9%</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
