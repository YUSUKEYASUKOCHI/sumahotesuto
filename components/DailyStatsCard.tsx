'use client';

import { DailyStats } from '@/lib/types';

interface DailyStatsCardProps {
  stats: DailyStats;
  targetCalories: number;
}

export default function DailyStatsCard({ stats, targetCalories }: DailyStatsCardProps) {
  const remainingCalories = targetCalories - stats.net_calories;
  const progress = Math.min((stats.net_calories / targetCalories) * 100, 100);

  return (
    <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl shadow-lg p-6 text-white">
      <h2 className="text-xl font-semibold mb-4">今日の統計</h2>
      
      <div className="space-y-4">
        <div>
          <div className="flex justify-between mb-2">
            <span>目標カロリー</span>
            <span className="font-bold">{targetCalories} kcal</span>
          </div>
          <div className="w-full bg-primary-300 rounded-full h-3">
            <div
              className="bg-white rounded-full h-3 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between mt-2 text-sm">
            <span>消費: {stats.calories_consumed} kcal</span>
            <span>運動: {stats.calories_burned} kcal</span>
            <span>純: {stats.net_calories} kcal</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-primary-400">
          <div>
            <div className="text-sm opacity-90">タンパク質</div>
            <div className="text-2xl font-bold">{stats.protein.toFixed(1)}g</div>
          </div>
          <div>
            <div className="text-sm opacity-90">炭水化物</div>
            <div className="text-2xl font-bold">{stats.carbs.toFixed(1)}g</div>
          </div>
          <div>
            <div className="text-sm opacity-90">脂質</div>
            <div className="text-2xl font-bold">{stats.fat.toFixed(1)}g</div>
          </div>
        </div>

        {remainingCalories > 0 && (
          <div className="pt-4 border-t border-primary-400 text-center">
            <div className="text-sm opacity-90">残りカロリー</div>
            <div className="text-3xl font-bold">{Math.round(remainingCalories)} kcal</div>
          </div>
        )}
      </div>
    </div>
  );
}
