"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    User,
    Edit,
    Camera,
    Heart,
    MessageSquare,
    Zap,
} from "lucide-react";

interface UserProfile {
    name: string;
    username: string;
    bio: string;
    avatar: string;
    stats: {
        posts: number;
        followers: number;
        nfts: number;
    };
}

interface Post {
    id: string;
    content: string;
    timestamp: Date;
    likes: number;
    isNft: boolean;
    nftValue?: string;
}

const mockUser: UserProfile = {
    name: "John Doe",
    username: "johndoe",
    bio: "Full-stack developer passionate about Web3 and AI.",
    avatar: "/placeholder-avatar.jpg",
    stats: {
        posts: 42,
        followers: 1234,
        nfts: 18,
    },
};

const mockPosts: Post[] = [
    {
        id: "1",
        content: "Just finished building a React performance optimization tool that reduces bundle size by 40%.",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
        likes: 24,
        isNft: true,
        nftValue: "0.15 ETH",
    },
    {
        id: "2",
        content: "Sharing my guide on building effective AI chat interfaces with modern UX patterns.",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6),
        likes: 18,
        isNft: false,
    },
    {
        id: "3",
        content: "Created a complete Web3 authentication system with wallet integration.",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12),
        likes: 31,
        isNft: true,
        nftValue: "0.25 ETH",
    },
];

export function Profile() {
    const [user] = useState<UserProfile>(mockUser);
    const [posts] = useState<Post[]>(mockPosts);

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            {/* Profile Header */}
            <Card className="glass-effect crypto-border">
                <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                        <div className="relative">
                            <Avatar className="w-20 h-20">
                                <AvatarImage src={user.avatar} alt={user.name} />
                                <AvatarFallback>
                                    <User className="w-8 h-8" />
                                </AvatarFallback>
                            </Avatar>
                            <Button
                                size="sm"
                                className="absolute -bottom-1 -right-1 rounded-full w-6 h-6 p-0"
                                variant="outline"
                            >
                                <Camera className="w-3 h-3" />
                            </Button>
                        </div>
                        <div className="flex-1">
                            <h1 className="text-2xl font-bold text-foreground">{user.name}</h1>
                            <p className="text-muted-foreground">@{user.username}</p>
                            <p className="text-sm text-muted-foreground mt-1">{user.bio}</p>
                        </div>
                        <Button variant="outline" size="sm" className="crypto-border">
                            <Edit className="w-4 h-4 mr-2" />
                            Edit
                        </Button>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center justify-center space-x-8 mt-6 pt-6 border-t border-border">
                        <div className="text-center">
                            <div className="text-xl font-bold text-foreground">{user.stats.posts}</div>
                            <div className="text-sm text-muted-foreground">Posts</div>
                        </div>
                        <div className="text-center">
                            <div className="text-xl font-bold text-foreground">{user.stats.followers}</div>
                            <div className="text-sm text-muted-foreground">Followers</div>
                        </div>
                        <div className="text-center">
                            <div className="text-xl font-bold text-foreground">{user.stats.nfts}</div>
                            <div className="text-sm text-muted-foreground">NFTs</div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Posts */}
            <div className="space-y-6">
                <h2 className="text-xl font-semibold text-foreground">Recent Posts</h2>
                {posts.map((post) => (
                    <Card key={post.id} className="glass-effect crypto-border">
                        <CardContent className="p-4">
                            <div className="flex items-start space-x-3">
                                <Avatar className="w-10 h-10">
                                    <AvatarImage src={user.avatar} />
                                    <AvatarFallback>
                                        <User className="w-4 h-4" />
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <div className="flex items-center space-x-2 mb-2">
                                        <span className="font-semibold text-foreground">{user.name}</span>
                                        <span className="text-sm text-muted-foreground">
                                            {post.timestamp.toLocaleDateString()}
                                        </span>
                                        {post.isNft && (
                                            <Badge variant="secondary" className="flex items-center space-x-1">
                                                <Zap className="w-3 h-3" />
                                                <span>NFT</span>
                                            </Badge>
                                        )}
                                    </div>
                                    <p className="text-foreground mb-3">{post.content}</p>

                                    {post.isNft && post.nftValue && (
                                        <div className="p-3 bg-primary/10 rounded-lg border border-primary/20 mb-3">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center space-x-2">
                                                    <Zap className="w-4 h-4 text-primary" />
                                                    <span className="text-sm font-medium text-primary">
                                                        {post.nftValue}
                                                    </span>
                                                </div>
                                                <Button size="sm" variant="outline" className="crypto-border">
                                                    Collect
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex items-center space-x-4">
                                        <Button variant="ghost" size="sm">
                                            <Heart className="w-4 h-4 mr-2" />
                                            {post.likes}
                                        </Button>
                                        <Button variant="ghost" size="sm">
                                            <MessageSquare className="w-4 h-4 mr-2" />
                                            Reply
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
