"use client";

import { useState } from "react";
import { Button } from "@/components/common/ui/button";
import { Badge } from "@/components/common/ui/badge";
import {
    MessageSquare,
    Plus,
    MoreHorizontal,
    Trash2,
    Edit3,
    Clock,
    MessageCircle,
} from "lucide-react";
import { ChatHistory } from "@/lib/types";

interface ChatHistorySidebarProps {
    chatHistories: ChatHistory[];
    currentChatId: string | null;
    onSelectChat: (chatId: string) => void;
    onNewChat: () => void;
    onDeleteChat: (chatId: string) => void;
    onRenameChat: (chatId: string, newTitle: string) => void;
}

export function ChatHistorySidebar({
    chatHistories,
    currentChatId,
    onSelectChat,
    onNewChat,
    onDeleteChat,
    onRenameChat,
}: ChatHistorySidebarProps) {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editTitle, setEditTitle] = useState("");

    const handleStartEdit = (chat: ChatHistory) => {
        setEditingId(chat.id);
        setEditTitle(chat.title);
    };

    const handleSaveEdit = () => {
        if (editingId && editTitle.trim()) {
            onRenameChat(editingId, editTitle.trim());
            setEditingId(null);
            setEditTitle("");
        }
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setEditTitle("");
    };

    const formatTime = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / (1000 * 60));
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (minutes < 1) return "Just now";
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        return date.toLocaleDateString();
    };

    return (
        <div className="hidden lg:block w-80 border-l border-border/50 glass-effect-light p-4 flex-shrink-0 overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                    <MessageSquare className="w-4 h-4 text-primary" />
                    <h3 className="text-base font-semibold text-foreground">Chat History</h3>
                </div>
                <Button
                    onClick={onNewChat}
                    size="sm"
                    className="web3-gradient text-white shadow-lg hover:web3-gradient-hover button-glow h-8 px-3"
                >
                    <Plus className="w-3 h-3 mr-1" />
                    New
                </Button>
            </div>

            {/* Chat List */}
            <div className="space-y-1">
                {chatHistories.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No chat history yet</p>
                        <p className="text-xs">Start a new conversation!</p>
                    </div>
                ) : (
                    chatHistories.map((chat) => (
                        <div
                            key={chat.id}
                            className={`group relative rounded-lg border transition-all duration-200 ${chat.id === currentChatId
                                ? "crypto-border bg-primary/5 border-primary/30"
                                : "border-border/30 hover:border-border/50 hover:bg-muted/30"
                                }`}
                        >
                            <Button
                                variant="ghost"
                                className={`w-full justify-start h-auto p-3 text-left ${chat.id === currentChatId ? "bg-transparent" : ""
                                    }`}
                                onClick={() => onSelectChat(chat.id)}
                            >
                                <div className="flex-1 min-w-0">
                                    {editingId === chat.id ? (
                                        <input
                                            type="text"
                                            value={editTitle}
                                            onChange={(e) => setEditTitle(e.target.value)}
                                            onBlur={handleSaveEdit}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") {
                                                    handleSaveEdit();
                                                } else if (e.key === "Escape") {
                                                    handleCancelEdit();
                                                }
                                            }}
                                            className="w-full bg-transparent border-none outline-none text-sm font-medium text-foreground"
                                            autoFocus
                                        />
                                    ) : (
                                        <div className="font-medium text-sm text-foreground truncate mb-1">
                                            {chat.title}
                                        </div>
                                    )}
                                    <div className="text-xs text-muted-foreground truncate mb-2">
                                        {chat.lastMessage}
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2">
                                            <Clock className="w-3 h-3" />
                                            <span className="text-xs text-muted-foreground">
                                                {formatTime(chat.timestamp)}
                                            </span>
                                        </div>
                                        <Badge variant="secondary" className="text-xs h-5 px-2">
                                            {chat.messageCount}
                                        </Badge>
                                    </div>
                                </div>
                            </Button>

                            {/* Action Buttons */}
                            {chat.id === currentChatId && (
                                <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <div className="flex space-x-1">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-6 w-6 p-0 hover:bg-primary/10"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleStartEdit(chat);
                                            }}
                                        >
                                            <Edit3 className="w-3 h-3" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-6 w-6 p-0 hover:bg-red-500/10"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onDeleteChat(chat.id);
                                            }}
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* Recent Conversations Section */}
            {chatHistories.length > 0 && (
                <div className="mt-6 pt-4 border-t border-border/30">
                    <h4 className="text-sm font-medium text-foreground mb-3 flex items-center space-x-2">
                        <MessageCircle className="w-3 h-3" />
                        <span>Recent</span>
                    </h4>
                    <div className="space-y-1">
                        {chatHistories
                            .slice(0, 3)
                            .map((chat) => (
                                <Button
                                    key={`recent-${chat.id}`}
                                    variant="ghost"
                                    size="sm"
                                    className="w-full justify-start hover:bg-primary/10 text-left text-xs h-8"
                                    onClick={() => onSelectChat(chat.id)}
                                >
                                    <span className="truncate">{chat.title}</span>
                                </Button>
                            ))}
                    </div>
                </div>
            )}
        </div>
    );
}
