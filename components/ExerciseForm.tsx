'use client';

import { useState } from 'react';
import { User } from '@/lib/types';

interface ExerciseFormProps {
  user: User;
  date: string;
  onExerciseAdded: () => void;
}

export default function ExerciseForm({ user, date, onExerciseAdded }: ExerciseFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    duration: '',
    calories_burned: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/exercises', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          ...formData,
          duration: parseInt(formData.duration),
          calories_burned: parseInt(formData.calories_burned),
          date,
        }),
      });

      if (response.ok) {
        setFormData({
          name: '',
          duration: '',
          calories_burned: '',
        });
        onExerciseAdded();
      }
    } catch (error) {
      console.error('Failed to add exercise:', error);
      alert('運動の追加に失敗しました');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4 space-y-3">
      <div className="grid grid-cols-3 gap-3">
        <input
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="運動名"
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
        />
        <input
          type="number"
          required
          value={formData.duration}
          onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
          placeholder="時間（分）"
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
        />
        <input
          type="number"
          required
          value={formData.calories_burned}
          onChange={(e) => setFormData({ ...formData, calories_burned: e.target.value })}
          placeholder="消費カロリー"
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
