'use client';

import { Exercise } from '@/lib/types';

interface ExerciseListProps {
  exercises: Exercise[];
  onExerciseDeleted: () => void;
}

export default function ExerciseList({ exercises, onExerciseDeleted }: ExerciseListProps) {
  const handleDelete = async (id: number, userId: number) => {
    if (!confirm('この運動記録を削除しますか？')) return;

    try {
      const response = await fetch(`/api/exercises?id=${id}&user_id=${userId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        onExerciseDeleted();
      }
    } catch (error) {
      console.error('Failed to delete exercise:', error);
      alert('削除に失敗しました');
    }
  };

  if (exercises.length === 0) {
    return <p className="text-gray-500 text-sm">まだ運動記録がありません</p>;
  }

  return (
    <div className="space-y-2 mt-4">
      {exercises.map((exercise) => (
        <div
          key={exercise.id}
          className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <div>
            <div className="font-medium">{exercise.name}</div>
            <div className="text-sm text-gray-600">
              {exercise.duration}分 | {exercise.calories_burned} kcal消費
            </div>
          </div>
          <button
            onClick={() => handleDelete(exercise.id, exercise.user_id)}
            className="ml-4 text-red-500 hover:text-red-700 text-sm"
          >
            削除
          </button>
        </div>
      ))}
    </div>
  );
}
