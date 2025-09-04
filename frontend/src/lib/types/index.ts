// Common types used across the application

export interface User {
    id: string;
    name: string;
    username: string;
    email: string;
    avatar: string;
    bio?: string;
    verified: boolean;
    nftCount: number;
    points: number;
    rank?: number;
}

export interface Post {
    id: string;
    author: User;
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

export interface Message {
    id: string;
    type: "user" | "ai";
    content: string;
    timestamp: Date;
    isCode?: boolean;
    language?: string;
}

export interface WalletOption {
    id: string;
    name: string;
    description: string;
    icon: string;
    popular: boolean;
    installed: boolean;
}

export interface LeaderboardEntry {
    rank: number;
    user: User;
    points: number;
    nfts: number;
    contributions: number;
    change: number;
    badges: string[];
}

export interface UserSettings {
    profile: {
        name: string;
        username: string;
        bio: string;
        avatar: string;
    };
    notifications: {
        email: boolean;
        push: boolean;
    };
    appearance: {
        theme: "light" | "dark" | "system";
    };
    security: {
        twoFactor: boolean;
    };
    wallet: {
        connected: boolean;
        address: string;
    };
}

export interface StatCard {
    title: string;
    value: string;
    change: string;
    changeType: "positive" | "negative";
    icon: React.ComponentType<{ className?: string }>;
    description: string;
}

export interface Activity {
    id: string;
    type: "nft_minted" | "ai_chat" | "code_shared" | "question_answered";
    user: string;
    action: string;
    target: string;
    time: string;
    value: string;
}

export interface ChatHistory {
    id: string;
    title: string;
    lastMessage: string;
    timestamp: Date;
    messageCount: number;
    isActive: boolean;
}

export interface ChatSession {
    id: string;
    title: string;
    messages: Message[];
    createdAt: Date;
    updatedAt: Date;
}