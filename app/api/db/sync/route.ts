import { NextResponse } from 'next/server';
import pool from '@/utils/db';
import bcrypt from 'bcryptjs';

export async function GET() {
  const client = await pool.connect();

  try {
    // Start transaction
    await client.query('BEGIN');

    // 1. Create tables
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        username VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS floors (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS rooms (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        floor_id UUID REFERENCES floors(id) ON DELETE CASCADE,
        room_number VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS sessions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Add current_room_id to users if it doesn't exist
    await client.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS current_room_id UUID REFERENCES rooms(id) ON DELETE SET NULL;
    `);

    // 2. Check for default superadmin
    const superAdminUsername = process.env.SUPERADMIN_USERNAME;
    const superAdminPassword = process.env.SUPERADMIN_PASSWORD;

    if (!superAdminUsername || !superAdminPassword) {
      throw new Error('SUPERADMIN_USERNAME or SUPERADMIN_PASSWORD is not set in the environment variables.');
    }

    const checkAdminRes = await client.query('SELECT * FROM users WHERE username = $1', [superAdminUsername]);
    
    let adminCreated = false;
    if (checkAdminRes.rows.length === 0) {
      // Hash password and create superadmin
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(superAdminPassword, salt);

      await client.query(
        'INSERT INTO users (username, password) VALUES ($1, $2)',
        [superAdminUsername, hashedPassword]
      );
      adminCreated = true;
    }

    // Commit transaction
    await client.query('COMMIT');

    return NextResponse.json(
      {
        success: true,
        message: 'Database synced successfully.',
        models: ['users', 'floors', 'rooms'],
        superAdminStatus: adminCreated ? 'Created new superadmin' : 'Superadmin already exists'
      },
      { status: 200 }
    );

  } catch (error) {
    // Rollback transaction in case of error
    await client.query('ROLLBACK');
    console.error('Database sync failed:', error);
    
    return NextResponse.json(
      {
        success: false,
        message: 'Database sync failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  } finally {
    // Release the client back to the pool
    client.release();
  }
}
