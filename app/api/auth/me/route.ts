import { NextResponse } from 'next/server';
import pool from '@/utils/db';
import { jwtVerify } from 'jose';

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'super_secret_jwt_key_please_change_in_production');

    try {
      const { payload } = await jwtVerify(token, secret);
      const { sessionId, userId } = payload as { sessionId: string; userId: string };

      // Verify session exists in DB and is not expired
      const client = await pool.connect();
      try {
        const sessionRes = await client.query(
          'SELECT id FROM sessions WHERE id = $1 AND user_id = $2 AND expires_at > NOW()',
          [sessionId, userId]
        );

        if (sessionRes.rows.length === 0) {
          return NextResponse.json({ message: 'Session expired or invalid' }, { status: 401 });
        }

        const userRes = await client.query('SELECT id, username FROM users WHERE id = $1', [userId]);
        const user = userRes.rows[0];

        if (!user) {
           return NextResponse.json({ message: 'User not found' }, { status: 401 });
        }

        return NextResponse.json({ user }, { status: 200 });

      } finally {
        client.release();
      }
    } catch (e) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
    }
  } catch (error) {
    console.error('Auth verification error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
