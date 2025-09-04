'use client';

import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { DragItem, Meal, MealType, WeeklyPlan } from '@/lib/types';
import { Plus, BookOpen, Trash2 } from 'lucide-react';
import { useDrop, useDrag } from 'react-dnd';
import { Button } from '../ui/button';

interface MealItemProps {
  meal: Meal;
  day: keyof WeeklyPlan;
  mealType: MealType;
  onEditRecipe: (meal: Meal) => void;
  onDelete: (mealId: string) => void;
}

function MealItem({ meal, day, mealType, onEditRecipe, onDelete }: MealItemProps) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'meal',
    item: { mealId: meal.id, day, mealType },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  const hasRecipe = meal.ingredients || meal.instructions;

  return (
    <div
      ref={drag}
      className={cn(
        "w-full p-2 flex items-center justify-between cursor-grab active:cursor-grabbing group/meal-item hover:bg-accent rounded-md",
        isDragging && 'opacity-50'
        )}
    >
      <p className="font-semibold flex-grow text-sm truncate">{meal.name}</p>
      <div className="flex items-center opacity-0 group-hover/meal-item:opacity-100 transition-opacity">
        {hasRecipe && (
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => {e.stopPropagation(); onEditRecipe(meal)}}>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
            </Button>
        )}
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); onDelete(meal.id) }}>
          <Trash2 className="h-4 w-4 text-muted-foreground" />
        </Button>
      </div>
    </div>
  );
}

interface MealCardProps {
  day: keyof WeeklyPlan;
  mealType: MealType;
  meals: Meal[];
  onCardClick: (day: keyof WeeklyPlan, mealType: MealType, meal: Meal | null) => void;
  onDrop: (source: DragItem, target: { day: keyof WeeklyPlan, mealType: MealType }) => void;
  onEditRecipe: (meal: Meal) => void;
  onDeleteMeal: (day: keyof WeeklyPlan, mealType: MealType, mealId: string) => void;
}


export default function MealCard({
  day,
  mealType,
  meals,
  onCardClick,
  onDrop,
  onEditRecipe,
  onDeleteMeal,
}: MealCardProps) {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'meal',
    drop: (item: DragItem) => onDrop(item, { day, mealType }),
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }));

  return (
    <Card
      ref={drop}
      className={cn(
        'transition-colors duration-200 ease-in-out flex flex-col',
        isOver && 'border-primary border-dashed ring-2 ring-primary'
      )}
    >
      <CardContent
        className={cn('flex-grow flex flex-col items-center justify-start p-2 min-h-[100px] gap-1')}
      >
        {meals.length > 0 ? (
          <div className="w-full space-y-1">
            {meals.map(meal => (
                <MealItem
                    key={meal.id}
                    meal={meal}
                    day={day}
                    mealType={mealType}
                    onEditRecipe={onEditRecipe}
                    onDelete={(mealId) => onDeleteMeal(day, mealType, mealId)}
                />
            ))}
          </div>
        ) : (
          <div className="flex-grow flex items-center justify-center text-muted-foreground">
             <div 
                className="flex flex-col items-center text-muted-foreground cursor-pointer"
                onClick={() => onCardClick(day, mealType, null)}
            >
                <Plus className="h-6 w-6" />
                <p className="text-xs mt-1">Add Meal</p>
            </div>
          </div>
        )}
        {meals.length > 0 && (
             <Button variant="ghost" size="sm" className="w-full rounded-t-none mt-auto" onClick={() => onCardClick(day, mealType, null)}>
                <Plus className="h-4 w-4 mr-1" />
                Add Meal
            </Button>
        )}
      </CardContent>
    </Card>
  );
}
