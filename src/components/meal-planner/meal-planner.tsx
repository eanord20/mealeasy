
'use client';

import type { DragItem, Meal, MealType, WeeklyPlan, Day } from '@/lib/types';
import MealCard from './meal-card';
import React from 'react';

interface MealPlannerProps {
  plan: WeeklyPlan;
  onOpenMealModal: (day: Day, mealType: MealType) => void;
  onDrop: (source: DragItem, target: {day: Day, mealType: MealType}) => void;
  onEditRecipe: (meal: Meal) => void;
  onDeleteMeal: (day: Day, mealType: MealType, mealId: string) => void;
  onDeleteProduct: (day: Day, mealType: MealType, index: number) => void;
}

const daysOfWeek: Day[] = [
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
  onOpenMealModal,
  onDrop,
  onEditRecipe,
  onDeleteMeal,
  onDeleteProduct,
}: MealPlannerProps) {
  return (
    <div className="grid grid-cols-[120px_repeat(3,1fr)] gap-2">
      <div className="text-center font-bold text-lg text-primary-foreground/80 font-headline sticky top-16 bg-background py-2 z-20"></div>
      {mealTypes.map(mealType => (
        <div key={mealType} className="text-center font-bold text-lg text-primary-foreground/80 font-headline capitalize sticky top-16 bg-background py-2 z-20">
          {mealType}
        </div>
      ))}
      {daysOfWeek.map(day => (
        <React.Fragment key={day}>
          <div className="text-left font-bold text-lg text-primary-foreground/80 font-headline pt-2 sticky top-24 bg-background h-full z-10">
            <h2 className="sticky top-24 pt-2">{day}</h2>
          </div>
          {mealTypes.map(mealType => (
            <MealCard
              key={mealType}
              day={day}
              mealType={mealType}
              mealSlot={plan.days[day]?.[mealType] || {meals: [], products: []}}
              onOpenMealModal={onOpenMealModal}
              onDrop={onDrop}
              onEditRecipe={onEditRecipe}
              onDeleteMeal={onDeleteMeal}
              onDeleteProduct={onDeleteProduct}
            />
          ))}
        </React.Fragment>
      ))}
    </div>
  );
}
