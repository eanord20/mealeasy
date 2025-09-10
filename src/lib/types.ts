

export type MealType = 'breakfast' | 'lunch' | 'dinner';

export const measurementUnits = [
  'g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'oz', 'lb', 'pcs',
];

export const productCategories = ['Dairy', 'Fruits', 'Vegetables', 'Meat', 'Fish', 'Bakery', 'Pantry', 'Frozen', 'Drinks', 'Other'] as const;
export type ProductCategory = typeof productCategories[number] | 'from-recipe' | string;

export const dishCategories = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert', 'Soup', 'Salad', 'Main Course', 'Side Dish', 'Uncategorized'];

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  unit: string;
}

export interface Ingredient {
  id: string;
  name: string;
  quantity: number | string;
  unit: string;
}

export interface Meal {
  id: string;
  name: string;
  category: string;
  photoUrl?: string;
  description?: string;
  servings?: number;
  ingredients?: Ingredient[];
  instructions?: string[];
  link?: string;
}

export interface HolidayMeal extends Meal {
    servings: number;
}

export interface MealSlot {
    meals: Meal[];
    products: (Product & { quantity: number | string })[];
}

export interface Holiday {
  id: string;
  name: string;
  date: Date;
  description: string;
  guests: number;
  menu: {
    meals: HolidayMeal[];
    products: (Product & { quantity: number | string })[];
  }
}

export interface DayMeals {
  [mealType: string]: MealSlot;
}

export interface WeeklyPlan {
  id: string;
  name: string;
  days: {
    Monday: DayMeals;
    Tuesday: DayMeals;
    Wednesday: DayMeals;
    Thursday: DayMeals;
    Friday: DayMeals;
    Saturday: DayMeals;
    Sunday: DayMeals;
  }
}

export type Day = keyof WeeklyPlan['days'];

export interface DragItem {
  day: Day | 'dish-menu';
  mealType?: MealType;
  mealId: string;
}
