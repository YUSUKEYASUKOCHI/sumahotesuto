import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { calculateTargetCalories } from '@/lib/agent';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');

    if (!userId) {
      return NextResponse.json({ error: 'user_id is required' }, { status: 400 });
    }

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const targetCalories = calculateTargetCalories(user);
    return NextResponse.json({ target_calories: targetCalories });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to calculate target calories' }, { status: 500 });
  }
}
