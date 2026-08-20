import { NextResponse } from 'next/server';
import pool from '@/utils/db';

export async function GET() {
  try {
    const client = await pool.connect();
    try {
      const res = await client.query(`
        SELECT u.id, u.username, u.created_at, r.room_number, f.name as floor_name
        FROM users u
        LEFT JOIN rooms r ON u.current_room_id = r.id
        LEFT JOIN floors f ON r.floor_id = f.id
        ORDER BY u.created_at DESC
      `);
      return NextResponse.json(res.rows, { status: 200 });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Failed to fetch users', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();
    if (!username || !password) return NextResponse.json({ message: 'Username and password are required' }, { status: 400 });

    const client = await pool.connect();
    try {
      // Check if user exists
      const existing = await client.query('SELECT * FROM users WHERE username = $1', [username]);
      if (existing.rows.length > 0) return NextResponse.json({ message: 'Username already exists' }, { status: 400 });

      const hashedPassword = await bcrypt.hash(password, 10);
      const res = await client.query(
        'INSERT INTO users (username, password) VALUES ($1, $2) RETURNING id, username, created_at',
        [username, hashedPassword]
      );
      return NextResponse.json(res.rows[0], { status: 201 });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Failed to create user', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
