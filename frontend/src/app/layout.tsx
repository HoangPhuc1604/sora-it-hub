import type { Metadata } from "next";
import { Inter, Orbitron, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { AppLayout } from "@/components/layouts/app-layout";

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
});

const orbitron = Orbitron({
    subsets: ["latin"],
    variable: "--font-orbitron",
    display: "swap",
});

const spaceGrotesk = Space_Grotesk({
    subsets: ["latin"],
    variable: "--font-space-grotesk",
    display: "swap",
});

export const metadata: Metadata = {
    title: "SoraITHub - IT Support Platform with AI & NFT",
    description: "A modern IT support platform combining AI assistance, social networking, and NFT technology",
    icons: {
        icon: "/logo.png",
        shortcut: "/logo.png",
        apple: "/logo.png",
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className="dark">
            <body className={`${inter.variable} ${orbitron.variable} ${spaceGrotesk.variable} font-sans modern-bg-animated min-h-screen`}>
                <AppLayout>
                    {children}
                </AppLayout>
            </body>
        </html>
    );
}
