import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { Exercise } from '@/lib/types';
import { generateInsights } from '@/lib/agent';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');
    const date = searchParams.get('date');

    if (!userId) {
      return NextResponse.json({ error: 'user_id is required' }, { status: 400 });
    }

    let query = 'SELECT * FROM exercises WHERE user_id = ?';
    const params: any[] = [userId];

    if (date) {
      query += ' AND date = ?';
      params.push(date);
    }

    query += ' ORDER BY date DESC, created_at DESC';

    const exercises = db.prepare(query).all(...params) as Exercise[];
    return NextResponse.json(exercises);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch exercises' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { user_id, name, duration, calories_burned, date } = data;

    const result = db.prepare(`
      INSERT INTO exercises (user_id, name, duration, calories_burned, date)
      VALUES (?, ?, ?, ?, ?)
    `).run(user_id, name, duration, calories_burned, date);

    const exercise = db.prepare('SELECT * FROM exercises WHERE id = ?').get(result.lastInsertRowid) as Exercise;

    // インサイトを再生成
    generateInsights(user_id);

    return NextResponse.json(exercise);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create exercise' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const userId = searchParams.get('user_id');

    if (!id || !userId) {
      return NextResponse.json({ error: 'id and user_id are required' }, { status: 400 });
    }

    db.prepare('DELETE FROM exercises WHERE id = ?').run(id);

    // インサイトを再生成
    generateInsights(parseInt(userId));

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete exercise' }, { status: 500 });
  }
}
