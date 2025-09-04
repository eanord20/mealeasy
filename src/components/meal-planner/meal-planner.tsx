'use client';

import type { DragItem, Meal, MealType, WeeklyPlan } from '@/lib/types';
import MealCard from './meal-card';

interface MealPlannerProps {
  plan: WeeklyPlan;
  onCardClick: (day: keyof WeeklyPlan, mealType: MealType, meal: Meal | null) => void;
  onDrop: (source: DragItem, target: DragItem) => void;
  onEditRecipe: (meal: Meal) => void;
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

export default function MealPlanner({
  plan,
  onCardClick,
  onDrop,
  onEditRecipe,
}: MealPlannerProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4 lg:gap-6">
      {daysOfWeek.map(day => (
        <div key={day} className="flex flex-col gap-4">
          <h2 className="text-center font-bold text-lg text-primary-foreground/80 font-headline">
            {day}
          </h2>
          <div className="flex flex-col gap-4">
            <MealCard
              day={day}
              mealType="breakfast"
              meals={plan[day].breakfast}
              onCardClick={onCardClick}
              onDrop={onDrop}
              onEditRecipe={onEditRecipe}
            />
            <MealCard
              day={day}
              mealType="lunch"
              meals={plan[day].lunch}
              onCardClick={onCardClick}
              onDrop={onDrop}
              onEditRecipe={onEditRecipe}
            />
            <MealCard
              day={day}
              mealType="dinner"
              meals={plan[day].dinner}
              onCardClick={onCardClick}
              onDrop={onDrop}
              onEditRecipe={onEditRecipe}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
