// Mock data for development and testing

import { User, Post, Message, LeaderboardEntry, StatCard, Activity } from "@/lib/types";
import { Users, MessageSquare, Zap, Trophy } from "lucide-react";

export const MOCK_USER: User = {
    id: "1",
    name: "John Doe",
    username: "johndoe",
    email: "john@example.com",
    avatar: "/placeholder-avatar.jpg",
    bio: "Full-stack developer passionate about Web3 and AI.",
    verified: true,
    nftCount: 18,
    points: 1234,
    rank: 42,
};

export const MOCK_STATS: StatCard[] = [
    {
        title: "Total Users",
        value: "12,543",
        change: "+12.5%",
        changeType: "positive",
        icon: Users,
        description: "Active community members",
    },
    {
        title: "AI Interactions",
        value: "8,432",
        change: "+23.1%",
        changeType: "positive",
        icon: MessageSquare,
        description: "Chat sessions this month",
    },
    {
        title: "NFTs Minted",
        value: "3,247",
        change: "+8.7%",
        changeType: "positive",
        icon: Zap,
        description: "Knowledge tokens created",
    },
    {
        title: "Leaderboard Rank",
        value: "#42",
        change: "+5",
        changeType: "positive",
        icon: Trophy,
        description: "Your current ranking",
    },
];

export const MOCK_ACTIVITIES: Activity[] = [
    {
        id: "1",
        type: "nft_minted",
        user: "Alice Johnson",
        action: "minted an NFT",
        target: "React Best Practices Guide",
        time: "2 minutes ago",
        value: "0.05 ETH",
    },
    {
        id: "2",
        type: "ai_chat",
        user: "Bob Smith",
        action: "completed AI chat session",
        target: "JavaScript Optimization",
        time: "5 minutes ago",
        value: "15 tokens",
    },
    {
        id: "3",
        type: "code_shared",
        user: "Carol Davis",
        action: "shared code repository",
        target: "Next.js Authentication",
        time: "12 minutes ago",
        value: "25 likes",
    },
    {
        id: "4",
        type: "question_answered",
        user: "David Wilson",
        action: "answered question",
        target: "TypeScript Generics",
        time: "18 minutes ago",
        value: "8 upvotes",
    },
];

export const MOCK_LEADERBOARD: LeaderboardEntry[] = [
    {
        rank: 1,
        user: {
            id: "1",
            name: "Alice Johnson",
            username: "alice",
            email: "alice@example.com",
            avatar: "/placeholder-avatar.jpg",
            verified: true,
            nftCount: 23,
            points: 2847,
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
            id: "2",
            name: "Bob Smith",
            username: "bob",
            email: "bob@example.com",
            avatar: "/placeholder-avatar.jpg",
            verified: true,
            nftCount: 18,
            points: 2156,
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
            id: "3",
            name: "Carol Davis",
            username: "carol",
            email: "carol@example.com",
            avatar: "/placeholder-avatar.jpg",
            verified: false,
            nftCount: 15,
            points: 1923,
        },
        points: 1923,
        nfts: 15,
        contributions: 98,
        change: 15,
        badges: ["Rising Star", "Community Helper"],
    },
];

export const MOCK_POSTS: Post[] = [
    {
        id: "1",
        author: {
            id: "1",
            name: "Alice Johnson",
            username: "alice",
            email: "alice@example.com",
            avatar: "/placeholder-avatar.jpg",
            verified: true,
            nftCount: 23,
            points: 2847,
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
            id: "2",
            name: "Bob Smith",
            username: "bob",
            email: "bob@example.com",
            avatar: "/placeholder-avatar.jpg",
            verified: false,
            nftCount: 15,
            points: 2156,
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
];

export const MOCK_MESSAGES: Message[] = [
    {
        id: "1",
        type: "ai",
        content: "Hello! I'm your AI assistant for IT support. I can help you with coding questions, debugging, best practices, and technical guidance. What would you like to know?",
        timestamp: new Date(Date.now() - 1000 * 60 * 5),
    },
];
