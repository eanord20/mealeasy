
'use client';

import type { DragItem, Meal, MealType, WeeklyPlan } from '@/lib/types';
import MealCard from './meal-card';

interface MealPlannerProps {
  plan: WeeklyPlan;
  onAddMeal: (day: keyof WeeklyPlan, mealType: MealType) => void;
  onAddProduct: (day: keyof WeeklyPlan, mealType: MealType) => void;
  onDrop: (source: DragItem, target: {day: keyof WeeklyPlan, mealType: MealType}) => void;
  onEditRecipe: (meal: Meal) => void;
  onDeleteMeal: (day: keyof WeeklyPlan, mealType: MealType, mealId: string) => void;
  onDeleteProduct: (day: keyof WeeklyPlan, mealType: MealType, productId: string, index: number) => void;
}

const daysOfWeek: (keyof WeeklyPlan)[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const mealTypes: MealType[] = ['breakfast', 'lunch', 'dinner'];

export default function MealPlanner({
  plan,
  onAddMeal,
  onAddProduct,
  onDrop,
  onEditRecipe,
  onDeleteMeal,
  onDeleteProduct,
}: MealPlannerProps) {
  return (
    <div className="flex flex-col gap-1">
      <div className="grid grid-cols-[60px_1fr_1fr_1fr] gap-1 sticky top-16 bg-background py-2 z-10">
            <div className="text-center font-bold text-lg text-primary-foreground/80 font-headline">Day</div>
            {mealTypes.map(mealType => (
                <div key={mealType} className="text-center font-bold text-lg text-primary-foreground/80 font-headline capitalize">
                    {mealType}
                </div>
            ))}
        </div>
      {daysOfWeek.map(day => (
        <div key={day} className="grid grid-cols-[60px_1fr_1fr_1fr] gap-1 items-start">
          <h2 className="text-left font-bold text-lg text-primary-foreground/80 font-headline pt-2 sticky top-32">
            {day}
          </h2>
            <MealCard
              day={day}
              mealType="breakfast"
              mealSlot={plan[day].breakfast}
              onAddMeal={onAddMeal}
              onAddProduct={onAddProduct}
              onDrop={onDrop}
              onEditRecipe={onEditRecipe}
              onDeleteMeal={onDeleteMeal}
              onDeleteProduct={onDeleteProduct}
            />
            <MealCard
              day={day}
              mealType="lunch"
              mealSlot={plan[day].lunch}
              onAddMeal={onAddMeal}
              onAddProduct={onAddProduct}
              onDrop={onDrop}
              onEditRecipe={onEditRecipe}
              onDeleteMeal={onDeleteMeal}
              onDeleteProduct={onDeleteProduct}
            />
            <MealCard
              day={day}
              mealType="dinner"
              mealSlot={plan[day].dinner}
              onAddMeal={onAddMeal}
              onAddProduct={onAddProduct}
              onDrop={onDrop}
              onEditRecipe={onEditRecipe}
              onDeleteMeal={onDeleteMeal}
              onDeleteProduct={onDeleteProduct}
            />
        </div>
      ))}
    </div>
  );
}
