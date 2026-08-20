import { NextResponse } from 'next/server';
import pool from '@/utils/db';
import { jwtVerify } from 'jose';

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    const token = authHeader.split(' ')[1];
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'super_secret_jwt_key_please_change_in_production');
    
    let userId: string;
    try {
      const { payload } = await jwtVerify(token, secret);
      userId = payload.userId as string;
    } catch (e) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
    }

    const { room_id } = await req.json();
    if (!room_id) return NextResponse.json({ message: 'Room ID is required' }, { status: 400 });

    const client = await pool.connect();
    try {
      await client.query('UPDATE users SET current_room_id = $1 WHERE id = $2', [room_id, userId]);
      
      const roomDetails = await client.query(`
        SELECT r.room_number, f.name as floor_name 
        FROM rooms r 
        LEFT JOIN floors f ON r.floor_id = f.id 
        WHERE r.id = $1
      `, [room_id]);

      return NextResponse.json({ 
        message: 'Location updated successfully',
        room: roomDetails.rows[0]
      }, { status: 200 });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Failed to update location', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
