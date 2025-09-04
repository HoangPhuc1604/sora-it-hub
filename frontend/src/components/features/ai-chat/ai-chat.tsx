"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/common/ui/button";
import { Textarea } from "@/components/common/ui/textarea";
import { Badge } from "@/components/common/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/common/ui/avatar";
import {
    Send,
    Bot,
    User,
    Copy,
    ThumbsUp,
    ThumbsDown,
    Zap,
    Settings,
} from "lucide-react";
import { ChatHistorySidebar } from "./chat-history-sidebar";
import { ChatHistory, ChatSession, Message } from "@/lib/types";
import { MOCK_CHAT_HISTORIES, MOCK_CHAT_SESSIONS } from "@/lib/data/mock-data";


const sampleMessages: Message[] = [
    {
        id: "1",
        type: "ai",
        content: "Hello! I'm your AI assistant for IT support. I can help you with coding questions, debugging, best practices, and technical guidance. What would you like to know?",
        timestamp: new Date(Date.now() - 1000 * 60 * 5),
    },
];

export function AIChat() {
    const [chatHistories, setChatHistories] = useState<ChatHistory[]>(MOCK_CHAT_HISTORIES);
    const [currentChatId, setCurrentChatId] = useState<string>("6"); // Current chat ID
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


    const handleSelectChat = (chatId: string) => {
        setCurrentChatId(chatId);
        // Update chat histories to mark selected as active
        setChatHistories(prev =>
            prev.map(chat => ({
                ...chat,
                isActive: chat.id === chatId
            }))
        );

        // Load messages for selected chat
        const selectedSession = MOCK_CHAT_SESSIONS.find(session => session.id === chatId);
        if (selectedSession) {
            setMessages(selectedSession.messages);
        }
    };

    const handleNewChat = () => {
        const newChatId = Date.now().toString();
        const newChat: ChatHistory = {
            id: newChatId,
            title: "New Chat",
            lastMessage: "Start a new conversation...",
            timestamp: new Date(),
            messageCount: 0,
            isActive: true,
        };

        setChatHistories(prev => [
            newChat,
            ...prev.map(chat => ({ ...chat, isActive: false }))
        ]);
        setCurrentChatId(newChatId);
        setMessages([]);
    };

    const handleDeleteChat = (chatId: string) => {
        setChatHistories(prev => prev.filter(chat => chat.id !== chatId));
        if (chatId === currentChatId) {
            // If deleting current chat, switch to first available chat
            const remainingChats = chatHistories.filter(chat => chat.id !== chatId);
            if (remainingChats.length > 0) {
                handleSelectChat(remainingChats[0].id);
            } else {
                handleNewChat();
            }
        }
    };

    const handleRenameChat = (chatId: string, newTitle: string) => {
        setChatHistories(prev =>
            prev.map(chat =>
                chat.id === chatId ? { ...chat, title: newTitle } : chat
            )
        );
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
                    <pre key={index} className="bg-muted/50 p-4 rounded-lg overflow-x-auto my-2 border border-border/50">
                        <code className="text-sm">{part}</code>
                    </pre>
                );
            }
        });
    };

    return (
        <div className="h-full flex flex-col bg-background cyber-grid">
            {/* Header - Compact */}
            <div className="glass-effect border-b border-border/50 p-3 md:p-4 flex-shrink-0">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-orbitron font-bold text-foreground mb-2">
                                AI Assistant
                            </h1>
                            <p className="text-muted-foreground text-lg">Your intelligent IT support companion</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Badge variant="secondary" className="hidden md:flex items-center space-x-1 crypto-border text-xs">
                            <Zap className="w-3 h-3 text-primary" />
                            <span>AI Powered</span>
                        </Badge>
                        <Button variant="outline" size="sm" className="crypto-border hover:crypto-border-hover h-8">
                            <Settings className="w-4 h-4" />
                            <span className="hidden md:inline ml-1 text-xs">Settings</span>
                        </Button>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden min-h-0">
                {/* Chat Area - Left */}
                <div className="flex-1 flex flex-col min-w-0 min-h-0">
                    {/* Messages - Scrollable Area */}
                    <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-3 md:space-y-4 min-h-0">
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
                            >
                                <div className={`flex space-x-2 md:space-x-3 max-w-[90%] md:max-w-[85%] ${message.type === "user" ? "flex-row-reverse space-x-reverse" : ""}`}>
                                    <Avatar className="w-9 h-9 flex-shrink-0">
                                        <AvatarImage src={message.type === "user" ? "/placeholder-avatar.jpg" : ""} />
                                        <AvatarFallback className={message.type === "user" ? "bg-primary/20 text-primary" : "bg-secondary text-secondary-foreground"}>
                                            {message.type === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className={`flex flex-col space-y-2 ${message.type === "user" ? "items-end" : "items-start"}`}>
                                        <div
                                            className={`px-4 py-3 rounded-xl max-w-full ${message.type === "user"
                                                ? "web3-gradient text-white shadow-lg"
                                                : "glass-effect-light border border-border/50 text-foreground"
                                                }`}
                                        >
                                            <div className="text-sm whitespace-pre-wrap leading-relaxed">
                                                {formatMessage(message.content)}
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                                            <span>{message.timestamp.toLocaleTimeString()}</span>
                                            {message.type === "ai" && (
                                                <div className="flex items-center space-x-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-6 w-6 p-0 hover:bg-primary/10"
                                                        onClick={() => copyToClipboard(message.content)}
                                                    >
                                                        <Copy className="w-3 h-3" />
                                                    </Button>
                                                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 hover:bg-primary/10">
                                                        <ThumbsUp className="w-3 h-3" />
                                                    </Button>
                                                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 hover:bg-red-500/10">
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
                                <div className="flex space-x-3 max-w-[85%]">
                                    <Avatar className="w-9 h-9 flex-shrink-0">
                                        <AvatarFallback className="bg-secondary text-secondary-foreground">
                                            <Bot className="w-4 h-4" />
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="glass-effect-light border border-border/50 px-4 py-3 rounded-xl">
                                        <div className="flex items-center space-x-3">
                                            <div className="flex space-x-1">
                                                <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                                                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                                                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                                            </div>
                                            <span className="text-sm text-muted-foreground">AI is thinking...</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area - Sticky Bottom - Compact */}
                    <div className="flex-shrink-0 p-3 md:p-4 border-t border-border/50 glass-effect">
                        <div className="flex space-x-2 md:space-x-3">
                            <div className="flex-1">
                                <Textarea
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Ask me anything about coding, debugging, best practices..."
                                    className="min-h-[45px] md:min-h-[50px] max-h-[90px] md:max-h-[100px] resize-none glass-effect-light border-border/50 focus:border-primary/50 focus:ring-primary/20 text-sm py-2"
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
                                className="web3-gradient text-white shadow-lg hover:web3-gradient-hover button-glow self-end h-[45px] md:h-[50px] px-3"
                            >
                                <Send className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Chat History Sidebar - Right */}
                <ChatHistorySidebar
                    chatHistories={chatHistories}
                    currentChatId={currentChatId}
                    onSelectChat={handleSelectChat}
                    onNewChat={handleNewChat}
                    onDeleteChat={handleDeleteChat}
                    onRenameChat={handleRenameChat}
                />
            </div>
        </div>
    );
}
