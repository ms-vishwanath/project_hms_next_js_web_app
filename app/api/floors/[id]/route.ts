import { NextResponse } from 'next/server';
import pool from '@/utils/db';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { name } = await req.json();
    if (!name) return NextResponse.json({ message: 'Name is required' }, { status: 400 });

    const client = await pool.connect();
    try {
      const res = await client.query(
        'UPDATE floors SET name = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        [name, id]
      );
      return NextResponse.json(res.rows[0], { status: 200 });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Failed to update floor', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
