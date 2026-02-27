// Mock Redis cache for development
class MockRedisCache {
  constructor() {
    this.cache = new Map();
    this.isConnected = true; // Always connected in mock mode
  }

  async connect() {
    console.log('Mock Redis cache connected');
    return true;
  }

  async get(key) {
    return this.cache.get(key) || null;
  }

  async set(key, value, ttl = 3600) {
    this.cache.set(key, value);
    // In a real implementation, we would set a timeout to expire the key
    return true;
  }

  async delete(key) {
    this.cache.delete(key);
    return true;
  }

  async exists(key) {
    return this.cache.has(key);
  }

  async flush() {
    this.cache.clear();
    return true;
  }

  async disconnect() {
    console.log('Mock Redis cache disconnected');
    return true;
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
    const keysToDelete = [];
    for (let key of this.cache.keys()) {
      if (key.startsWith('feature_flag:')) {
        keysToDelete.push(key);
      }
    }
    
    for (let key of keysToDelete) {
      this.cache.delete(key);
    }
    return true;
  }
}

module.exports = new MockRedisCache();