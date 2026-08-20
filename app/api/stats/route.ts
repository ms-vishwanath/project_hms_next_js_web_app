import { NextResponse } from 'next/server';
import pool from '@/utils/db';

export async function GET() {
  try {
    const client = await pool.connect();
    try {
      const usersCountRes = await client.query('SELECT COUNT(*) FROM users');
      const floorsCountRes = await client.query('SELECT COUNT(*) FROM floors');
      const roomsCountRes = await client.query('SELECT COUNT(*) FROM rooms');

      return NextResponse.json({
        users: parseInt(usersCountRes.rows[0].count),
        floors: parseInt(floorsCountRes.rows[0].count),
        rooms: parseInt(roomsCountRes.rows[0].count),
      }, { status: 200 });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Failed to fetch stats', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
