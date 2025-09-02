"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Search,
    Filter,
    Star,
    GitFork,
    Eye,
    Code,
    FileText,
    Calendar,

    Zap,
    Download,
    ExternalLink,
} from "lucide-react";

interface Repository {
    id: string;
    name: string;
    description: string;
    author: {
        name: string;
        avatar: string;
    };
    language: string;
    stars: number;
    forks: number;
    views: number;
    lastUpdated: Date;
    tags: string[];
    isNft: boolean;
    nftValue?: string;
}

const repositories: Repository[] = [
    {
        id: "1",
        name: "nextjs-auth-system",
        description: "Complete authentication system for Next.js with JWT, OAuth, and Web3 integration",
        author: {
            name: "Alice Johnson",
            avatar: "/placeholder-avatar.jpg",
        },
        language: "TypeScript",
        stars: 234,
        forks: 45,
        views: 1234,
        lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 2),
        tags: ["nextjs", "auth", "jwt", "web3"],
        isNft: true,
        nftValue: "0.08 ETH",
    },
    {
        id: "2",
        name: "react-performance-optimizer",
        description: "Advanced React performance optimization techniques and utilities",
        author: {
            name: "Bob Smith",
            avatar: "/placeholder-avatar.jpg",
        },
        language: "JavaScript",
        stars: 189,
        forks: 32,
        views: 987,
        lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 6),
        tags: ["react", "performance", "optimization"],
        isNft: false,
    },
    {
        id: "3",
        name: "typescript-utilities",
        description: "Collection of useful TypeScript utility types and functions",
        author: {
            name: "Carol Davis",
            avatar: "/placeholder-avatar.jpg",
        },
        language: "TypeScript",
        stars: 156,
        forks: 28,
        views: 756,
        lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 12),
        tags: ["typescript", "utilities", "types"],
        isNft: true,
        nftValue: "0.05 ETH",
    },
];

export function CodeRepository() {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedLanguage, setSelectedLanguage] = useState("all");

    const languages = ["all", "TypeScript", "JavaScript", "Python", "Go", "Rust"];

    const filteredRepos = repositories.filter(repo => {
        const matchesSearch = repo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            repo.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            repo.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesLanguage = selectedLanguage === "all" || repo.language === selectedLanguage;
        return matchesSearch && matchesLanguage;
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Code Repository</h1>
                    <p className="text-muted-foreground">
                        Discover, share, and collect code repositories as NFTs
                    </p>
                </div>
                <Button className="web3-gradient text-white">
                    <Code className="w-4 h-4 mr-2" />
                    Upload Code
                </Button>
            </div>

            {/* Search and Filters */}
            <Card className="glass-effect crypto-border">
                <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                                <Input
                                    placeholder="Search repositories, authors, or tags..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Filter className="w-4 h-4 text-muted-foreground" />
                            <select
                                value={selectedLanguage}
                                onChange={(e) => setSelectedLanguage(e.target.value)}
                                className="px-3 py-2 bg-muted border border-border rounded-md text-sm"
                            >
                                {languages.map(lang => (
                                    <option key={lang} value={lang}>
                                        {lang === "all" ? "All Languages" : lang}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Repositories Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRepos.map((repo) => (
                    <Card key={repo.id} className="glass-effect crypto-border hover:shadow-lg transition-shadow">
                        <CardHeader>
                            <div className="flex items-start justify-between">
                                <div className="flex items-center space-x-3">
                                    <Avatar className="w-10 h-10">
                                        <AvatarImage src={repo.author.avatar} />
                                        <AvatarFallback>{repo.author.name[0]}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <CardTitle className="text-lg">{repo.name}</CardTitle>
                                        <p className="text-sm text-muted-foreground">{repo.author.name}</p>
                                    </div>
                                </div>
                                {repo.isNft && (
                                    <Badge variant="secondary" className="flex items-center space-x-1">
                                        <Zap className="w-3 h-3" />
                                        <span>NFT</span>
                                    </Badge>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent>
                            <CardDescription className="mb-4">
                                {repo.description}
                            </CardDescription>

                            {/* Language and Tags */}
                            <div className="flex items-center space-x-2 mb-4">
                                <Badge variant="outline">{repo.language}</Badge>
                                {repo.tags.slice(0, 2).map((tag, index) => (
                                    <Badge key={index} variant="secondary" className="text-xs">
                                        #{tag}
                                    </Badge>
                                ))}
                                {repo.tags.length > 2 && (
                                    <Badge variant="secondary" className="text-xs">
                                        +{repo.tags.length - 2}
                                    </Badge>
                                )}
                            </div>

                            {/* Stats */}
                            <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                                <div className="flex items-center space-x-4">
                                    <div className="flex items-center space-x-1">
                                        <Star className="w-4 h-4" />
                                        <span>{repo.stars}</span>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                        <GitFork className="w-4 h-4" />
                                        <span>{repo.forks}</span>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                        <Eye className="w-4 h-4" />
                                        <span>{repo.views}</span>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-1">
                                    <Calendar className="w-4 h-4" />
                                    <span>{repo.lastUpdated.toLocaleDateString()}</span>
                                </div>
                            </div>

                            {/* NFT Value */}
                            {repo.isNft && repo.nftValue && (
                                <div className="p-3 bg-primary/10 rounded-lg border border-primary/20 mb-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2">
                                            <Zap className="w-4 h-4 text-primary" />
                                            <span className="text-sm font-medium text-primary">
                                                NFT Value: {repo.nftValue}
                                            </span>
                                        </div>
                                        <Button size="sm" variant="outline" className="crypto-border">
                                            Collect
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex items-center space-x-2">
                                <Button variant="outline" size="sm" className="flex-1">
                                    <Eye className="w-4 h-4 mr-2" />
                                    View
                                </Button>
                                <Button variant="outline" size="sm">
                                    <Download className="w-4 h-4" />
                                </Button>
                                <Button variant="outline" size="sm">
                                    <ExternalLink className="w-4 h-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Empty State */}
            {filteredRepos.length === 0 && (
                <Card className="glass-effect crypto-border">
                    <CardContent className="p-12 text-center">
                        <Code className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-foreground mb-2">No repositories found</h3>
                        <p className="text-muted-foreground mb-4">
                            Try adjusting your search terms or filters
                        </p>
                        <Button variant="outline">
                            <FileText className="w-4 h-4 mr-2" />
                            Browse All Repositories
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
