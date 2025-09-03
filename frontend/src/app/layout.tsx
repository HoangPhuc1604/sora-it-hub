import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppLayout } from "@/components/layout/app-layout";

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
});

export const metadata: Metadata = {
    title: "SoraITHub - IT Support Platform with AI & NFT",
    description: "A modern IT support platform combining AI assistance, social networking, and NFT technology",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className="dark">
            <body className={`${inter.variable} font-sans modern-bg-animated min-h-screen`}>
                <AppLayout>
                    {children}
                </AppLayout>
            </body>
        </html>
    );
}
