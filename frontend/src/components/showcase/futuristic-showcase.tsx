"use client";

import { FuturisticCard } from "@/components/ui/futuristic-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Zap,
    Sparkles,
    Code,
    Trophy,
    MessageSquare,
    Users,
    Star,
    Crown,
    Shield,
    Rocket
} from "lucide-react";

export function FuturisticShowcase() {
    return (
        <div className="min-h-screen p-6 cyber-grid">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="text-center space-y-4">
                    <h1 className="text-5xl font-orbitron font-bold text-gradient-animated">
                        Futuristic Web3 Design
                    </h1>
                    <p className="text-xl text-muted-foreground font-space-grotesk max-w-2xl mx-auto">
                        Experience the next generation of IT support platform with cutting-edge Web3 aesthetics
                    </p>
                </div>

                {/* Feature Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <FuturisticCard
                        title="AI-Powered Chat"
                        description="Intelligent assistance for all your IT needs"
                        variant="glow"
                        animation="none"
                    >
                        <div className="space-y-4">
                            <div className="w-12 h-12 rounded-xl web3-gradient flex items-center justify-center mx-auto">
                                <MessageSquare className="w-6 h-6 text-white" />
                            </div>
                            <div className="text-center">
                                <Badge className="crypto-border mb-2">AI Powered</Badge>
                                <p className="text-sm text-muted-foreground">
                                    Get instant help with coding, debugging, and best practices
                                </p>
                            </div>
                        </div>
                    </FuturisticCard>

                    <FuturisticCard
                        title="NFT Rewards"
                        description="Earn unique digital assets for contributions"
                        variant="animated"
                        animation="pulse"
                    >
                        <div className="space-y-4">
                            <div className="w-12 h-12 rounded-xl neon-gradient flex items-center justify-center mx-auto">
                                <Zap className="w-6 h-6 text-white" />
                            </div>
                            <div className="text-center">
                                <Badge className="crypto-border mb-2">Web3 Native</Badge>
                                <p className="text-sm text-muted-foreground">
                                    Mint and trade NFTs based on your achievements
                                </p>
                            </div>
                        </div>
                    </FuturisticCard>

                    <FuturisticCard
                        title="Community Leaderboard"
                        description="Compete and collaborate with top developers"
                        variant="holographic"
                        animation="none"
                    >
                        <div className="space-y-4">
                            <div className="w-12 h-12 rounded-xl web3-gradient flex items-center justify-center mx-auto">
                                <Trophy className="w-6 h-6 text-white" />
                            </div>
                            <div className="text-center">
                                <Badge className="crypto-border mb-2">Competitive</Badge>
                                <p className="text-sm text-muted-foreground">
                                    Climb the ranks and earn recognition
                                </p>
                            </div>
                        </div>
                    </FuturisticCard>
                </div>

                {/* Interactive Elements */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <FuturisticCard
                        title="Interactive Buttons"
                        description="Experience our futuristic button designs"
                        variant="cyber"
                    >
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <Button className="web3-gradient text-white button-glow">
                                    <Sparkles className="w-4 h-4 mr-2" />
                                    Glow Effect
                                </Button>
                                <Button variant="outline" className="crypto-border hover:crypto-border-hover button-glow">
                                    <Code className="w-4 h-4 mr-2" />
                                    Cyber Border
                                </Button>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <Button className="neon-gradient text-white">
                                    <Rocket className="w-4 h-4 mr-2" />
                                    Neon Gradient
                                </Button>
                                <Button variant="outline" className="cyber-border-animated">
                                    <Shield className="w-4 h-4 mr-2" />
                                    Animated Border
                                </Button>
                            </div>
                        </div>
                    </FuturisticCard>

                    <FuturisticCard
                        title="Typography Showcase"
                        description="Modern Web3 typography styles"
                        variant="glow"
                    >
                        <div className="space-y-4">
                            <div>
                                <h3 className="font-orbitron text-lg text-gradient-animated mb-2">
                                    Orbitron Font
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Futuristic monospace font for headings
                                </p>
                            </div>
                            <div>
                                <h3 className="font-space-grotesk text-lg text-foreground mb-2">
                                    Space Grotesk Font
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Modern sans-serif for body text
                                </p>
                            </div>
                            <div>
                                <h3 className="font-inter text-lg text-foreground mb-2">
                                    Inter Font
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Clean and readable for UI elements
                                </p>
                            </div>
                        </div>
                    </FuturisticCard>
                </div>

                {/* Stats with Animations */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {[
                        { icon: Users, value: "10K+", label: "Active Users", color: "text-blue-400" },
                        { icon: Code, value: "50K+", label: "Code Solutions", color: "text-green-400" },
                        { icon: Zap, value: "5K+", label: "NFTs Minted", color: "text-purple-400" },
                        { icon: Star, value: "99%", label: "Satisfaction", color: "text-yellow-400" }
                    ].map((stat) => (
                        <FuturisticCard
                            key={stat.label}
                            variant="glow"
                            animation="none"
                            className="text-center"
                        >
                            <div className="space-y-3">
                                <div className={`w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mx-auto`}>
                                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                                </div>
                                <div>
                                    <div className="text-2xl font-orbitron font-bold text-foreground">
                                        {stat.value}
                                    </div>
                                    <div className="text-sm text-muted-foreground">
                                        {stat.label}
                                    </div>
                                </div>
                            </div>
                        </FuturisticCard>
                    ))}
                </div>

                {/* Call to Action */}
                <FuturisticCard
                    title="Ready to Experience the Future?"
                    description="Join the next generation of IT support platform"
                    variant="animated"
                    animation="none"
                    className="text-center"
                >
                    <div className="space-y-6">
                        <div className="flex justify-center space-x-4">
                            <Button size="lg" className="web3-gradient text-white button-glow">
                                <Crown className="w-5 h-5 mr-2" />
                                Get Started
                            </Button>
                            <Button size="lg" variant="outline" className="crypto-border hover:crypto-border-hover button-glow">
                                <Users className="w-5 h-5 mr-2" />
                                Join Community
                            </Button>
                        </div>
                        <p className="text-sm text-muted-foreground max-w-md mx-auto">
                            Experience cutting-edge Web3 technology with AI-powered assistance and NFT rewards
                        </p>
                    </div>
                </FuturisticCard>
            </div>
        </div>
    );
}
