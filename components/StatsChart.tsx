'use client';

import { DailyStats } from '@/lib/types';
import { format, parseISO } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface StatsChartProps {
  stats: DailyStats[];
  targetCalories: number;
}

export default function StatsChart({ stats, targetCalories }: StatsChartProps) {
  const chartData = stats.map((stat) => ({
    date: format(parseISO(stat.date), 'M/d'),
    '消費カロリー': stat.calories_consumed,
    '運動カロリー': stat.calories_burned,
    '純カロリー': stat.net_calories,
    '目標': targetCalories,
  }));

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="消費カロリー" stroke="#3b82f6" strokeWidth={2} />
          <Line type="monotone" dataKey="運動カロリー" stroke="#10b981" strokeWidth={2} />
          <Line type="monotone" dataKey="純カロリー" stroke="#8b5cf6" strokeWidth={2} />
          <Line type="monotone" dataKey="目標" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
