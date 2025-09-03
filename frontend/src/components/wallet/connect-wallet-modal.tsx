"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Wallet,
    Shield,
    ExternalLink,
    Copy,
    Check,
    AlertCircle,
} from "lucide-react";

interface WalletOption {
    id: string;
    name: string;
    description: string;
    icon: string;
    popular: boolean;
    installed: boolean;
}

const walletOptions: WalletOption[] = [
    {
        id: "metamask",
        name: "MetaMask",
        description: "Connect using browser extension",
        icon: "🦊",
        popular: true,
        installed: true,
    },
    {
        id: "walletconnect",
        name: "WalletConnect",
        description: "Connect using mobile wallet",
        icon: "🔗",
        popular: true,
        installed: true,
    },
    {
        id: "coinbase",
        name: "Coinbase Wallet",
        description: "Connect using Coinbase extension",
        icon: "🔵",
        popular: true,
        installed: false,
    },
    {
        id: "trust",
        name: "Trust Wallet",
        description: "Connect using Trust Wallet",
        icon: "🛡️",
        popular: false,
        installed: false,
    },
    {
        id: "phantom",
        name: "Phantom",
        description: "Connect using Phantom wallet",
        icon: "👻",
        popular: false,
        installed: false,
    },
    {
        id: "ledger",
        name: "Ledger",
        description: "Connect using Ledger hardware wallet",
        icon: "🔒",
        popular: false,
        installed: false,
    },
];

interface ConnectWalletModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConnect: (walletId: string) => void;
}

export function ConnectWalletModal({ isOpen, onClose, onConnect }: ConnectWalletModalProps) {
    const [selectedWallet, setSelectedWallet] = useState<string | null>(null);
    const [isConnecting, setIsConnecting] = useState(false);
    const [connectionStep, setConnectionStep] = useState<"select" | "connecting" | "success" | "error">("select");

    const handleWalletSelect = (walletId: string) => {
        setSelectedWallet(walletId);
        setIsConnecting(true);
        setConnectionStep("connecting");

        // Simulate connection process
        setTimeout(() => {
            setIsConnecting(false);
            setConnectionStep("success");
            onConnect(walletId);

            // Close modal after success
            setTimeout(() => {
                onClose();
                setConnectionStep("select");
                setSelectedWallet(null);
            }, 2000);
        }, 2000);
    };

    const handleClose = () => {
        if (!isConnecting) {
            onClose();
            setConnectionStep("select");
            setSelectedWallet(null);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-md glass-effect border-border/50">
                <DialogHeader>
                    <DialogTitle className="flex items-center space-x-2">
                        <Wallet className="w-6 h-6 text-primary" />
                        <span>Connect Wallet</span>
                    </DialogTitle>
                    <DialogDescription>
                        Connect your wallet to access NFT features, mint knowledge tokens, and participate in the Web3 ecosystem.
                    </DialogDescription>
                </DialogHeader>

                {connectionStep === "select" && (
                    <div className="space-y-4">
                        {/* Security Notice */}
                        <div className="p-4 glass-effect-light border border-border/30 rounded-lg">
                            <div className="flex items-start space-x-3">
                                <Shield className="w-5 h-5 text-green-400 mt-0.5" />
                                <div>
                                    <h4 className="font-medium text-foreground">Secure Connection</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Your wallet connection is secure and encrypted. We never store your private keys.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Wallet Options */}
                        <div className="space-y-2">
                            <h3 className="font-medium text-foreground">Choose a wallet</h3>
                            {walletOptions.map((wallet) => (
                                <Button
                                    key={wallet.id}
                                    variant="outline"
                                    className="w-full justify-start h-auto p-4 crypto-border hover:crypto-border-hover"
                                    onClick={() => handleWalletSelect(wallet.id)}
                                    disabled={!wallet.installed}
                                >
                                    <div className="flex items-center space-x-3 w-full">
                                        <div className="text-2xl">{wallet.icon}</div>
                                        <div className="flex-1 text-left">
                                            <div className="flex items-center space-x-2">
                                                <span className="font-medium">{wallet.name}</span>
                                                {wallet.popular && (
                                                    <Badge variant="secondary" className="text-xs">
                                                        Popular
                                                    </Badge>
                                                )}
                                                {!wallet.installed && (
                                                    <Badge variant="outline" className="text-xs">
                                                        Not Installed
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="text-sm text-muted-foreground">{wallet.description}</p>
                                        </div>
                                        {wallet.installed && (
                                            <ExternalLink className="w-4 h-4 text-muted-foreground" />
                                        )}
                                    </div>
                                </Button>
                            ))}
                        </div>

                        {/* Help Text */}
                        <div className="text-center">
                            <p className="text-sm text-muted-foreground">
                                Don&apos;t have a wallet?{" "}
                                <a
                                    href="https://metamask.io"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-primary hover:underline"
                                >
                                    Learn how to get started
                                </a>
                            </p>
                        </div>
                    </div>
                )}

                {connectionStep === "connecting" && (
                    <div className="space-y-4 text-center">
                        <div className="w-16 h-16 mx-auto bg-primary/20 rounded-full flex items-center justify-center">
                            <Wallet className="w-8 h-8 text-primary animate-pulse" />
                        </div>
                        <div>
                            <h3 className="font-medium text-foreground">Connecting to {walletOptions.find(w => w.id === selectedWallet)?.name}</h3>
                            <p className="text-sm text-muted-foreground">
                                Please approve the connection in your wallet
                            </p>
                        </div>
                        <div className="flex items-center justify-center space-x-2">
                            <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                        </div>
                    </div>
                )}

                {connectionStep === "success" && (
                    <div className="space-y-4 text-center">
                        <div className="w-16 h-16 mx-auto bg-green-500/20 rounded-full flex items-center justify-center">
                            <Check className="w-8 h-8 text-green-400" />
                        </div>
                        <div>
                            <h3 className="font-medium text-foreground">Wallet Connected!</h3>
                            <p className="text-sm text-muted-foreground">
                                You can now access all Web3 features
                            </p>
                        </div>
                        <div className="p-4 glass-effect-light border border-border/30 rounded-lg">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Connected Address:</span>
                                <div className="flex items-center space-x-2">
                                    <code className="text-sm font-mono">0x1234...5678</code>
                                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                        <Copy className="w-3 h-3" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {connectionStep === "error" && (
                    <div className="space-y-4 text-center">
                        <div className="w-16 h-16 mx-auto bg-red-500/20 rounded-full flex items-center justify-center">
                            <AlertCircle className="w-8 h-8 text-red-400" />
                        </div>
                        <div>
                            <h3 className="font-medium text-foreground">Connection Failed</h3>
                            <p className="text-sm text-muted-foreground">
                                Please try again or use a different wallet
                            </p>
                        </div>
                        <Button onClick={() => setConnectionStep("select")} className="w-full web3-gradient text-white">
                            Try Again
                        </Button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
