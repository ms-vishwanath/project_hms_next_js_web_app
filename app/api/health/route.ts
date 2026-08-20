import { NextResponse } from 'next/server';
import pool from '@/utils/db';

export async function GET() {
  try {
    // Check database connection by executing a simple query
    const client = await pool.connect();
    const res = await client.query('SELECT 1 AS status');
    client.release();

    if (res.rows[0].status === 1) {
      return NextResponse.json(
        {
          server: 'healthy',
          database: 'healthy',
        },
        { status: 200 }
      );
    } else {
      throw new Error('Database query returned unexpected result');
    }
  } catch (error) {
    console.error('Health check failed:', error);
    return NextResponse.json(
      {
        server: 'healthy',
        database: 'unhealthy',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 503 }
    );
  }
}
