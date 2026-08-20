import { NextResponse } from 'next/server';
import pool from '@/utils/db';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { room_number } = await req.json();
    if (!room_number) return NextResponse.json({ message: 'Room number is required' }, { status: 400 });

    const client = await pool.connect();
    try {
      const res = await client.query(
        'UPDATE rooms SET room_number = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        [room_number, id]
      );
      return NextResponse.json(res.rows[0], { status: 200 });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Failed to update room', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
