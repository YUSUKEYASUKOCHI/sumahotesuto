import db from './db';
import { User, Meal, Exercise, WeightRecord, AgentInsight, DailyStats } from './types';
import { format, subDays, parseISO } from 'date-fns';

// BMR計算（ハリス・ベネディクト方程式）
function calculateBMR(user: User): number {
  let bmr: number;
  if (user.gender === 'male') {
    bmr = 88.362 + (13.397 * user.current_weight) + (4.799 * user.height) - (5.677 * user.age);
  } else {
    bmr = 447.593 + (9.247 * user.current_weight) + (3.098 * user.height) - (4.330 * user.age);
  }

  // 活動レベルによる係数
  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
  };

  return Math.round(bmr * activityMultipliers[user.activity_level]);
}

// 目標カロリー計算
export function calculateTargetCalories(user: User): number {
  const tdee = calculateBMR(user);
  
  if (user.goal === 'lose') {
    return Math.round(tdee - 500); // 1週間で約0.5kg減量
  } else if (user.goal === 'gain') {
    return Math.round(tdee + 500); // 1週間で約0.5kg増量
  } else {
    return Math.round(tdee); // 維持
  }
}

// 日次統計の取得
function getDailyStats(userId: number, date: string): DailyStats {
  const meals = db.prepare(`
    SELECT calories, protein, carbs, fat 
    FROM meals 
    WHERE user_id = ? AND date = ?
  `).all(userId, date) as Meal[];

  const exercises = db.prepare(`
    SELECT calories_burned 
    FROM exercises 
    WHERE user_id = ? AND date = ?
  `).all(userId, date) as Exercise[];

  const caloriesConsumed = meals.reduce((sum, meal) => sum + meal.calories, 0);
  const caloriesBurned = exercises.reduce((sum, ex) => sum + ex.calories_burned, 0);
  const protein = meals.reduce((sum, meal) => sum + (meal.protein || 0), 0);
  const carbs = meals.reduce((sum, meal) => sum + (meal.carbs || 0), 0);
  const fat = meals.reduce((sum, meal) => sum + (meal.fat || 0), 0);

  return {
    date,
    calories_consumed: caloriesConsumed,
    calories_burned: caloriesBurned,
    net_calories: caloriesConsumed - caloriesBurned,
    protein,
    carbs,
    fat,
  };
}

// 過去7日間の統計取得
function getWeeklyStats(userId: number): DailyStats[] {
  const stats: DailyStats[] = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const date = format(subDays(today, i), 'yyyy-MM-dd');
    stats.push(getDailyStats(userId, date));
  }
  
  return stats;
}

// 体重の推移を取得
function getWeightTrend(userId: number): WeightRecord[] {
  return db.prepare(`
    SELECT * FROM weights 
    WHERE user_id = ? 
    ORDER BY date DESC 
    LIMIT 30
  `).all(userId) as WeightRecord[];
}

// AIエージェントによる分析とインサイト生成
export function generateInsights(userId: number): AgentInsight[] {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as User;
  if (!user) return [];

  const insights: AgentInsight[] = [];
  const today = format(new Date(), 'yyyy-MM-dd');
  const targetCalories = calculateTargetCalories(user);
  const todayStats = getDailyStats(userId, today);
  const weeklyStats = getWeeklyStats(userId);
  const weightTrend = getWeightTrend(userId);

  // 1. 今日のカロリー状況チェック
  if (todayStats.calories_consumed === 0) {
    insights.push({
      id: 0,
      user_id: userId,
      insight_type: 'reminder',
      message: '今日はまだ食事を記録していません。記録を始めましょう！',
      priority: 'medium',
      date: today,
      created_at: new Date().toISOString(),
    });
  } else if (Math.abs(todayStats.net_calories - targetCalories) > 300) {
    const diff = todayStats.net_calories - targetCalories;
    if (diff > 0) {
      insights.push({
        id: 0,
        user_id: userId,
        insight_type: 'warning',
        message: `今日のカロリーが目標より${Math.round(diff)}kcal多くなっています。軽い運動を追加するか、次の食事を調整しましょう。`,
        priority: 'high',
        date: today,
        created_at: new Date().toISOString(),
      });
    } else {
      insights.push({
        id: 0,
        user_id: userId,
        insight_type: 'suggestion',
        message: `今日のカロリーが目標より${Math.abs(Math.round(diff))}kcal少ないです。健康的な間食を追加することをお勧めします。`,
        priority: 'medium',
        date: today,
        created_at: new Date().toISOString(),
      });
    }
  }

  // 2. 栄養バランスチェック
  const avgProtein = weeklyStats.reduce((sum, s) => sum + s.protein, 0) / 7;
  const targetProtein = user.current_weight * 1.6; // 体重1kgあたり1.6g
  if (avgProtein < targetProtein * 0.8) {
    insights.push({
      id: 0,
      user_id: userId,
      insight_type: 'suggestion',
      message: `タンパク質の摂取量が少ないようです。目標は1日${Math.round(targetProtein)}gです。鶏肉、魚、豆類などを積極的に取り入れましょう。`,
      priority: 'medium',
      date: today,
      created_at: new Date().toISOString(),
    });
  }

  // 3. 運動習慣チェック
  const exerciseDays = weeklyStats.filter(s => s.calories_burned > 0).length;
  if (exerciseDays < 3) {
    insights.push({
      id: 0,
      user_id: userId,
      insight_type: 'suggestion',
      message: `今週の運動日数が${exerciseDays}日です。週3回以上の運動を目標にしましょう。`,
      priority: 'medium',
      date: today,
      created_at: new Date().toISOString(),
    });
  }

  // 4. 体重推移の分析
  if (weightTrend.length >= 7) {
    const recent = weightTrend.slice(0, 7);
    const oldest = recent[recent.length - 1];
    const newest = recent[0];
    const weightChange = newest.weight - oldest.weight;
    const expectedChange = user.goal === 'lose' ? -0.5 : user.goal === 'gain' ? 0.5 : 0;

    if (user.goal === 'lose' && weightChange > 0.2) {
      insights.push({
        id: 0,
        user_id: userId,
        insight_type: 'warning',
        message: '最近体重が増加傾向にあります。食事と運動を見直しましょう。',
        priority: 'high',
        date: today,
        created_at: new Date().toISOString(),
      });
    } else if (user.goal === 'lose' && weightChange < -0.5) {
      insights.push({
        id: 0,
        user_id: userId,
        insight_type: 'encouragement',
        message: `素晴らしい！過去1週間で${Math.abs(weightChange).toFixed(1)}kg減量できています。この調子で続けましょう！`,
        priority: 'low',
        date: today,
        created_at: new Date().toISOString(),
      });
    }
  }

  // 5. 記録の継続性チェック
  const recentMeals = db.prepare(`
    SELECT COUNT(*) as count 
    FROM meals 
    WHERE user_id = ? AND date >= date('now', '-7 days')
  `).get(userId) as { count: number };
  
  if (recentMeals.count < 14) {
    insights.push({
      id: 0,
      user_id: userId,
      insight_type: 'reminder',
      message: '食事記録を継続的に行うことで、より正確な分析ができます。毎日の記録を心がけましょう。',
      priority: 'low',
      date: today,
      created_at: new Date().toISOString(),
    });
  }

  // インサイトをデータベースに保存
  const insertInsight = db.prepare(`
    INSERT INTO agent_insights (user_id, insight_type, message, priority, date)
    VALUES (?, ?, ?, ?, ?)
  `);

  // 既存の今日のインサイトを削除
  db.prepare('DELETE FROM agent_insights WHERE user_id = ? AND date = ?').run(userId, today);

  // 新しいインサイトを保存
  insights.forEach(insight => {
    insertInsight.run(
      insight.user_id,
      insight.insight_type,
      insight.message,
      insight.priority,
      insight.date
    );
  });

  return insights;
}

// ユーザーの最新インサイトを取得
export function getLatestInsights(userId: number): AgentInsight[] {
  return db.prepare(`
    SELECT * FROM agent_insights 
    WHERE user_id = ? 
    ORDER BY 
      CASE priority 
        WHEN 'high' THEN 1 
        WHEN 'medium' THEN 2 
        WHEN 'low' THEN 3 
      END,
      created_at DESC
    LIMIT 10
  `).all(userId) as AgentInsight[];
}
