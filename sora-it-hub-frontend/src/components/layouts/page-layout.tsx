"use client";

import { ReactNode } from "react";

interface PageLayoutProps {
    children: ReactNode;
    title: string;
    description: string;
    actions?: ReactNode;
    className?: string;
}

export function PageLayout({
    children,
    title,
    description,
    actions,
    className = ""
}: PageLayoutProps) {
    return (
        <div className={`min-h-screen p-6 cyber-grid ${className}`}>
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-orbitron font-bold text-foreground mb-2">
                            {title}
                        </h1>
                        <p className="text-muted-foreground text-lg">
                            {description}
                        </p>
                    </div>
                    {actions && (
                        <div className="flex items-center space-x-3">
                            {actions}
                        </div>
                    )}
                </div>

                {/* Content */}
                {children}
            </div>
        </div>
    );
}
