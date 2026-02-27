// Script to populate database with sample feature flags
const FeatureFlag = require('./models/FeatureFlag');

async function createSampleFeatureFlags() {
  console.log('Creating sample feature flags...');
  
  try {
    // Create Diwali theme flag
    await FeatureFlag.create({
      name: 'Diwali Festival Theme',
      key: 'diwali_theme',
      description: 'Enable Diwali festival theme with gold and orange colors',
      enabled: true,
      value: {
        theme: 'diwali',
        colors: ['#FFD700', '#FF4500', '#FF8C00'],
        animations: ['fireworks', 'diyas'],
        startDate: '2024-10-24',
        endDate: '2024-11-01'
      },
      targeting_rules: {
        special_days: ['diwali']
      },
      schedule: {
        start_date: '2024-10-20T00:00:00Z',
        end_date: '2024-11-05T23:59:59Z'
      }
    });
    console.log('✓ Created Diwali theme flag');

    // Create Christmas theme flag
    await FeatureFlag.create({
      name: 'Christmas Festival Theme',
      key: 'christmas_theme',
      description: 'Enable Christmas festival theme with red and green colors',
      enabled: true,
      value: {
        theme: 'christmas',
        colors: ['#006400', '#C41E3A', '#FFFFFF'],
        animations: ['snow', 'lights'],
        startDate: '2024-12-25',
        endDate: '2024-12-31'
      },
      targeting_rules: {
        special_days: ['christmas']
      },
      schedule: {
        start_date: '2024-12-20T00:00:00Z',
        end_date: '2025-01-05T23:59:59Z'
      }
    });
    console.log('✓ Created Christmas theme flag');

    // Create New Year theme flag
    await FeatureFlag.create({
      name: 'New Year Celebration Theme',
      key: 'new_year_theme',
      description: 'Enable New Year celebration theme with gold and black colors',
      enabled: true,
      value: {
        theme: 'newYear',
        colors: ['#000000', '#FFD700', '#FF0000'],
        animations: ['confetti', 'countdown'],
        startDate: '2024-12-31',
        endDate: '2025-01-01'
      },
      targeting_rules: {
        special_days: ['newYear']
      },
      schedule: {
        start_date: '2024-12-28T00:00:00Z',
        end_date: '2025-01-03T23:59:59Z'
      }
    });
    console.log('✓ Created New Year theme flag');

    // Create Holi theme flag
    await FeatureFlag.create({
      name: 'Holi Festival Theme',
      key: 'holi_theme',
      description: 'Enable Holi festival theme with vibrant colors',
      enabled: true,
      value: {
        theme: 'holi',
        colors: ['#FF69B4', '#9370DB', '#1E90FF'],
        animations: ['colors', 'water_balloons'],
        startDate: '2024-03-25',
        endDate: '2024-03-26'
      },
      targeting_rules: {
        special_days: ['holi']
      },
      schedule: {
        start_date: '2024-03-20T00:00:00Z',
        end_date: '2024-03-30T23:59:59Z'
      }
    });
    console.log('✓ Created Holi theme flag');

    // Create generic festival flag
    await FeatureFlag.create({
      name: 'Generic Festival Theme',
      key: 'festival_theme',
      description: 'Generic festival theme that adapts to current special day',
      enabled: true,
      value: {
        theme: 'festival',
        colors: ['#FF6B6B', '#4ECDC4', '#45B7D1'],
        animations: ['celebration', 'festive']
      },
      targeting_rules: {
        special_days: ['diwali', 'christmas', 'newYear', 'holi']
      },
      schedule: {
        start_date: '2024-01-01T00:00:00Z',
        end_date: '2024-12-31T23:59:59Z'
      }
    });
    console.log('✓ Created generic festival theme flag');

    // Create disabled test flag
    await FeatureFlag.create({
      name: 'Disabled Test Flag',
      key: 'test_disabled',
      description: 'Test flag that is currently disabled',
      enabled: false,
      value: {
        test: 'disabled_flag'
      },
      targeting_rules: {},
      schedule: {}
    });
    console.log('✓ Created disabled test flag');

    // Verify creation
    const allFlags = await FeatureFlag.findAll();
    console.log(`\n🎉 Successfully created ${allFlags.length} feature flags!`);
    console.log('\nAvailable feature flags:');
    allFlags.forEach(flag => {
      console.log(`- ${flag.key}: ${flag.name} (${flag.enabled ? 'Enabled' : 'Disabled'})`);
    });

  } catch (error) {
    console.error('❌ Error creating sample feature flags:', error);
    process.exit(1);
  }
}

// Run the script
createSampleFeatureFlags();