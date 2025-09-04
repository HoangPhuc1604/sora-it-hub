"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "./sidebar";
import { Navbar } from "./navbar";

interface AppLayoutProps {
    children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
    const pathname = usePathname();

    // AI Chat page needs special handling for sticky input
    const isAIChatPage = pathname === '/ai-chat';
    // Landing page doesn't need sidebar and navbar
    const isLandingPage = pathname === '/';

    // For landing page, render children directly without layout
    if (isLandingPage) {
        return <>{children}</>;
    }

    return (
        <div className="flex h-screen bg-background">
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Navbar */}
                <Navbar />

                {/* Page Content */}
                <main className={`flex-1 ${isAIChatPage ? 'overflow-hidden' : 'overflow-auto'}`}>
                    <div className={isAIChatPage ? "h-full" : "min-h-full"}>
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
