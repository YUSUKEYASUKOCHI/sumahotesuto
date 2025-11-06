'use client';

import { Meal } from '@/lib/types';

interface MealListProps {
  meals: Meal[];
  onMealDeleted: () => void;
}

export default function MealList({ meals, onMealDeleted }: MealListProps) {
  const mealTypeLabels = {
    breakfast: '朝食',
    lunch: '昼食',
    dinner: '夕食',
    snack: '間食',
  };

  const handleDelete = async (id: number, userId: number) => {
    if (!confirm('この食事記録を削除しますか？')) return;

    try {
      const response = await fetch(`/api/meals?id=${id}&user_id=${userId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        onMealDeleted();
      }
    } catch (error) {
      console.error('Failed to delete meal:', error);
      alert('削除に失敗しました');
    }
  };

  if (meals.length === 0) {
    return <p className="text-gray-500 text-sm">まだ食事記録がありません</p>;
  }

  return (
    <div className="space-y-2 mt-4">
      {meals.map((meal) => (
        <div
          key={meal.id}
          className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded">
                {mealTypeLabels[meal.meal_type]}
              </span>
              <span className="font-medium">{meal.name}</span>
            </div>
            <div className="text-sm text-gray-600 mt-1">
              {meal.calories} kcal
              {meal.protein && ` | タンパク質: ${meal.protein}g`}
              {meal.carbs && ` | 炭水化物: ${meal.carbs}g`}
              {meal.fat && ` | 脂質: ${meal.fat}g`}
            </div>
          </div>
          <button
            onClick={() => handleDelete(meal.id, meal.user_id)}
            className="ml-4 text-red-500 hover:text-red-700 text-sm"
          >
            削除
          </button>
        </div>
      ))}
    </div>
  );
}
