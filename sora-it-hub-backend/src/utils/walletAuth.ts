import { SiweMessage } from 'siwe';
import { query } from '../database/connection';
import crypto from 'crypto';

export interface WalletNonce {
  id: number;
  walletAddress: string;
  nonce: string;
  createdAt: Date;
  expiresAt: Date;
}

export class WalletAuth {
  // Generate a nonce for wallet authentication
  static async generateNonce(walletAddress: string): Promise<string> {
    const nonce = crypto.randomBytes(32).toString('hex');
    
    // Clean up old nonces for this address
    await query(
      'DELETE FROM wallet_nonces WHERE wallet_address = $1 OR expires_at < NOW()',
      [walletAddress]
    );
    
    // Store new nonce
    await query(
      'INSERT INTO wallet_nonces (wallet_address, nonce) VALUES ($1, $2)',
      [walletAddress, nonce]
    );
    
    return nonce;
  }

  // Verify nonce exists and is valid
  static async verifyNonce(walletAddress: string, nonce: string): Promise<boolean> {
    const result = await query(
      'SELECT * FROM wallet_nonces WHERE wallet_address = $1 AND nonce = $2 AND expires_at > NOW()',
      [walletAddress, nonce]
    );
    
    if (result.rows.length > 0) {
      // Delete used nonce
      await query(
        'DELETE FROM wallet_nonces WHERE wallet_address = $1 AND nonce = $2',
        [walletAddress, nonce]
      );
      return true;
    }
    
    return false;
  }

  // Verify SIWE message
  static async verifySignature(message: string, signature: string): Promise<{
    success: boolean;
    address?: string;
    nonce?: string;
    error?: string;
  }> {
    try {
      const siweMessage = new SiweMessage(message);
      const fields = await siweMessage.verify({ signature });
      
      if (fields.success) {
        return {
          success: true,
          address: siweMessage.address,
          nonce: siweMessage.nonce
        };
      } else {
        return {
          success: false,
          error: 'Invalid signature'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Verification failed'
      };
    }
  }

  // Create SIWE message template
  static createSiweMessage(domain: string, address: string, nonce: string, uri: string): string {
    const message = new SiweMessage({
      domain,
      address,
      statement: 'Sign in with Ethereum to Sora IT Hub',
      uri,
      version: '1',
      chainId: 1, // Ethereum mainnet, can be configurable
      nonce,
      issuedAt: new Date().toISOString(),
    });
    
    return message.prepareMessage();
  }

  // Clean up expired nonces (should be called periodically)
  static async cleanupExpiredNonces(): Promise<void> {
    await query('DELETE FROM wallet_nonces WHERE expires_at < NOW()');
  }
}
