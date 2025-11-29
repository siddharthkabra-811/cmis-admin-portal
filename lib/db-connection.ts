import { Pool } from 'pg';

// Create a connection pool
const pool = new Pool({
  host: process.env.DB_HOST || 'cmis-db.cxk6kumkovng.us-east-1.rds.amazonaws.com',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'cmis-db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'CMISTAMU2025',
  // RDS requires SSL - enable it by default
  ssl: process.env.DB_SSL !== 'false' ? { rejectUnauthorized: false } : false,
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test the connection
pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected error on idle client', err);
  process.exit(-1);
});

// Helper function to execute queries
export async function query(text: string, params?: any[]) {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Executed query', { text, duration, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

// Helper function to get a client from the pool
export function getClient() {
  return pool.connect();
}

// Initialize database tables
export async function initializeDatabase() {
  try {
    // Test connection first
    await query('SELECT NOW()');
    console.log('✅ Database connection successful');
    
    // Ensure we're using the public schema
    await query('SET search_path TO public');
    
    // Create users table with explicit schema reference
    await query(`
      CREATE TABLE IF NOT EXISTS public.users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255),
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Users table created/verified');

    // Create events table with explicit schema reference
    await query(`
      CREATE TABLE IF NOT EXISTS public.events (
        id SERIAL PRIMARY KEY,
        title VARCHAR(500) NOT NULL,
        description TEXT,
        pdf_url VARCHAR(1000),
        created_by INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_event_user FOREIGN KEY (created_by) REFERENCES public.users(id)
      )
    `);
    console.log('✅ Events table created/verified');

    // Ensure file_key column exists on events table for S3 object keys
    await query(`
      ALTER TABLE public.events
      ADD COLUMN IF NOT EXISTS file_key VARCHAR(1000)
    `);

    // Create judges table with explicit schema reference
    await query(`
      CREATE TABLE IF NOT EXISTS public.judges (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        event_id INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_judge_event FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Judges table created/verified');

    // Create indexes for better performance
    await query(`
      CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username)
    `);
    await query(`
      CREATE INDEX IF NOT EXISTS idx_events_created_by ON public.events(created_by)
    `);
    await query(`
      CREATE INDEX IF NOT EXISTS idx_judges_event_id ON public.judges(event_id)
    `);

    // Check if admin user exists, if not create it
    const adminCheck = await query('SELECT id FROM public.users WHERE username = $1', ['admin']);
    if (adminCheck.rows.length === 0) {
      const bcrypt = require('bcryptjs');
      const hashedPassword = bcrypt.hashSync('admin123', 10);
      await query(
        'INSERT INTO public.users (username, email, password, role) VALUES ($1, $2, $3, $4)',
        ['admin', 'admin@cmis.tamu.edu', hashedPassword, 'admin']
      );
      console.log('✅ Default admin user created (username: admin, password: admin123)');
    }

    console.log('✅ Database tables initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    throw error;
  }
}

export default pool;

