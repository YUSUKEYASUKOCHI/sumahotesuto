'use client';

import { useState } from 'react';
import { User } from '@/lib/types';

interface WeightFormProps {
  user: User;
  date: string;
  onWeightAdded: () => void;
}

export default function WeightForm({ user, date, onWeightAdded }: WeightFormProps) {
  const [weight, setWeight] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/weights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          weight: parseFloat(weight),
          date,
        }),
      });

      if (response.ok) {
        setWeight('');
        onWeightAdded();
      }
    } catch (error) {
      console.error('Failed to add weight:', error);
      alert('体重の記録に失敗しました');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <input
        type="number"
        required
        step="0.1"
        value={weight}
        onChange={(e) => setWeight(e.target.value)}
        placeholder="体重 (kg)"
        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
      />
      <button
        type="submit"
        className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
      >
        記録
      </button>
    </form>
  );
}
