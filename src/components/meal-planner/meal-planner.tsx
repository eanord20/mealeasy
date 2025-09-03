'use client';

import type { DragItem, Meal, MealType, WeeklyPlan } from '@/lib/types';
import MealCard from './meal-card';

interface MealPlannerProps {
  plan: WeeklyPlan;
  onCardClick: (day: keyof WeeklyPlan, mealType: MealType, meal: Meal | null) => void;
  onSwap: (source: DragItem, target: DragItem) => void;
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
  onSwap,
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
              meal={plan[day].breakfast}
              onCardClick={onCardClick}
              onSwap={onSwap}
            />
            <MealCard
              day={day}
              mealType="lunch"
              meal={plan[day].lunch}
              onCardClick={onCardClick}
              onSwap={onSwap}
            />
            <MealCard
              day={day}
              mealType="dinner"
              meal={plan[day].dinner}
              onCardClick={onCardClick}
              onSwap={onSwap}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
