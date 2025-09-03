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
    MessageSquare,
    Zap,
    Settings,
    Trophy,
    Code,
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

export function Profile() {
    const [user] = useState<UserProfile>(mockUser);

    return (
        <div className="min-h-screen p-6 cyber-grid">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Profile Header */}
                <Card className="glass-effect border-border/50">
                    <CardContent className="p-8">
                        <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8">
                            <div className="relative">
                                <Avatar className="w-24 h-24">
                                    <AvatarImage src={user.avatar} alt={user.name} />
                                    <AvatarFallback className="bg-primary/20 text-primary">
                                        <User className="w-10 h-10" />
                                    </AvatarFallback>
                                </Avatar>
                                <Button
                                    size="sm"
                                    className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0 crypto-border"
                                    variant="outline"
                                >
                                    <Camera className="w-4 h-4" />
                                </Button>
                            </div>

                            <div className="flex-1 text-center md:text-left">
                                <h1 className="text-3xl font-bold text-foreground mb-2">{user.name}</h1>
                                <p className="text-muted-foreground text-lg mb-3">@{user.username}</p>
                                <p className="text-muted-foreground mb-6 max-w-md mx-auto md:mx-0">{user.bio}</p>

                                <div className="flex flex-col sm:flex-row items-center space-y-3 sm:space-y-0 sm:space-x-4">
                                    <Button className="web3-gradient text-white shadow-lg">
                                        <Edit className="w-4 h-4 mr-2" />
                                        Edit Profile
                                    </Button>
                                    <Button variant="outline" className="crypto-border hover:crypto-border-hover">
                                        <Settings className="w-4 h-4 mr-2" />
                                        Settings
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-3 gap-8 mt-8 pt-8 border-t border-border/50">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-foreground mb-1">{user.stats.posts}</div>
                                <div className="text-sm text-muted-foreground">Posts</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-foreground mb-1">{user.stats.followers}</div>
                                <div className="text-sm text-muted-foreground">Followers</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-foreground mb-1">{user.stats.nfts}</div>
                                <div className="text-sm text-muted-foreground">NFTs</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="glass-effect border-border/50 card-hover">
                        <CardContent className="p-6 text-center">
                            <div className="w-12 h-12 rounded-xl web3-gradient flex items-center justify-center mx-auto mb-4">
                                <Code className="w-6 h-6 text-white" />
                            </div>
                            <h3 className="font-semibold text-foreground mb-2">Code Projects</h3>
                            <p className="text-sm text-muted-foreground mb-4">View your coding projects and contributions</p>
                            <Button variant="outline" size="sm" className="crypto-border">
                                View Projects
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="glass-effect border-border/50 card-hover">
                        <CardContent className="p-6 text-center">
                            <div className="w-12 h-12 rounded-xl web3-gradient flex items-center justify-center mx-auto mb-4">
                                <Trophy className="w-6 h-6 text-white" />
                            </div>
                            <h3 className="font-semibold text-foreground mb-2">Achievements</h3>
                            <p className="text-sm text-muted-foreground mb-4">Track your progress and achievements</p>
                            <Button variant="outline" size="sm" className="crypto-border">
                                View Achievements
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="glass-effect border-border/50 card-hover">
                        <CardContent className="p-6 text-center">
                            <div className="w-12 h-12 rounded-xl web3-gradient flex items-center justify-center mx-auto mb-4">
                                <Zap className="w-6 h-6 text-white" />
                            </div>
                            <h3 className="font-semibold text-foreground mb-2">NFT Collection</h3>
                            <p className="text-sm text-muted-foreground mb-4">Manage your NFT collection and assets</p>
                            <Button variant="outline" size="sm" className="crypto-border">
                                View Collection
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                {/* Recent Activity */}
                <Card className="glass-effect border-border/50">
                    <CardContent className="p-6">
                        <h2 className="text-xl font-semibold text-foreground mb-6">Recent Activity</h2>
                        <div className="space-y-4">
                            <div className="flex items-center space-x-4 p-4 rounded-lg glass-effect-light border border-border/30">
                                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                                    <Code className="w-5 h-5 text-primary" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-foreground font-medium">Created a new React component</p>
                                    <p className="text-sm text-muted-foreground">2 hours ago</p>
                                </div>
                                <Badge variant="secondary" className="crypto-border">
                                    Code
                                </Badge>
                            </div>

                            <div className="flex items-center space-x-4 p-4 rounded-lg glass-effect-light border border-border/30">
                                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                                    <MessageSquare className="w-5 h-5 text-primary" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-foreground font-medium">Answered a question in AI Chat</p>
                                    <p className="text-sm text-muted-foreground">5 hours ago</p>
                                </div>
                                <Badge variant="secondary" className="crypto-border">
                                    Help
                                </Badge>
                            </div>

                            <div className="flex items-center space-x-4 p-4 rounded-lg glass-effect-light border border-border/30">
                                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                                    <Trophy className="w-5 h-5 text-primary" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-foreground font-medium">Earned &quot;Code Master&quot; badge</p>
                                    <p className="text-sm text-muted-foreground">1 day ago</p>
                                </div>
                                <Badge variant="secondary" className="crypto-border">
                                    Achievement
                                </Badge>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
