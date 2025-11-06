'use client';

import { useState } from 'react';
import { User } from '@/lib/types';

interface MealFormProps {
  user: User;
  date: string;
  onMealAdded: () => void;
}

export default function MealForm({ user, date, onMealAdded }: MealFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    meal_type: 'breakfast' as 'breakfast' | 'lunch' | 'dinner' | 'snack',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/meals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          ...formData,
          calories: parseInt(formData.calories),
          protein: formData.protein ? parseFloat(formData.protein) : null,
          carbs: formData.carbs ? parseFloat(formData.carbs) : null,
          fat: formData.fat ? parseFloat(formData.fat) : null,
          date,
        }),
      });

      if (response.ok) {
        setFormData({
          name: '',
          calories: '',
          protein: '',
          carbs: '',
          fat: '',
          meal_type: 'breakfast',
        });
        onMealAdded();
      }
    } catch (error) {
      console.error('Failed to add meal:', error);
      alert('食事の追加に失敗しました');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4 space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <input
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="食事名"
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
        />
        <select
          value={formData.meal_type}
          onChange={(e) => setFormData({ ...formData, meal_type: e.target.value as any })}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
        >
          <option value="breakfast">朝食</option>
          <option value="lunch">昼食</option>
          <option value="dinner">夕食</option>
          <option value="snack">間食</option>
        </select>
      </div>
      <div className="grid grid-cols-4 gap-3">
        <input
          type="number"
          required
          value={formData.calories}
          onChange={(e) => setFormData({ ...formData, calories: e.target.value })}
          placeholder="カロリー"
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
        />
        <input
          type="number"
          step="0.1"
          value={formData.protein}
          onChange={(e) => setFormData({ ...formData, protein: e.target.value })}
          placeholder="タンパク質(g)"
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
        />
        <input
          type="number"
          step="0.1"
          value={formData.carbs}
          onChange={(e) => setFormData({ ...formData, carbs: e.target.value })}
          placeholder="炭水化物(g)"
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
        />
        <input
          type="number"
          step="0.1"
          value={formData.fat}
          onChange={(e) => setFormData({ ...formData, fat: e.target.value })}
          placeholder="脂質(g)"
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
        />
      </div>
      <button
        type="submit"
        className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition-colors"
      >
        追加
      </button>
    </form>
  );
}
