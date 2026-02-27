const { Pool } = require('pg');

// Configure Neon DB connection
const pool = new Pool({
  host: 'ep-curly-mode-a1hra3ge.ap-southeast-1.aws.neon.tech',
  port: 5432,
  database: 'neondb',
  user: 'neondb_owner',
  password: 'npg_Cvz5jMhsU4tF',
  ssl: {
    rejectUnauthorized: false  // Equivalent to sslmode=no-verify
  }
});

class FeatureFlag {
  static async initializeTable() {
    const client = await pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS feature_flags (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) UNIQUE NOT NULL,
          key VARCHAR(255) UNIQUE NOT NULL,
          description TEXT,
          enabled BOOLEAN DEFAULT false,
          value JSONB,
          targeting_rules JSONB,
          schedule JSONB,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      
      // Create indexes
      await client.query(`
        CREATE INDEX IF NOT EXISTS idx_feature_flags_key ON feature_flags(key);
        CREATE INDEX IF NOT EXISTS idx_feature_flags_enabled ON feature_flags(enabled);
      `);
      
      console.log('Feature flags table initialized successfully');
    } catch (error) {
      console.error('Error initializing feature flags table:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  static async create(flagData) {
    const client = await pool.connect();
    try {
      const { name, key, description, enabled = false, value = {}, targeting_rules = {}, schedule = {} } = flagData;
      
      const result = await client.query(
        `INSERT INTO feature_flags (name, key, description, enabled, value, targeting_rules, schedule)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [name, key, description, enabled, JSON.stringify(value), JSON.stringify(targeting_rules), JSON.stringify(schedule)]
      );
      
      return result.rows[0];
    } catch (error) {
      console.error('Error creating feature flag:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  static async findAll() {
    const client = await pool.connect();
    try {
      const result = await client.query('SELECT * FROM feature_flags ORDER BY created_at DESC');
      return result.rows;
    } catch (error) {
      console.error('Error fetching feature flags:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  static async findByKey(key) {
    const client = await pool.connect();
    try {
      const result = await client.query('SELECT * FROM feature_flags WHERE key = $1', [key]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching feature flag by key:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  static async update(id, updateData) {
    const client = await pool.connect();
    try {
      const fields = [];
      const values = [];
      let index = 1;

      Object.keys(updateData).forEach(key => {
        if (key !== 'id' && key !== 'created_at') {
          fields.push(`${key} = $${index}`);
          if (key === 'value' || key === 'targeting_rules' || key === 'schedule') {
            values.push(JSON.stringify(updateData[key]));
          } else {
            values.push(updateData[key]);
          }
          index++;
        }
      });

      if (fields.length === 0) {
        throw new Error('No valid fields to update');
      }

      fields.push('updated_at = CURRENT_TIMESTAMP');
      values.push(id);

      const result = await client.query(
        `UPDATE feature_flags SET ${fields.join(', ')} WHERE id = $${index} RETURNING *`,
        values
      );

      return result.rows[0];
    } catch (error) {
      console.error('Error updating feature flag:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  static async delete(id) {
    const client = await pool.connect();
    try {
      await client.query('DELETE FROM feature_flags WHERE id = $1', [id]);
      return true;
    } catch (error) {
      console.error('Error deleting feature flag:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  static async evaluateFlag(key, context = {}) {
    const flag = await this.findByKey(key);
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

      // User ID targeting
      if (rules.user_ids && Array.isArray(rules.user_ids)) {
        if (!user_id || !rules.user_ids.includes(user_id)) {
          return { enabled: false, value: null };
        }
      }

      // Device type targeting
      if (rules.device_types && Array.isArray(rules.device_types)) {
        if (!device_type || !rules.device_types.includes(device_type)) {
          return { enabled: false, value: null };
        }
      }

      // Location targeting
      if (rules.locations && Array.isArray(rules.locations)) {
        if (!location || !rules.locations.includes(location)) {
          return { enabled: false, value: null };
        }
      }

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

module.exports = FeatureFlag;