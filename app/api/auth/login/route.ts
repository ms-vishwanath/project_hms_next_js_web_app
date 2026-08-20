import { NextResponse } from 'next/server';
import pool from '@/utils/db';
import bcrypt from 'bcryptjs';
import { SignJWT } from 'jose';

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json({ message: 'Username and password are required' }, { status: 400 });
    }

    const client = await pool.connect();
    
    try {
      // Find user
      const userRes = await client.query('SELECT id, username, password FROM users WHERE username = $1', [username]);
      const user = userRes.rows[0];

      if (!user) {
        return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
      }

      // Check password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
      }

      // Create session, expire in 7 days
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      const sessionRes = await client.query(
        'INSERT INTO sessions (user_id, expires_at) VALUES ($1, $2) RETURNING id',
        [user.id, expiresAt]
      );
      const sessionId = sessionRes.rows[0].id;

      // Sign JWT
      const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'super_secret_jwt_key_please_change_in_production');
      const token = await new SignJWT({ sessionId, userId: user.id, username: user.username })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('7d')
        .sign(secret);

      return NextResponse.json({
        message: 'Logged in successfully',
        token,
        user: { id: user.id, username: user.username }
      }, { status: 200 });

    } finally {
      client.release();
    }

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
