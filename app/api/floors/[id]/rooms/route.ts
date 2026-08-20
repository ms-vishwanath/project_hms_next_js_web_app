import { NextResponse } from 'next/server';
import pool from '@/utils/db';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const client = await pool.connect();
    try {
      const res = await client.query(`
        SELECT r.*, COUNT(u.id) as user_count 
        FROM rooms r 
        LEFT JOIN users u ON r.id = u.current_room_id 
        WHERE r.floor_id = $1 
        GROUP BY r.id 
        ORDER BY r.room_number ASC
      `, [id]);
      return NextResponse.json(res.rows, { status: 200 });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Failed to fetch rooms', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { room_number } = await req.json();
    if (!room_number) return NextResponse.json({ message: 'Room number is required' }, { status: 400 });

    const client = await pool.connect();
    try {
      const res = await client.query(
        'INSERT INTO rooms (floor_id, room_number) VALUES ($1, $2) RETURNING *',
        [id, room_number]
      );
      return NextResponse.json(res.rows[0], { status: 201 });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Failed to create room', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
