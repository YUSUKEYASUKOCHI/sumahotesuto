import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { DailyStats } from '@/lib/types';
import { format, subDays } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');
    const days = parseInt(searchParams.get('days') || '7');

    if (!userId) {
      return NextResponse.json({ error: 'user_id is required' }, { status: 400 });
    }

    const stats: DailyStats[] = [];
    const today = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = format(subDays(today, i), 'yyyy-MM-dd');

      const meals = db.prepare(`
        SELECT calories, protein, carbs, fat 
        FROM meals 
        WHERE user_id = ? AND date = ?
      `).all(userId, date) as any[];

      const exercises = db.prepare(`
        SELECT calories_burned 
        FROM exercises 
        WHERE user_id = ? AND date = ?
      `).all(userId, date) as any[];

      const caloriesConsumed = meals.reduce((sum: number, meal: any) => sum + meal.calories, 0);
      const caloriesBurned = exercises.reduce((sum: number, ex: any) => sum + ex.calories_burned, 0);
      const protein = meals.reduce((sum: number, meal: any) => sum + (meal.protein || 0), 0);
      const carbs = meals.reduce((sum: number, meal: any) => sum + (meal.carbs || 0), 0);
      const fat = meals.reduce((sum: number, meal: any) => sum + (meal.fat || 0), 0);

      stats.push({
        date,
        calories_consumed: caloriesConsumed,
        calories_burned: caloriesBurned,
        net_calories: caloriesConsumed - caloriesBurned,
        protein,
        carbs,
        fat,
      });
    }

    return NextResponse.json(stats);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
