require('dotenv').config();

const { Pool } = require('pg');

// Test connection with separate parameters to avoid URL encoding issues
const pool = new Pool({
  host: 'ep-curly-mode-a1hra3ge.ap-southeast-1.aws.neon.tech',
  port: 5432,
  database: 'neondb',
  user: 'neondb_owner',
  password: 'npg_Cvz5jMhsU4tF',  // Password with special characters
  ssl: {
    rejectUnauthorized: false  // Equivalent to sslmode=no-verify
  }
});

async function testConnection() {
  try {
    console.log('Testing connection to Neon DB...');
    const client = await pool.connect();
    console.log('Connected successfully!');
    
    // Test query
    const result = await client.query('SELECT version();');
    console.log('PostgreSQL version:', result.rows[0].version);
    
    // Check if our table exists
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'feature_flags'
      );
    `);
    console.log('Feature flags table exists:', tableCheck.rows[0].exists);
    
    client.release();
    console.log('Connection test completed.');
  } catch (error) {
    console.error('Connection failed:', error.message);
  } finally {
    await pool.end();
  }
}

testConnection();