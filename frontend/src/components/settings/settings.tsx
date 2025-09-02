"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    User,
    Bell,
    Palette,
    Wallet,
    Save,
    Camera,
    Monitor,
    Moon,
    Sun,
    Lock,
} from "lucide-react";

interface UserSettings {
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

const mockSettings: UserSettings = {
    profile: {
        name: "John Doe",
        username: "johndoe",
        bio: "Full-stack developer passionate about Web3 and AI.",
        avatar: "/placeholder-avatar.jpg",
    },
    notifications: {
        email: true,
        push: true,
    },
    appearance: {
        theme: "dark",
    },
    security: {
        twoFactor: false,
    },
    wallet: {
        connected: true,
        address: "0x1234...5678",
    },
};

export function Settings() {
    const [settings, setSettings] = useState<UserSettings>(mockSettings);
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        setIsSaving(true);
        await new Promise(resolve => setTimeout(resolve, 1000));
        setIsSaving(false);
    };

    const handleProfileChange = (field: keyof UserSettings["profile"], value: string) => {
        setSettings(prev => ({
            ...prev,
            profile: {
                ...prev.profile,
                [field]: value,
            },
        }));
    };

    const handleNotificationChange = (field: keyof UserSettings["notifications"], value: boolean) => {
        setSettings(prev => ({
            ...prev,
            notifications: {
                ...prev.notifications,
                [field]: value,
            },
        }));
    };

    const handleAppearanceChange = (field: keyof UserSettings["appearance"], value: "light" | "dark" | "system") => {
        setSettings(prev => ({
            ...prev,
            appearance: {
                ...prev.appearance,
                [field]: value,
            },
        }));
    };

    const handleSecurityChange = (field: keyof UserSettings["security"], value: boolean) => {
        setSettings(prev => ({
            ...prev,
            security: {
                ...prev.security,
                [field]: value,
            },
        }));
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Settings</h1>
                    <p className="text-muted-foreground">Manage your account preferences</p>
                </div>
                <Button onClick={handleSave} disabled={isSaving} className="web3-gradient text-white">
                    <Save className="w-4 h-4 mr-2" />
                    {isSaving ? "Saving..." : "Save"}
                </Button>
            </div>

            {/* Profile Settings */}
            <Card className="glass-effect crypto-border">
                <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                        <User className="w-5 h-5" />
                        <span>Profile</span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center space-x-4">
                        <Avatar className="w-16 h-16">
                            <AvatarImage src={settings.profile.avatar} alt={settings.profile.name} />
                            <AvatarFallback>
                                <User className="w-6 h-6" />
                            </AvatarFallback>
                        </Avatar>
                        <Button variant="outline" size="sm">
                            <Camera className="w-4 h-4 mr-2" />
                            Change Avatar
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Name</label>
                            <Input
                                value={settings.profile.name}
                                onChange={(e) => handleProfileChange("name", e.target.value)}
                                placeholder="Your name"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Username</label>
                            <Input
                                value={settings.profile.username}
                                onChange={(e) => handleProfileChange("username", e.target.value)}
                                placeholder="Your username"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">Bio</label>
                        <textarea
                            className="w-full px-3 py-2 bg-muted border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
                            rows={3}
                            value={settings.profile.bio}
                            onChange={(e) => handleProfileChange("bio", e.target.value)}
                            placeholder="Tell us about yourself..."
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Notifications */}
            <Card className="glass-effect crypto-border">
                <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                        <Bell className="w-5 h-5" />
                        <span>Notifications</span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-medium text-foreground">Email Notifications</h3>
                            <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                        </div>
                        <Button
                            variant={settings.notifications.email ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleNotificationChange("email", !settings.notifications.email)}
                        >
                            {settings.notifications.email ? "On" : "Off"}
                        </Button>
                    </div>

                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-medium text-foreground">Push Notifications</h3>
                            <p className="text-sm text-muted-foreground">Receive push notifications in browser</p>
                        </div>
                        <Button
                            variant={settings.notifications.push ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleNotificationChange("push", !settings.notifications.push)}
                        >
                            {settings.notifications.push ? "On" : "Off"}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Appearance */}
            <Card className="glass-effect crypto-border">
                <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                        <Palette className="w-5 h-5" />
                        <span>Appearance</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-medium text-foreground">Theme</h3>
                            <p className="text-sm text-muted-foreground">Choose your preferred theme</p>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Button
                                variant={settings.appearance.theme === "light" ? "default" : "outline"}
                                size="sm"
                                onClick={() => handleAppearanceChange("theme", "light")}
                            >
                                <Sun className="w-4 h-4 mr-2" />
                                Light
                            </Button>
                            <Button
                                variant={settings.appearance.theme === "dark" ? "default" : "outline"}
                                size="sm"
                                onClick={() => handleAppearanceChange("theme", "dark")}
                            >
                                <Moon className="w-4 h-4 mr-2" />
                                Dark
                            </Button>
                            <Button
                                variant={settings.appearance.theme === "system" ? "default" : "outline"}
                                size="sm"
                                onClick={() => handleAppearanceChange("theme", "system")}
                            >
                                <Monitor className="w-4 h-4 mr-2" />
                                System
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Security */}
            <Card className="glass-effect crypto-border">
                <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                        <Lock className="w-5 h-5" />
                        <span>Security</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-medium text-foreground">Two-Factor Authentication</h3>
                            <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
                        </div>
                        <Button
                            variant={settings.security.twoFactor ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleSecurityChange("twoFactor", !settings.security.twoFactor)}
                        >
                            {settings.security.twoFactor ? "Enabled" : "Enable"}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Wallet */}
            <Card className="glass-effect crypto-border">
                <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                        <Wallet className="w-5 h-5" />
                        <span>Wallet</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="font-medium text-foreground">Wallet Connection</h3>
                                <p className="text-sm text-muted-foreground">
                                    {settings.wallet.connected ? "Connected" : "Not connected"}
                                </p>
                            </div>
                            <Button variant="outline" size="sm">
                                {settings.wallet.connected ? "Disconnect" : "Connect"}
                            </Button>
                        </div>

                        {settings.wallet.connected && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-foreground">Wallet Address</label>
                                <Input
                                    value={settings.wallet.address}
                                    readOnly
                                    className="font-mono"
                                />
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
