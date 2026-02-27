const redis = require('redis');
const { promisify } = require('util');

class RedisCache {
  constructor() {
    this.client = null;
    this.isConnected = false;
  }

  async connect() {
    try {
      this.client = redis.createClient({
        socket: {
          host: process.env.REDIS_HOST,
          port: parseInt(process.env.REDIS_PORT),
        },
        password: process.env.REDIS_PASSWORD,
        database: process.env.REDIS_DB ? parseInt(process.env.REDIS_DB) : 0,
        retry_strategy: (options) => {
          if (options.error && options.error.code === 'ECONNREFUSED') {
            return new Error('The server refused the connection');
          }
          if (options.total_retry_time > 1000 * 60 * 60) {
            return new Error('Retry time exhausted');
          }
          if (options.attempt > 10) {
            return undefined;
          }
          return Math.min(options.attempt * 100, 3000);
        }
      });

      this.client.on('error', (err) => {
        console.error('Redis Client Error:', err);
        this.isConnected = false;
      });

      this.client.on('connect', () => {
        console.log('Redis client connected');
        this.isConnected = true;
      });

      this.client.on('ready', () => {
        console.log('Redis client ready');
        this.isConnected = true;
      });

      this.client.on('end', () => {
        console.log('Redis client disconnected');
        this.isConnected = false;
      });

      await this.client.connect();
      
      // Promisify common methods
      this.getAsync = promisify(this.client.get).bind(this.client);
      this.setAsync = promisify(this.client.set).bind(this.client);
      this.delAsync = promisify(this.client.del).bind(this.client);
      this.existsAsync = promisify(this.client.exists).bind(this.client);
      this.expireAsync = promisify(this.client.expire).bind(this.client);
      
      return this.client;
    } catch (error) {
      console.error('Failed to connect to Redis:', error);
      throw error;
    }
  }

  async get(key) {
    if (!this.isConnected || !this.client) {
      console.warn('Redis not connected, returning null for key:', key);
      return null;
    }

    try {
      const value = await this.client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Error getting value from Redis:', error);
      return null;
    }
  }

  async set(key, value, ttl = 3600) {
    if (!this.isConnected || !this.client) {
      console.warn('Redis not connected, skipping set for key:', key);
      return false;
    }

    try {
      const stringValue = JSON.stringify(value);
      await this.client.set(key, stringValue, {
        EX: ttl
      });
      return true;
    } catch (error) {
      console.error('Error setting value in Redis:', error);
      return false;
    }
  }

  async delete(key) {
    if (!this.isConnected || !this.client) {
      console.warn('Redis not connected, skipping delete for key:', key);
      return false;
    }

    try {
      await this.client.del(key);
      return true;
    } catch (error) {
      console.error('Error deleting value from Redis:', error);
      return false;
    }
  }

  async exists(key) {
    if (!this.isConnected || !this.client) {
      return false;
    }

    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      console.error('Error checking key existence in Redis:', error);
      return false;
    }
  }

  async flush() {
    if (!this.isConnected || !this.client) {
      console.warn('Redis not connected, skipping flush');
      return false;
    }

    try {
      await this.client.flushAll();
      return true;
    } catch (error) {
      console.error('Error flushing Redis:', error);
      return false;
    }
  }

  async disconnect() {
    if (this.client) {
      try {
        await this.client.quit();
        this.isConnected = false;
        console.log('Redis client disconnected');
      } catch (error) {
        console.error('Error disconnecting Redis:', error);
      }
    }
  }

  // Feature flag specific methods
  async getFeatureFlag(key) {
    const cacheKey = `feature_flag:${key}`;
    return await this.get(cacheKey);
  }

  async setFeatureFlag(key, flagData, ttl = 3600) {
    const cacheKey = `feature_flag:${key}`;
    return await this.set(cacheKey, flagData, ttl);
  }

  async deleteFeatureFlag(key) {
    const cacheKey = `feature_flag:${key}`;
    return await this.delete(cacheKey);
  }

  async getAllFeatureFlags() {
    const cacheKey = 'feature_flags:all';
    return await this.get(cacheKey);
  }

  async setAllFeatureFlags(flags, ttl = 1800) {
    const cacheKey = 'feature_flags:all';
    return await this.set(cacheKey, flags, ttl);
  }

  async invalidateFeatureFlagsCache() {
    // Delete all feature flag related cache keys
    if (!this.isConnected || !this.client) return false;

    try {
      const keys = await this.client.keys('feature_flag:*');
      if (keys.length > 0) {
        await this.client.del(keys);
      }
      return true;
    } catch (error) {
      console.error('Error invalidating feature flags cache:', error);
      return false;
    }
  }
}

module.exports = new RedisCache();