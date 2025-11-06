'use client';

import { useEffect, useState } from 'react';
import { User, Meal, Exercise, WeightRecord, AgentInsight, DailyStats } from '@/lib/types';
import { format } from 'date-fns';
import DailyStatsCard from './DailyStatsCard';
import MealForm from './MealForm';
import ExerciseForm from './ExerciseForm';
import WeightForm from './WeightForm';
import MealList from './MealList';
import ExerciseList from './ExerciseList';
import InsightsPanel from './InsightsPanel';
import StatsChart from './StatsChart';

interface DashboardProps {
  user: User;
}

export default function Dashboard({ user }: DashboardProps) {
  const [today, setToday] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [meals, setMeals] = useState<Meal[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [weights, setWeights] = useState<WeightRecord[]>([]);
  const [insights, setInsights] = useState<AgentInsight[]>([]);
  const [stats, setStats] = useState<DailyStats[]>([]);
  const [targetCalories, setTargetCalories] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [user.id, today]);

  const loadData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchMeals(),
        fetchExercises(),
        fetchWeights(),
        fetchInsights(),
        fetchStats(),
        fetchTargetCalories(),
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMeals = async () => {
    const response = await fetch(`/api/meals?user_id=${user.id}&date=${today}`);
    const data = await response.json();
    setMeals(data);
  };

  const fetchExercises = async () => {
    const response = await fetch(`/api/exercises?user_id=${user.id}&date=${today}`);
    const data = await response.json();
    setExercises(data);
  };

  const fetchWeights = async () => {
    const response = await fetch(`/api/weights?user_id=${user.id}`);
    const data = await response.json();
    setWeights(data);
  };

  const fetchInsights = async () => {
    const response = await fetch(`/api/insights?user_id=${user.id}`);
    const data = await response.json();
    setInsights(data);
  };

  const fetchStats = async () => {
    const response = await fetch(`/api/stats?user_id=${user.id}&days=7`);
    const data = await response.json();
    setStats(data);
  };

  const fetchTargetCalories = async () => {
    const response = await fetch(`/api/target-calories?user_id=${user.id}`);
    const data = await response.json();
    setTargetCalories(data.target_calories);
  };

  const handleMealAdded = () => {
    fetchMeals();
    fetchStats();
    setTimeout(() => {
      fetchInsights();
    }, 500);
  };

  const handleMealDeleted = () => {
    fetchMeals();
    fetchStats();
    setTimeout(() => {
      fetchInsights();
    }, 500);
  };

  const handleExerciseAdded = () => {
    fetchExercises();
    fetchStats();
    setTimeout(() => {
      fetchInsights();
    }, 500);
  };

  const handleExerciseDeleted = () => {
    fetchExercises();
    fetchStats();
    setTimeout(() => {
      fetchInsights();
    }, 500);
  };

  const handleWeightAdded = () => {
    fetchWeights();
    setTimeout(() => {
      fetchInsights();
    }, 500);
  };

  const handleGenerateInsights = async () => {
    try {
      await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id }),
      });
      fetchInsights();
    } catch (error) {
      console.error('Failed to generate insights:', error);
    }
  };

  const todayStats = stats.find(s => s.date === today) || {
    date: today,
    calories_consumed: 0,
    calories_burned: 0,
    net_calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">読み込み中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">こんにちは、{user.name}さん</h1>
              <p className="text-sm text-gray-600">
                {format(new Date(today), 'yyyy年M月d日')}
              </p>
            </div>
            <input
              type="date"
              value={today}
              onChange={(e) => setToday(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左カラム */}
          <div className="lg:col-span-2 space-y-6">
            <DailyStatsCard stats={todayStats} targetCalories={targetCalories} />

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">食事記録</h2>
              <MealForm user={user} date={today} onMealAdded={handleMealAdded} />
              <MealList meals={meals} onMealDeleted={handleMealDeleted} />
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">運動記録</h2>
              <ExerciseForm user={user} date={today} onExerciseAdded={handleExerciseAdded} />
              <ExerciseList exercises={exercises} onExerciseDeleted={handleExerciseDeleted} />
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">体重記録</h2>
              <WeightForm user={user} date={today} onWeightAdded={handleWeightAdded} />
              {weights.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm text-gray-600 mb-2">最新の体重: {weights[0].weight}kg</p>
                  <p className="text-sm text-gray-600">
                    目標まで: {(user.target_weight - weights[0].weight).toFixed(1)}kg
                  </p>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">週間統計</h2>
              </div>
              <StatsChart stats={stats} targetCalories={targetCalories} />
            </div>
          </div>

          {/* 右カラム */}
          <div className="space-y-6">
            <InsightsPanel
              insights={insights}
              onGenerateInsights={handleGenerateInsights}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
