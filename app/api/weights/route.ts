import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { WeightRecord } from '@/lib/types';
import { generateInsights } from '@/lib/agent';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');

    if (!userId) {
      return NextResponse.json({ error: 'user_id is required' }, { status: 400 });
    }

    const weights = db.prepare(`
      SELECT * FROM weights 
      WHERE user_id = ? 
      ORDER BY date DESC 
      LIMIT 30
    `).all(userId) as WeightRecord[];

    return NextResponse.json(weights);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch weights' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { user_id, weight, date } = data;

    const result = db.prepare(`
      INSERT INTO weights (user_id, weight, date)
      VALUES (?, ?, ?)
    `).run(user_id, weight, date);

    const weightRecord = db.prepare('SELECT * FROM weights WHERE id = ?').get(result.lastInsertRowid) as WeightRecord;

    // ユーザーの現在体重を更新
    db.prepare('UPDATE users SET current_weight = ? WHERE id = ?').run(weight, user_id);

    // インサイトを再生成
    generateInsights(user_id);

    return NextResponse.json(weightRecord);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create weight record' }, { status: 500 });
  }
}
