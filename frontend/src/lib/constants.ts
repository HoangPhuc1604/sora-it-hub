// Application constants

export const APP_CONFIG = {
    name: "SoraITHub",
    description: "IT Support Platform with AI & NFT",
    version: "0.1.0",
    url: "https://soraithub.com",
} as const;

export const NAVIGATION_ITEMS = [
    {
        name: "Dashboard",
        href: "/",
        icon: "LayoutDashboard",
        badge: null,
    },
    {
        name: "AI Chat Bot",
        href: "/ai-chat",
        icon: "MessageSquare",
        badge: "AI",
    },
    {
        name: "Social Feed",
        href: "/social-feed",
        icon: "Users",
        badge: "NFT",
    },
    {
        name: "Leaderboard",
        href: "/leaderboard",
        icon: "Trophy",
        badge: null,
    },
] as const;

export const QUICK_ACTIONS = [
    {
        name: "Connect Wallet",
        icon: "Wallet",
        action: "connect-wallet",
    },
    {
        name: "Profile",
        icon: "User",
        href: "/profile",
    },
    {
        name: "Settings",
        icon: "Settings",
        href: "/settings",
    },
] as const;

export const WALLET_OPTIONS = [
    {
        id: "metamask",
        name: "MetaMask",
        description: "Connect using browser extension",
        icon: "🦊",
        popular: true,
        installed: true,
    },
    {
        id: "walletconnect",
        name: "WalletConnect",
        description: "Connect using mobile wallet",
        icon: "🔗",
        popular: true,
        installed: true,
    },
    {
        id: "coinbase",
        name: "Coinbase Wallet",
        description: "Connect using Coinbase extension",
        icon: "🔵",
        popular: true,
        installed: false,
    },
    {
        id: "trust",
        name: "Trust Wallet",
        description: "Connect using Trust Wallet",
        icon: "🛡️",
        popular: false,
        installed: false,
    },
    {
        id: "phantom",
        name: "Phantom",
        description: "Connect using Phantom wallet",
        icon: "👻",
        popular: false,
        installed: false,
    },
    {
        id: "ledger",
        name: "Ledger",
        description: "Connect using Ledger hardware wallet",
        icon: "🔒",
        popular: false,
        installed: false,
    },
] as const;

export const QUICK_PROMPTS = [
    {
        title: "Code Review",
        prompt: "Review this code and suggest improvements:",
        icon: "Code",
    },
    {
        title: "Debug Help",
        prompt: "Help me debug this error:",
        icon: "Lightbulb",
    },
    {
        title: "Best Practices",
        prompt: "What are the best practices for:",
        icon: "FileText",
    },
    {
        title: "Architecture",
        prompt: "Design a system architecture for:",
        icon: "Settings",
    },
] as const;

export const LEADERBOARD_CATEGORIES = [
    { id: "all", name: "Overall", icon: "Trophy" },
    { id: "nft", name: "NFT Creators", icon: "Zap" },
    { id: "ai", name: "AI Interactions", icon: "MessageSquare" },
    { id: "code", name: "Code Contributors", icon: "Code" },
] as const;
