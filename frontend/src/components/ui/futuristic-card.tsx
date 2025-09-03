"use client";

import { ReactNode, CSSProperties } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface FuturisticCardProps {
    title?: string;
    description?: string;
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
    variant?: "default" | "glow" | "animated" | "holographic" | "cyber";
    animation?: "floating" | "pulse" | "none";
}

export function FuturisticCard({
    title,
    description,
    children,
    className,
    style,
    variant = "default",
    animation = "none"
}: FuturisticCardProps) {
    const variantClasses = {
        default: "glass-effect border-border/50",
        glow: "glass-effect border-border/50 crypto-glow",
        animated: "glass-effect border-border/50 cyber-border-animated",
        holographic: "glass-effect border-border/50 holographic",
        cyber: "glass-effect border-border/50 cyber-grid"
    };

    const animationClasses = {
        none: "",
        floating: "",
        pulse: "glow-pulse"
    };

    return (
        <Card
            className={cn(
                "card-hover",
                variantClasses[variant],
                animationClasses[animation],
                className
            )}
            style={style}
        >
            {(title || description) && (
                <CardHeader>
                    {title && (
                        <CardTitle className="font-orbitron text-gradient-animated">
                            {title}
                        </CardTitle>
                    )}
                    {description && (
                        <CardDescription className="font-space-grotesk">
                            {description}
                        </CardDescription>
                    )}
                </CardHeader>
            )}
            {children && (
                <CardContent>
                    {children}
                </CardContent>
            )}
        </Card>
    );
}
