export type MealType = 'breakfast' | 'lunch' | 'dinner';

export interface Meal {
  id: string;
  name: string;
  ingredients?: string;
  instructions?: string;
}

export interface DayMeals {
  breakfast: Meal | null;
  lunch: Meal | null;
  dinner: Meal | null;
}

export interface WeeklyPlan {
  Monday: DayMeals;
  Tuesday: DayMeals;
  Wednesday: DayMeals;
  Thursday: DayMeals;
  Friday: DayMeals;
  Saturday: DayMeals;
  Sunday: DayMeals;
}

export interface DragItem {
  day: keyof WeeklyPlan | 'dish-menu';
  mealType: MealType | string; // string for dishId from dish-menu
  mealId?: string;
}
