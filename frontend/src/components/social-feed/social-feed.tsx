"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Heart,
    MessageCircle,
    Share,
    MoreHorizontal,
    Code,
    FileText,
    Zap,
    TrendingUp,
    Filter,
    Search,
    Plus,
    Crown,
    Star,
} from "lucide-react";

interface Post {
    id: string;
    author: {
        name: string;
        avatar: string;
        verified: boolean;
        nftCount: number;
    };
    content: string;
    type: "text" | "code" | "image" | "nft";
    timestamp: Date;
    likes: number;
    comments: number;
    shares: number;
    nftValue?: string;
    isLiked: boolean;
    tags: string[];
}

const samplePosts: Post[] = [
    {
        id: "1",
        author: {
            name: "Alice Johnson",
            avatar: "/placeholder-avatar.jpg",
            verified: true,
            nftCount: 23,
        },
        content: "Just discovered this amazing React optimization technique! 🚀\n\n```javascript\nconst MemoizedComponent = React.memo(({ data }) => {\n  return <div>{data.map(item => <Item key={item.id} {...item} />)}</div>\n});\n```\n\nThis can improve performance by up to 40% in large lists!",
        type: "code",
        timestamp: new Date(Date.now() - 1000 * 60 * 30),
        likes: 42,
        comments: 8,
        shares: 12,
        nftValue: "0.05 ETH",
        isLiked: false,
        tags: ["react", "performance", "optimization"],
    },
    {
        id: "2",
        author: {
            name: "Bob Smith",
            avatar: "/placeholder-avatar.jpg",
            verified: false,
            nftCount: 15,
        },
        content: "Minted my first knowledge NFT! 🎉\n\nThis comprehensive guide on TypeScript generics is now available as an NFT. Perfect for developers looking to master advanced TypeScript concepts.\n\n#TypeScript #NFT #Web3 #Education",
        type: "nft",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
        likes: 28,
        comments: 15,
        shares: 7,
        nftValue: "0.12 ETH",
        isLiked: true,
        tags: ["typescript", "nft", "web3", "education"],
    },
    {
        id: "3",
        author: {
            name: "Carol Davis",
            avatar: "/placeholder-avatar.jpg",
            verified: true,
            nftCount: 31,
        },
        content: "Sharing my latest project: A full-stack Next.js application with authentication, real-time chat, and NFT integration. The code is open source and available on GitHub!\n\nKey features:\n- Next.js 14 with App Router\n- Prisma + PostgreSQL\n- NextAuth.js\n- Web3 integration\n- Real-time messaging",
        type: "text",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4),
        likes: 67,
        comments: 23,
        shares: 18,
        isLiked: false,
        tags: ["nextjs", "fullstack", "opensource", "web3"],
    },
];

export function SocialFeed() {
    const [posts, setPosts] = useState<Post[]>(samplePosts);
    const [newPost, setNewPost] = useState("");
    const [selectedType, setSelectedType] = useState<"text" | "code" | "nft">("text");

    const handleLike = (postId: string) => {
        setPosts(prev => prev.map(post =>
            post.id === postId
                ? {
                    ...post,
                    isLiked: !post.isLiked,
                    likes: post.isLiked ? post.likes - 1 : post.likes + 1
                }
                : post
        ));
    };

    const handleCreatePost = () => {
        if (!newPost.trim()) return;

        const post: Post = {
            id: Date.now().toString(),
            author: {
                name: "You",
                avatar: "/placeholder-avatar.jpg",
                verified: false,
                nftCount: 5,
            },
            content: newPost,
            type: selectedType,
            timestamp: new Date(),
            likes: 0,
            comments: 0,
            shares: 0,
            nftValue: selectedType === "nft" ? "0.01 ETH" : undefined,
            isLiked: false,
            tags: [],
        };

        setPosts(prev => [post, ...prev]);
        setNewPost("");
    };

    const formatContent = (content: string) => {
        const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
        const parts = content.split(codeBlockRegex);

        return parts.map((part, index) => {
            if (index % 3 === 0) {
                return <span key={index}>{part}</span>;
            } else if (index % 3 === 1) {
                return null;
            } else {
                return (
                    <pre key={index} className="bg-muted p-4 rounded-lg overflow-x-auto my-2">
                        <code>{part}</code>
                    </pre>
                );
            }
        });
    };

    return (
        <div className="min-h-screen p-6 cyber-grid">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">Social Feed</h1>
                        <p className="text-muted-foreground text-lg">Share knowledge, mint NFTs, and connect with the IT community</p>
                    </div>
                    <div className="flex items-center space-x-3">
                        <Button variant="outline" size="sm" className="crypto-border hover:crypto-border-hover">
                            <Filter className="w-4 h-4 mr-2" />
                            Filter
                        </Button>
                        <Button variant="outline" size="sm" className="crypto-border hover:crypto-border-hover">
                            <Search className="w-4 h-4 mr-2" />
                            Search
                        </Button>
                    </div>
                </div>

                {/* Create Post */}
                <Card className="glass-effect border-border/50">
                    <CardHeader>
                        <div className="flex items-center space-x-3">
                            <Avatar className="w-10 h-10">
                                <AvatarImage src="/placeholder-avatar.jpg" />
                                <AvatarFallback className="bg-primary/20 text-primary">
                                    <Plus className="w-5 h-5" />
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                                <Textarea
                                    value={newPost}
                                    onChange={(e) => setNewPost(e.target.value)}
                                    placeholder="Share your knowledge, code, or mint an NFT..."
                                    className="min-h-[100px] resize-none border-0 p-0 focus-visible:ring-0 glass-effect-light"
                                />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                                <Button
                                    variant={selectedType === "text" ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setSelectedType("text")}
                                    className={selectedType === "text" ? "web3-gradient text-white" : "crypto-border"}
                                >
                                    <FileText className="w-4 h-4 mr-2" />
                                    Text
                                </Button>
                                <Button
                                    variant={selectedType === "code" ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setSelectedType("code")}
                                    className={selectedType === "code" ? "web3-gradient text-white" : "crypto-border"}
                                >
                                    <Code className="w-4 h-4 mr-2" />
                                    Code
                                </Button>
                                <Button
                                    variant={selectedType === "nft" ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setSelectedType("nft")}
                                    className={selectedType === "nft" ? "web3-gradient text-white" : "crypto-border"}
                                >
                                    <Zap className="w-4 h-4 mr-2" />
                                    Mint NFT
                                </Button>
                            </div>
                            <Button
                                onClick={handleCreatePost}
                                disabled={!newPost.trim()}
                                className="web3-gradient text-white shadow-lg button-glow"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                {selectedType === "nft" ? "Mint & Post" : "Post"}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Posts Feed */}
                <div className="space-y-8">
                    {posts.map((post) => (
                        <Card key={post.id} className="glass-effect border-border/50 card-hover">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <Avatar className="w-10 h-10">
                                            <AvatarImage src={post.author.avatar} />
                                            <AvatarFallback>{post.author.name[0]}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <div className="flex items-center space-x-2">
                                                <h3 className="font-semibold text-foreground">{post.author.name}</h3>
                                                {post.author.verified && (
                                                    <Crown className="w-4 h-4 text-yellow-400" />
                                                )}
                                                <Badge variant="secondary" className="text-xs">
                                                    {post.author.nftCount} NFTs
                                                </Badge>
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                {post.timestamp.toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                    <Button variant="ghost" size="sm">
                                        <MoreHorizontal className="w-4 h-4" />
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {/* Post Content */}
                                    <div className="text-foreground whitespace-pre-wrap">
                                        {formatContent(post.content)}
                                    </div>

                                    {/* Tags */}
                                    {post.tags.length > 0 && (
                                        <div className="flex flex-wrap gap-2">
                                            {post.tags.map((tag, index) => (
                                                <Badge key={index} variant="outline" className="text-xs">
                                                    #{tag}
                                                </Badge>
                                            ))}
                                        </div>
                                    )}

                                    {/* NFT Value */}
                                    {post.nftValue && (
                                        <div className="flex items-center space-x-2 p-3 bg-primary/10 rounded-lg border border-primary/20">
                                            <Zap className="w-5 h-5 text-primary" />
                                            <span className="text-sm font-medium text-primary">
                                                NFT Value: {post.nftValue}
                                            </span>
                                            <Badge variant="secondary" className="text-xs">
                                                <TrendingUp className="w-3 h-3 mr-1" />
                                                +12%
                                            </Badge>
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className="flex items-center justify-between pt-4 border-t border-border">
                                        <div className="flex items-center space-x-6">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleLike(post.id)}
                                                className={post.isLiked ? "text-red-500" : ""}
                                            >
                                                <Heart className={`w-4 h-4 mr-2 ${post.isLiked ? "fill-current" : ""}`} />
                                                {post.likes}
                                            </Button>
                                            <Button variant="ghost" size="sm">
                                                <MessageCircle className="w-4 h-4 mr-2" />
                                                {post.comments}
                                            </Button>
                                            <Button variant="ghost" size="sm">
                                                <Share className="w-4 h-4 mr-2" />
                                                {post.shares}
                                            </Button>
                                        </div>
                                        {post.type === "nft" && (
                                            <Button variant="outline" size="sm" className="crypto-border">
                                                <Star className="w-4 h-4 mr-2" />
                                                Collect NFT
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
}
