
'use client';

import type { DragItem, Meal, MealType, WeeklyPlan } from '@/lib/types';
import MealCard from './meal-card';

interface MealPlannerProps {
  plan: WeeklyPlan;
  onCardClick: (day: keyof WeeklyPlan, mealType: MealType, meal: Meal | null) => void;
  onDrop: (source: DragItem, target: {day: keyof WeeklyPlan, mealType: MealType}) => void;
  onEditRecipe: (meal: Meal) => void;
  onDeleteMeal: (day: keyof WeeklyPlan, mealType: MealType, mealId: string) => void;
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
  onCardClick,
  onDrop,
  onEditRecipe,
  onDeleteMeal,
}: MealPlannerProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-[80px_1fr_1fr_1fr] gap-2 sticky top-16 bg-background py-2 z-10">
            <div className="text-center font-bold text-lg text-primary-foreground/80 font-headline">Day</div>
            {mealTypes.map(mealType => (
                <div key={mealType} className="text-center font-bold text-lg text-primary-foreground/80 font-headline capitalize">
                    {mealType}
                </div>
            ))}
        </div>
      {daysOfWeek.map(day => (
        <div key={day} className="grid grid-cols-[80px_1fr_1fr_1fr] gap-2 items-start">
          <h2 className="text-left font-bold text-lg text-primary-foreground/80 font-headline pt-2 sticky top-32">
            {day}
          </h2>
            <MealCard
              day={day}
              mealType="breakfast"
              meals={plan[day].breakfast}
              onCardClick={onCardClick}
              onDrop={onDrop}
              onEditRecipe={onEditRecipe}
              onDeleteMeal={onDeleteMeal}
            />
            <MealCard
              day={day}
              mealType="lunch"
              meals={plan[day].lunch}
              onCardClick={onCardClick}
              onDrop={onDrop}
              onEditRecipe={onEditRecipe}
              onDeleteMeal={onDeleteMeal}
            />
            <MealCard
              day={day}
              mealType="dinner"
              meals={plan[day].dinner}
              onCardClick={onCardClick}
              onDrop={onDrop}
              onEditRecipe={onEditRecipe}
              onDeleteMeal={onDeleteMeal}
            />
        </div>
      ))}
    </div>
  );
}

    