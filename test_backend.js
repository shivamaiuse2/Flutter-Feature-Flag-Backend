const FeatureFlag = require('./models/FeatureFlag.dev');
const redisCache = require('./services/MockRedisCache');

async function testBackend() {
  console.log('Testing backend components...');
  
  try {
    // Test database connection
    console.log('Testing database connection...');
    await FeatureFlag.initializeTable();
    console.log('✓ Database connection successful');
    
    // Test Redis connection (will show connection errors but should not crash)
    console.log('Testing Redis connection...');
    try {
      await redisCache.connect();
      console.log('✓ Redis connection attempted');
    } catch (error) {
      console.log('⚠ Redis connection failed (expected in development):', error.message);
    }
    
    // Test creating a feature flag
    console.log('Testing feature flag creation...');
    const testFlag = await FeatureFlag.create({
      name: 'Test Feature',
      key: 'test_feature',
      description: 'Test feature flag for verification',
      enabled: true,
      value: { theme: 'diwali', colors: ['red', 'gold', 'orange'] }
    });
    console.log('✓ Feature flag created:', testFlag);
    
    // Test fetching feature flags
    console.log('Testing feature flag fetching...');
    const flags = await FeatureFlag.findAll();
    console.log('✓ Feature flags fetched:', flags.length, 'flags found');
    
    // Test flag evaluation
    console.log('Testing feature flag evaluation...');
    const evaluation = await FeatureFlag.evaluateFlag('test_feature', {
      special_day: 'diwali'
    });
    console.log('✓ Feature flag evaluation:', evaluation);
    
    console.log('\n🎉 All backend tests passed!');
    console.log('Backend is ready for use.');
    
  } catch (error) {
    console.error('❌ Backend test failed:', error);
    process.exit(1);
  }
}

testBackend();