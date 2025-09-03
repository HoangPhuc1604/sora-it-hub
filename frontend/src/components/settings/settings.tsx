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
    Save,
    Camera,
    Moon,
    Sun,
    Shield,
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
        theme: "light" | "dark";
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

    const handleAppearanceChange = (field: keyof UserSettings["appearance"], value: "light" | "dark") => {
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
        <div className="min-h-screen p-6 cyber-grid">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
                        <p className="text-muted-foreground">Manage your account preferences and security</p>
                    </div>
                    <Button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="web3-gradient text-white shadow-lg"
                    >
                        <Save className="w-4 h-4 mr-2" />
                        {isSaving ? "Saving..." : "Save Changes"}
                    </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Profile Settings */}
                    <Card className="glass-effect border-border/50">
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <User className="w-5 h-5 text-primary" />
                                <span>Profile</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center space-x-4">
                                <Avatar className="w-16 h-16">
                                    <AvatarImage src={settings.profile.avatar} alt={settings.profile.name} />
                                    <AvatarFallback className="bg-primary/20 text-primary">
                                        <User className="w-6 h-6" />
                                    </AvatarFallback>
                                </Avatar>
                                <Button variant="outline" size="sm" className="crypto-border">
                                    <Camera className="w-4 h-4 mr-2" />
                                    Change Avatar
                                </Button>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-foreground">Name</label>
                                    <Input
                                        value={settings.profile.name}
                                        onChange={(e) => handleProfileChange("name", e.target.value)}
                                        placeholder="Your name"
                                        className="glass-effect-light border-border/50"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-foreground">Username</label>
                                    <Input
                                        value={settings.profile.username}
                                        onChange={(e) => handleProfileChange("username", e.target.value)}
                                        placeholder="Your username"
                                        className="glass-effect-light border-border/50"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-foreground">Bio</label>
                                    <textarea
                                        className="w-full px-3 py-2 glass-effect-light border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 resize-none"
                                        rows={3}
                                        value={settings.profile.bio}
                                        onChange={(e) => handleProfileChange("bio", e.target.value)}
                                        placeholder="Tell us about yourself..."
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Notifications */}
                    <Card className="glass-effect border-border/50">
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Bell className="w-5 h-5 text-primary" />
                                <span>Notifications</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between p-4 rounded-lg glass-effect-light border border-border/30">
                                <div>
                                    <h3 className="font-medium text-foreground">Email Notifications</h3>
                                    <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                                </div>
                                <Button
                                    variant={settings.notifications.email ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => handleNotificationChange("email", !settings.notifications.email)}
                                    className={settings.notifications.email ? "web3-gradient text-white" : "crypto-border"}
                                >
                                    {settings.notifications.email ? "On" : "Off"}
                                </Button>
                            </div>

                            <div className="flex items-center justify-between p-4 rounded-lg glass-effect-light border border-border/30">
                                <div>
                                    <h3 className="font-medium text-foreground">Push Notifications</h3>
                                    <p className="text-sm text-muted-foreground">Receive push notifications in browser</p>
                                </div>
                                <Button
                                    variant={settings.notifications.push ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => handleNotificationChange("push", !settings.notifications.push)}
                                    className={settings.notifications.push ? "web3-gradient text-white" : "crypto-border"}
                                >
                                    {settings.notifications.push ? "On" : "Off"}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Appearance */}
                    <Card className="glass-effect border-border/50">
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Palette className="w-5 h-5 text-primary" />
                                <span>Appearance</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="p-4 rounded-lg glass-effect-light border border-border/30">
                                <h3 className="font-medium text-foreground mb-4">Theme</h3>
                                <div className="flex items-center space-x-3">
                                    <Button
                                        variant={settings.appearance.theme === "light" ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => handleAppearanceChange("theme", "light")}
                                        className={settings.appearance.theme === "light" ? "web3-gradient text-white" : "crypto-border"}
                                    >
                                        <Sun className="w-4 h-4 mr-2" />
                                        Light
                                    </Button>
                                    <Button
                                        variant={settings.appearance.theme === "dark" ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => handleAppearanceChange("theme", "dark")}
                                        className={settings.appearance.theme === "dark" ? "web3-gradient text-white" : "crypto-border"}
                                    >
                                        <Moon className="w-4 h-4 mr-2" />
                                        Dark
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Security */}
                    <Card className="glass-effect border-border/50">
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Shield className="w-5 h-5 text-primary" />
                                <span>Security</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 rounded-lg glass-effect-light border border-border/30">
                                    <div>
                                        <h3 className="font-medium text-foreground">Two-Factor Authentication</h3>
                                        <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
                                    </div>
                                    <Button
                                        variant={settings.security.twoFactor ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => handleSecurityChange("twoFactor", !settings.security.twoFactor)}
                                        className={settings.security.twoFactor ? "web3-gradient text-white" : "crypto-border"}
                                    >
                                        {settings.security.twoFactor ? "Enabled" : "Enable"}
                                    </Button>
                                </div>

                                <div className="flex items-center justify-between p-4 rounded-lg glass-effect-light border border-border/30">
                                    <div>
                                        <h3 className="font-medium text-foreground">Wallet Connection</h3>
                                        <p className="text-sm text-muted-foreground">
                                            {settings.wallet.connected ? "Connected" : "Not connected"}
                                        </p>
                                    </div>
                                    <Button variant="outline" size="sm" className="crypto-border">
                                        {settings.wallet.connected ? "Disconnect" : "Connect"}
                                    </Button>
                                </div>

                                {settings.wallet.connected && (
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-foreground">Wallet Address</label>
                                        <Input
                                            value={settings.wallet.address}
                                            readOnly
                                            className="font-mono glass-effect-light border-border/50"
                                        />
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
