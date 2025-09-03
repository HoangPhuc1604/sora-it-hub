'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/common/ui/button';
import Galaxy from '@/components/common/galaxy/galaxy';
import { ConnectWalletModal } from '@/components/features/wallet/connect-wallet-modal';

export function LandingPage() {
    const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);

    const handleExploreClick = () => {
        // No action - button is decorative only
        return;
    };

    const handleConnectWallet = () => {
        // For now, directly navigate to dashboard (skip wallet connection)
        window.location.href = '/dashboard';
    };

    const handleWalletConnect = (walletId: string) => {
        console.log('Wallet connected:', walletId);
        // After successful connection, navigate to main app
        window.location.href = '/dashboard';
    };

    return (
        <div className="relative w-full h-screen overflow-hidden">
            {/* Galaxy Background */}
            <div className="absolute inset-0 z-0">
                <Galaxy
                    mouseRepulsion={false}
                    mouseInteraction={false}
                    density={1.2}
                    glowIntensity={0.2}
                    saturation={0.3}
                    hueShift={220}
                    twinkleIntensity={0.1}
                    rotationSpeed={0.1}
                    speed={0.5}
                />
            </div>

            {/* Content */}
            <div className="relative z-10 flex flex-col h-full">
                {/* Header with Logo */}
                <header className="flex items-center p-6">
                    <div className="flex items-center space-x-3">
                        <Image
                            src="/logo.png"
                            alt="SoraITHub Logo"
                            width={48}
                            height={48}
                            className="w-12 h-12"
                        />
                        <h1 className="text-2xl font-bold text-white font-orbitron">
                            SoraITHub
                        </h1>
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex-1 flex flex-col items-center justify-center px-6">
                    {/* Main Title */}
                    <div className="text-center mb-8">
                        <h2 className="text-6xl md:text-7xl lg:text-8xl font-bold text-white font-orbitron leading-tight mb-4">
                            The Platform that Guides
                        </h2>
                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold font-orbitron leading-loose bg-gradient-to-r from-purple-400 via-pink-400 via-purple-500 to-violet-600 bg-clip-text text-transparent drop-shadow-lg" style={{ lineHeight: '1.2' }}>
                            Your Programming Journey
                        </h2>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 items-center">
                        <Button
                            onClick={handleExploreClick}
                            size="lg"
                            className="bg-transparent border-2 border-white hover:bg-white/10 text-white px-8 py-4 text-lg font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                        >
                            Explore SoraITHub
                        </Button>

                        <Button
                            onClick={handleConnectWallet}
                            size="lg"
                            className="bg-white hover:bg-gray-100 text-black px-8 py-4 text-lg font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                        >
                            Connect Wallet
                        </Button>
                    </div>
                </main>
            </div>

            {/* Connect Wallet Modal */}
            <ConnectWalletModal
                isOpen={isWalletModalOpen}
                onClose={() => setIsWalletModalOpen(false)}
                onConnect={handleWalletConnect}
            />
        </div>
    );
}
