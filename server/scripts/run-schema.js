import pg from 'pg';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const { Pool } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'postgres', // Connect to default database first
  user: 'postgres',
  password: 'root',
});

async function runSchema() {
  try {
    console.log('🔧 Setting up database...');

    // Create database if it doesn't exist
    const dbName = 'chatflow';
    const result = await pool.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [dbName]
    );

    if (result.rows.length === 0) {
      console.log(`📦 Creating database: ${dbName}`);
      await pool.query(`CREATE DATABASE ${dbName}`);
      console.log('✅ Database created');
    } else {
      console.log(`✅ Database ${dbName} already exists`);
    }

    // Close connection to default database
    await pool.end();

    // Connect to the chatflow database
    const appPool = new Pool({
      host: 'localhost',
      port: 5432,
      database: dbName,
      user: 'postgres',
      password: 'root',
    });

    // Read and execute schema
    const schemaPath = join(__dirname, '../../database/schema-local.sql');
    const schema = readFileSync(schemaPath, 'utf-8');

    console.log('📄 Running schema...');
    await appPool.query(schema);
    console.log('✅ Schema applied successfully');

    await appPool.end();
    console.log('🎉 Database setup complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error setting up database:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  }
}

runSchema();

