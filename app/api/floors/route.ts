import { NextResponse } from 'next/server';
import pool from '@/utils/db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    const client = await pool.connect();
    try {
      let res;
      if (id) {
        res = await client.query('SELECT * FROM floors WHERE id = $1 ORDER BY created_at ASC', [id]);
      } else {
        res = await client.query('SELECT * FROM floors ORDER BY created_at ASC');
      }
      return NextResponse.json(res.rows, { status: 200 });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Failed to fetch floors', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name } = await req.json();
    if (!name) return NextResponse.json({ message: 'Name is required' }, { status: 400 });

    const client = await pool.connect();
    try {
      const res = await client.query(
        'INSERT INTO floors (name) VALUES ($1) RETURNING *',
        [name]
      );
      return NextResponse.json(res.rows[0], { status: 201 });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Failed to create floor', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
