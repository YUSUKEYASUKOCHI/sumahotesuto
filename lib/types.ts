export interface User {
  id: number;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  height: number;
  current_weight: number;
  target_weight: number;
  activity_level: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  goal: 'lose' | 'maintain' | 'gain';
  created_at: string;
}

export interface Meal {
  id: number;
  user_id: number;
  name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  date: string;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  created_at: string;
}

export interface Exercise {
  id: number;
  user_id: number;
  name: string;
  duration: number;
  calories_burned: number;
  date: string;
  created_at: string;
}

export interface WeightRecord {
  id: number;
  user_id: number;
  weight: number;
  date: string;
  created_at: string;
}

export interface AgentInsight {
  id: number;
  user_id: number;
  insight_type: 'suggestion' | 'warning' | 'encouragement' | 'reminder';
  message: string;
  priority: 'low' | 'medium' | 'high';
  date: string;
  created_at: string;
}

export interface DailyStats {
  date: string;
  calories_consumed: number;
  calories_burned: number;
  net_calories: number;
  protein: number;
  carbs: number;
  fat: number;
}
