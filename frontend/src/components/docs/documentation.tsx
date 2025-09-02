"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Search,
    Book,
    FileText,
    Code,
    Zap,
    Users,
    Settings,
    HelpCircle,
    ExternalLink,
    Download,
    Star,
    Eye,
} from "lucide-react";

interface DocSection {
    id: string;
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    articles: number;
    lastUpdated: Date;
    category: string;
}

const docSections: DocSection[] = [
    {
        id: "getting-started",
        title: "Getting Started",
        description: "Learn the basics of SoraITHub and how to get started",
        icon: Book,
        articles: 12,
        lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 24),
        category: "Basics",
    },
    {
        id: "ai-chat",
        title: "AI Chat Bot",
        description: "How to use the AI assistant for coding help and IT support",
        icon: Zap,
        articles: 8,
        lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 48),
        category: "Features",
    },
    {
        id: "nft-minting",
        title: "NFT Minting",
        description: "Create and mint knowledge NFTs on the platform",
        icon: Code,
        articles: 15,
        lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 12),
        category: "Web3",
    },
    {
        id: "social-feed",
        title: "Social Feed",
        description: "Share knowledge, interact with the community, and discover content",
        icon: Users,
        articles: 6,
        lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 36),
        category: "Community",
    },
    {
        id: "api-reference",
        title: "API Reference",
        description: "Complete API documentation for developers",
        icon: Code,
        articles: 25,
        lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 6),
        category: "Development",
    },
    {
        id: "troubleshooting",
        title: "Troubleshooting",
        description: "Common issues and their solutions",
        icon: HelpCircle,
        articles: 18,
        lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 18),
        category: "Support",
    },
];

const popularArticles = [
    {
        title: "How to Connect Your Wallet",
        section: "Getting Started",
        views: 1234,
        rating: 4.8,
    },
    {
        title: "Creating Your First NFT",
        section: "NFT Minting",
        views: 987,
        rating: 4.9,
    },
    {
        title: "AI Chat Best Practices",
        section: "AI Chat Bot",
        views: 856,
        rating: 4.7,
    },
    {
        title: "API Authentication Guide",
        section: "API Reference",
        views: 743,
        rating: 4.6,
    },
];

export function Documentation() {
    const [searchTerm, setSearchTerm] = useState("");

    const filteredSections = docSections.filter(section =>
        section.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        section.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Documentation</h1>
                    <p className="text-muted-foreground">
                        Complete guide to using SoraITHub platform
                    </p>
                </div>
                <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-2" />
                        Download PDF
                    </Button>
                    <Button variant="outline" size="sm">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        API Docs
                    </Button>
                </div>
            </div>

            {/* Search */}
            <Card className="glass-effect crypto-border">
                <CardContent className="p-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <Input
                            placeholder="Search documentation..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Quick Start */}
            <Card className="glass-effect crypto-border">
                <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                        <Book className="w-5 h-5" />
                        <span>Quick Start Guide</span>
                    </CardTitle>
                    <CardDescription>
                        Get up and running with SoraITHub in minutes
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 bg-muted/20 rounded-lg">
                            <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center mb-3">
                                <span className="text-primary font-bold">1</span>
                            </div>
                            <h3 className="font-medium text-foreground mb-2">Connect Wallet</h3>
                            <p className="text-sm text-muted-foreground">
                                Connect your crypto wallet to access Web3 features
                            </p>
                        </div>
                        <div className="p-4 bg-muted/20 rounded-lg">
                            <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center mb-3">
                                <span className="text-primary font-bold">2</span>
                            </div>
                            <h3 className="font-medium text-foreground mb-2">Start AI Chat</h3>
                            <p className="text-sm text-muted-foreground">
                                Ask questions and get help from our AI assistant
                            </p>
                        </div>
                        <div className="p-4 bg-muted/20 rounded-lg">
                            <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center mb-3">
                                <span className="text-primary font-bold">3</span>
                            </div>
                            <h3 className="font-medium text-foreground mb-2">Share Knowledge</h3>
                            <p className="text-sm text-muted-foreground">
                                Create posts and mint NFTs to share your expertise
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Documentation Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredSections.map((section) => {
                    const Icon = section.icon;
                    return (
                        <Card key={section.id} className="glass-effect crypto-border hover:shadow-lg transition-shadow cursor-pointer">
                            <CardHeader>
                                <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                                        <Icon className="w-5 h-5 text-primary" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg">{section.title}</CardTitle>
                                        <Badge variant="secondary" className="text-xs">
                                            {section.category}
                                        </Badge>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <CardDescription className="mb-4">
                                    {section.description}
                                </CardDescription>
                                <div className="flex items-center justify-between text-sm text-muted-foreground">
                                    <span>{section.articles} articles</span>
                                    <span>Updated {section.lastUpdated.toLocaleDateString()}</span>
                                </div>
                                <Button variant="outline" size="sm" className="w-full mt-4">
                                    <FileText className="w-4 h-4 mr-2" />
                                    View Section
                                </Button>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Popular Articles */}
            <Card className="glass-effect crypto-border">
                <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                        <Star className="w-5 h-5" />
                        <span>Popular Articles</span>
                    </CardTitle>
                    <CardDescription>
                        Most viewed and highly rated documentation articles
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {popularArticles.map((article, index) => (
                            <div key={index} className="flex items-center space-x-4 p-4 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors">
                                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold">
                                    {index + 1}
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-medium text-foreground">{article.title}</h3>
                                    <p className="text-sm text-muted-foreground">{article.section}</p>
                                </div>
                                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                                    <div className="flex items-center space-x-1">
                                        <Eye className="w-4 h-4" />
                                        <span>{article.views}</span>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                        <Star className="w-4 h-4 text-yellow-400" />
                                        <span>{article.rating}</span>
                                    </div>
                                </div>
                                <Button variant="ghost" size="sm">
                                    <ExternalLink className="w-4 h-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Support */}
            <Card className="glass-effect crypto-border">
                <CardHeader>
                    <CardTitle>Need Help?</CardTitle>
                    <CardDescription>
                        Can&apos;t find what you&apos;re looking for? We&apos;re here to help!
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2">
                            <HelpCircle className="w-6 h-6" />
                            <span>Contact Support</span>
                        </Button>
                        <Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2">
                            <Users className="w-6 h-6" />
                            <span>Community Forum</span>
                        </Button>
                        <Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2">
                            <Settings className="w-6 h-6" />
                            <span>Feature Request</span>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
