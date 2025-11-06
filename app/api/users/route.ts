import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { User } from '@/lib/types';

export async function GET() {
  try {
    const users = db.prepare('SELECT * FROM users ORDER BY created_at DESC LIMIT 1').all() as User[];
    return NextResponse.json(users[0] || null);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { name, age, gender, height, current_weight, target_weight, activity_level, goal } = data;

    // 既存のユーザーを削除（シンプルな実装のため、1ユーザーのみ）
    db.prepare('DELETE FROM users').run();

    const result = db.prepare(`
      INSERT INTO users (name, age, gender, height, current_weight, target_weight, activity_level, goal)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(name, age, gender, height, current_weight, target_weight, activity_level, goal);

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid) as User;
    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}
