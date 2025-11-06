import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { Meal } from '@/lib/types';
import { generateInsights } from '@/lib/agent';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');
    const date = searchParams.get('date');

    if (!userId) {
      return NextResponse.json({ error: 'user_id is required' }, { status: 400 });
    }

    let query = 'SELECT * FROM meals WHERE user_id = ?';
    const params: any[] = [userId];

    if (date) {
      query += ' AND date = ?';
      params.push(date);
    }

    query += ' ORDER BY date DESC, created_at DESC';

    const meals = db.prepare(query).all(...params) as Meal[];
    return NextResponse.json(meals);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch meals' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { user_id, name, calories, protein, carbs, fat, date, meal_type } = data;

    const result = db.prepare(`
      INSERT INTO meals (user_id, name, calories, protein, carbs, fat, date, meal_type)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(user_id, name, calories, protein || null, carbs || null, fat || null, date, meal_type);

    const meal = db.prepare('SELECT * FROM meals WHERE id = ?').get(result.lastInsertRowid) as Meal;

    // インサイトを再生成
    generateInsights(user_id);

    return NextResponse.json(meal);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create meal' }, { status: 500 });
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

    db.prepare('DELETE FROM meals WHERE id = ?').run(id);

    // インサイトを再生成
    generateInsights(parseInt(userId));

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete meal' }, { status: 500 });
  }
}
