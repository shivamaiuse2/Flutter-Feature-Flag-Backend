// Mock database for development/testing
class MockDatabase {
  constructor() {
    this.featureFlags = new Map();
    this.initialized = false;
  }

  async initializeTable() {
    if (!this.initialized) {
      // Create some sample feature flags for testing
      this.featureFlags.set('diwali_theme', {
        id: 1,
        name: 'Diwali Theme',
        key: 'diwali_theme',
        description: 'Enable Diwali festival theme',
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
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

      this.featureFlags.set('christmas_theme', {
        id: 2,
        name: 'Christmas Theme',
        key: 'christmas_theme',
        description: 'Enable Christmas festival theme',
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
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

      this.featureFlags.set('new_year_theme', {
        id: 3,
        name: 'New Year Theme',
        key: 'new_year_theme',
        description: 'Enable New Year celebration theme',
        enabled: true,
        value: {
          theme: 'new_year',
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
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

      this.initialized = true;
      console.log('Mock database initialized with sample data');
    }
    return true;
  }

  async create(flagData) {
    await this.initializeTable();
    const id = this.featureFlags.size + 1;
    const newFlag = {
      id,
      ...flagData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    this.featureFlags.set(flagData.key, newFlag);
    return newFlag;
  }

  async findAll() {
    await this.initializeTable();
    return Array.from(this.featureFlags.values());
  }

  async findByKey(key) {
    await this.initializeTable();
    return this.featureFlags.get(key) || null;
  }

  async update(id, updateData) {
    await this.initializeTable();
    // Find the flag by id
    let flag = null;
    for (let [key, value] of this.featureFlags) {
      if (value.id === id) {
        flag = value;
        break;
      }
    }
    
    if (!flag) {
      throw new Error('Feature flag not found');
    }

    // Update the flag
    const updatedFlag = {
      ...flag,
      ...updateData,
      updated_at: new Date().toISOString()
    };
    
    this.featureFlags.set(flag.key, updatedFlag);
    return updatedFlag;
  }

  async delete(id) {
    await this.initializeTable();
    // Find and delete the flag by id
    for (let [key, value] of this.featureFlags) {
      if (value.id === id) {
        this.featureFlags.delete(key);
        return true;
      }
    }
    return false;
  }

  async evaluateFlag(key, context = {}) {
    await this.initializeTable();
    const flag = this.featureFlags.get(key);
    if (!flag || !flag.enabled) {
      return { enabled: false, value: null };
    }

    // Check scheduling rules
    if (flag.schedule && Object.keys(flag.schedule).length > 0) {
      const now = new Date();
      const { start_date, end_date } = flag.schedule;
      
      if (start_date && new Date(start_date) > now) {
        return { enabled: false, value: null };
      }
      
      if (end_date && new Date(end_date) < now) {
        return { enabled: false, value: null };
      }
    }

    // Check targeting rules
    if (flag.targeting_rules && Object.keys(flag.targeting_rules).length > 0) {
      const { user_id, device_type, location, special_day } = context;
      const rules = flag.targeting_rules;

      // Special day targeting
      if (rules.special_days && Array.isArray(rules.special_days)) {
        if (!special_day || !rules.special_days.includes(special_day)) {
          return { enabled: false, value: null };
        }
      }
    }

    return { enabled: true, value: flag.value };
  }
}

module.exports = new MockDatabase();