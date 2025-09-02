"use client";

import { useState, useRef, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Send,
    Bot,
    User,
    Copy,
    ThumbsUp,
    ThumbsDown,
    Zap,
    Code,
    FileText,
    Lightbulb,
    Settings,
    RotateCcw,
} from "lucide-react";

interface Message {
    id: string;
    type: "user" | "ai";
    content: string;
    timestamp: Date;
    isCode?: boolean;
    language?: string;
}

const quickPrompts = [
    {
        title: "Code Review",
        prompt: "Review this code and suggest improvements:",
        icon: Code,
    },
    {
        title: "Debug Help",
        prompt: "Help me debug this error:",
        icon: Lightbulb,
    },
    {
        title: "Best Practices",
        prompt: "What are the best practices for:",
        icon: FileText,
    },
    {
        title: "Architecture",
        prompt: "Design a system architecture for:",
        icon: Settings,
    },
];

const sampleMessages: Message[] = [
    {
        id: "1",
        type: "ai",
        content: "Hello! I'm your AI assistant for IT support. I can help you with coding questions, debugging, best practices, and technical guidance. What would you like to know?",
        timestamp: new Date(Date.now() - 1000 * 60 * 5),
    },
];

export function AIChat() {
    const [messages, setMessages] = useState<Message[]>(sampleMessages);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            type: "user",
            content: input.trim(),
            timestamp: new Date(),
        };

        setMessages(prev => [...prev, userMessage]);
        setInput("");
        setIsLoading(true);

        // Simulate AI response
        setTimeout(() => {
            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                type: "ai",
                content: `I understand you're asking about "${input.trim()}". This is a simulated AI response. In a real implementation, this would connect to an AI service like OpenAI, Anthropic, or a custom model to provide intelligent responses to your IT questions.`,
                timestamp: new Date(),
            };
            setMessages(prev => [...prev, aiMessage]);
            setIsLoading(false);
        }, 1500);
    };

    const handleQuickPrompt = (prompt: string) => {
        setInput(prompt);
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
    };

    const formatMessage = (content: string) => {
        // Simple code block detection
        const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
        const parts = content.split(codeBlockRegex);

        return parts.map((part, index) => {
            if (index % 3 === 0) {
                // Regular text
                return <span key={index}>{part}</span>;
            } else if (index % 3 === 1) {
                // Language identifier
                return null;
            } else {
                // Code content
                return (
                    <pre key={index} className="bg-muted p-4 rounded-lg overflow-x-auto my-2">
                        <code>{part}</code>
                    </pre>
                );
            }
        });
    };

    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                        <Bot className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">AI Chat Bot</h1>
                        <p className="text-muted-foreground">Your intelligent IT assistant</p>
                    </div>
                </div>
                <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="flex items-center space-x-1">
                        <Zap className="w-3 h-3" />
                        <span>AI Powered</span>
                    </Badge>
                    <Button variant="outline" size="sm">
                        <Settings className="w-4 h-4 mr-2" />
                        Settings
                    </Button>
                </div>
            </div>

            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                {/* Chat Area */}
                <div className="flex-1 flex flex-col min-w-0">
                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
                            >
                                <div className={`flex space-x-3 max-w-[80%] ${message.type === "user" ? "flex-row-reverse space-x-reverse" : ""}`}>
                                    <Avatar className="w-8 h-8 flex-shrink-0">
                                        <AvatarImage src={message.type === "user" ? "/placeholder-avatar.jpg" : ""} />
                                        <AvatarFallback>
                                            {message.type === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className={`flex flex-col space-y-1 ${message.type === "user" ? "items-end" : "items-start"}`}>
                                        <div
                                            className={`px-4 py-2 rounded-lg ${message.type === "user"
                                                ? "bg-primary text-primary-foreground"
                                                : "bg-muted text-foreground"
                                                }`}
                                        >
                                            <div className="text-sm whitespace-pre-wrap">
                                                {formatMessage(message.content)}
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                                            <span>{message.timestamp.toLocaleTimeString()}</span>
                                            {message.type === "ai" && (
                                                <div className="flex items-center space-x-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-6 w-6 p-0"
                                                        onClick={() => copyToClipboard(message.content)}
                                                    >
                                                        <Copy className="w-3 h-3" />
                                                    </Button>
                                                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                                        <ThumbsUp className="w-3 h-3" />
                                                    </Button>
                                                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                                        <ThumbsDown className="w-3 h-3" />
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="flex space-x-3 max-w-[80%]">
                                    <Avatar className="w-8 h-8 flex-shrink-0">
                                        <AvatarFallback>
                                            <Bot className="w-4 h-4" />
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="bg-muted px-4 py-2 rounded-lg">
                                        <div className="flex items-center space-x-2">
                                            <div className="flex space-x-1">
                                                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                                                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                                                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                                            </div>
                                            <span className="text-sm text-muted-foreground">AI is thinking...</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-6 border-t border-border">
                        <div className="flex space-x-4">
                            <div className="flex-1">
                                <Textarea
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Ask me anything about coding, debugging, best practices, or IT topics..."
                                    className="min-h-[60px] resize-none"
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSendMessage();
                                        }
                                    }}
                                />
                            </div>
                            <Button
                                onClick={handleSendMessage}
                                disabled={!input.trim() || isLoading}
                                className="web3-gradient text-white"
                            >
                                <Send className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Quick Prompts Sidebar */}
                <div className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-border p-4 lg:p-6 bg-muted/20">
                    <h3 className="text-lg font-semibold text-foreground mb-4">Quick Prompts</h3>
                    <div className="space-y-3">
                        {quickPrompts.map((prompt, index) => (
                            <Button
                                key={index}
                                variant="outline"
                                className="w-full justify-start h-auto p-4 crypto-border"
                                onClick={() => handleQuickPrompt(prompt.prompt)}
                            >
                                <div className="flex items-start space-x-3">
                                    <prompt.icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
                                    <div className="text-left">
                                        <div className="font-medium">{prompt.title}</div>
                                        <div className="text-sm text-muted-foreground">{prompt.prompt}</div>
                                    </div>
                                </div>
                            </Button>
                        ))}
                    </div>

                    <div className="mt-8">
                        <h4 className="text-sm font-medium text-foreground mb-3">Recent Conversations</h4>
                        <div className="space-y-2">
                            <Button variant="ghost" size="sm" className="w-full justify-start">
                                <RotateCcw className="w-4 h-4 mr-2" />
                                React Performance Optimization
                            </Button>
                            <Button variant="ghost" size="sm" className="w-full justify-start">
                                <RotateCcw className="w-4 h-4 mr-2" />
                                TypeScript Best Practices
                            </Button>
                            <Button variant="ghost" size="sm" className="w-full justify-start">
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Next.js Authentication
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
