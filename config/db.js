import pg from 'pg';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Always load .env from the server folder
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const { PG_URI } = process.env;

let pgPool = null;

export async function connectDb() {
  console.log('Connecting to PostgreSQL database...');

  if (!PG_URI) {
    throw new Error('PG_URI is required');
  }

  pgPool = new pg.Pool({ connectionString: PG_URI });
  
  // Verify connection
  const client = await pgPool.connect();
  console.log('PostgreSQL connection established successfully.');
  client.release();
  
  // Auto run schema setup for PostgreSQL
  await initPostgresSchema();
}

export function getPgPool() {
  return pgPool;
}

// PostgreSQL Database Initialization
async function initPostgresSchema() {
  const query = `
    CREATE TABLE IF NOT EXISTS events (
      id VARCHAR(255) PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      date VARCHAR(255) NOT NULL,
      time VARCHAR(255) NOT NULL,
      location VARCHAR(255) NOT NULL,
      category VARCHAR(255) NOT NULL,
      image TEXT NOT NULL,
      price NUMERIC(10, 2) NOT NULL,
      capacity INTEGER NOT NULL,
      registered_count INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS registrations (
      id VARCHAR(255) PRIMARY KEY,
      event_id VARCHAR(255) NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      full_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(255) NOT NULL,
      college_company VARCHAR(255) NOT NULL DEFAULT '',
      num_tickets INTEGER NOT NULL DEFAULT 1,
      special_requests TEXT,
      created_at VARCHAR(255) NOT NULL
    );
  `;
  try {
    await pgPool.query(query);
    // Add columns dynamically for existing databases
    await pgPool.query(`
      ALTER TABLE registrations 
      ADD COLUMN IF NOT EXISTS college_company VARCHAR(255) NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS num_tickets INTEGER NOT NULL DEFAULT 1;
    `);
    console.log('PostgreSQL schema checked/created successfully with new columns.');
  } catch (err) {
    console.error('Failed to initialize PostgreSQL schema:', err.message);
    throw err;
  }
}
