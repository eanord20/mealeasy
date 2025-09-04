'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { DragItem, Meal, MealType, WeeklyPlan } from '@/lib/types';
import { Coffee, GripVertical, Plus, Sandwich, Soup, BookOpen, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../ui/button';

interface MealCardProps {
  day: keyof WeeklyPlan;
  mealType: MealType;
  meals: Meal[];
  onCardClick: (day: keyof WeeklyPlan, mealType: MealType, meal: Meal | null) => void;
  onDrop: (source: DragItem, target: DragItem) => void;
  onEditRecipe: (meal: Meal) => void;
}

const mealTypeDetails = {
  breakfast: { icon: Coffee, title: 'Breakfast' },
  lunch: { icon: Sandwich, title: 'Lunch' },
  dinner: { icon: Soup, title: 'Dinner' },
};

function MealItem({ meal, day, mealType, onCardClick, onEditRecipe }: { meal: Meal, day: keyof WeeklyPlan, mealType: MealType, onCardClick: (day: keyof WeeklyPlan, mealType: MealType, meal: Meal | null) => void, onEditRecipe: (meal: Meal) => void }) {
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.dataTransfer.setData('application/json', JSON.stringify({ day, mealType, mealId: meal.id }));
    e.currentTarget.style.opacity = '0.4';
  };

  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.style.opacity = '1';
  };
  
  const hasRecipe = meal.ingredients || meal.instructions;

  return (
    <div
      className="w-full p-2 flex items-center justify-between cursor-pointer group/meal-item hover:bg-accent rounded-md"
      onClick={() => onCardClick(day, mealType, meal)}
    >
      <p className="font-semibold flex-grow">{meal.name}</p>
      <div className="flex items-center">
        {hasRecipe && (
            <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover/meal-item:opacity-100" onClick={(e) => {e.stopPropagation(); onEditRecipe(meal)}}>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
            </Button>
        )}
        <div
          draggable
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          className="cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="h-5 w-5 text-muted-foreground/50 shrink-0" />
        </div>
      </div>
    </div>
  );
}

export default function MealCard({
  day,
  mealType,
  meals,
  onCardClick,
  onDrop,
  onEditRecipe,
}: MealCardProps) {
  const [isOver, setIsOver] = useState(false);
  const { icon: Icon, title } = mealTypeDetails[mealType];

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOver(false);
    const source = JSON.parse(
      e.dataTransfer.getData('application/json')
    ) as DragItem;
    const target = { day, mealType };
    onDrop(source, target);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setIsOver(true);
  }
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setIsOver(false);
  }

  return (
    <Card
      className={cn(
        'transition-all duration-200 ease-in-out flex flex-col',
        isOver && 'border-primary border-dashed ring-2 ring-primary'
      )}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent
        className={cn('flex-grow flex flex-col items-center justify-start p-2 min-h-[100px]')}
      >
        {meals.length > 0 ? (
          <div className="w-full space-y-1">
            {meals.map(meal => (
                <MealItem key={meal.id} meal={meal} day={day} mealType={mealType} onCardClick={onCardClick} onEditRecipe={onEditRecipe} />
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
      </CardContent>
        {meals.length > 0 && (
             <Button variant="ghost" size="sm" className="w-full rounded-t-none" onClick={() => onCardClick(day, mealType, null)}>
                <Plus className="h-4 w-4 mr-1" />
                Add Meal
            </Button>
        )}
    </Card>
  );
}
