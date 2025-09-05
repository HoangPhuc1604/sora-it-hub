import Redis from 'ioredis';

// Redis configuration
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  maxRetriesPerRequest: 3,
  lazyConnect: true,
});

// Connect to Redis
redis.connect().catch((err: any) => {
  console.error('Redis connection error:', err);
});

// Redis event handlers
redis.on('connect', () => {
  console.log('Connected to Redis');
});

redis.on('error', (err: any) => {
  console.error('Redis error:', err);
});

redis.on('close', () => {
  console.log('Redis connection closed');
});

// Redis utility class
class RedisCache {
  private redis: Redis;

  constructor(redisInstance: Redis) {
    this.redis = redisInstance;
  }

  // Get a value by key
  async get(key: string): Promise<string | null> {
    try {
      return await this.redis.get(key);
    } catch (error) {
      console.error('Redis GET error:', error);
      return null;
    }
  }

  // Set a value with optional expiration
  async set(key: string, value: string, expirationInSeconds?: number): Promise<boolean> {
    try {
      if (expirationInSeconds) {
        const result = await this.redis.setex(key, expirationInSeconds, value);
        return result === 'OK';
      } else {
        const result = await this.redis.set(key, value);
        return result === 'OK';
      }
    } catch (error) {
      console.error('Redis SET error:', error);
      return false;
    }
  }

  // Delete a key
  async del(key: string): Promise<boolean> {
    try {
      const result = await this.redis.del(key);
      return result > 0;
    } catch (error) {
      console.error('Redis DEL error:', error);
      return false;
    }
  }

  // Get JSON value
  async getJSON<T>(key: string): Promise<T | null> {
    try {
      const value = await this.redis.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Redis GET_JSON error:', error);
      return null;
    }
  }

  // Set JSON value
  async setJSON<T>(key: string, value: T, expirationInSeconds?: number): Promise<boolean> {
    try {
      const serialized = JSON.stringify(value);
      return await this.set(key, serialized, expirationInSeconds);
    } catch (error) {
      console.error('Redis SET_JSON error:', error);
      return false;
    }
  }

  // Hash operations
  async hset(key: string, field: string, value: string): Promise<boolean> {
    try {
      const result = await this.redis.hset(key, field, value);
      return result >= 0;
    } catch (error) {
      console.error('Redis HSET error:', error);
      return false;
    }
  }

  async hget(key: string, field: string): Promise<string | null> {
    try {
      return await this.redis.hget(key, field);
    } catch (error) {
      console.error('Redis HGET error:', error);
      return null;
    }
  }

  async hgetall(key: string): Promise<{ [key: string]: string }> {
    try {
      return await this.redis.hgetall(key);
    } catch (error) {
      console.error('Redis HGETALL error:', error);
      return {};
    }
  }

  // Check if key exists
  async exists(key: string): Promise<boolean> {
    try {
      const result = await this.redis.exists(key);
      return result === 1;
    } catch (error) {
      console.error('Redis EXISTS error:', error);
      return false;
    }
  }

  // Set expiration
  async expire(key: string, seconds: number): Promise<boolean> {
    try {
      const result = await this.redis.expire(key, seconds);
      return result === 1;
    } catch (error) {
      console.error('Redis EXPIRE error:', error);
      return false;
    }
  }

  // Disconnect
  async disconnect(): Promise<void> {
    try {
      await this.redis.quit();
    } catch (error) {
      console.error('Redis disconnect error:', error);
    }
  }
}

// Create and export cache instance
export const cache = new RedisCache(redis);

// Export Redis instance for direct access if needed
export { redis };

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing Redis connection');
  await cache.disconnect();
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, closing Redis connection');
  await cache.disconnect();
});
