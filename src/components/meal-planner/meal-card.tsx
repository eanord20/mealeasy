'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { DragItem, Meal, MealType, WeeklyPlan } from '@/lib/types';
import { Coffee, GripVertical, Plus, Sandwich, Soup } from 'lucide-react';
import { useState } from 'react';

interface MealCardProps {
  day: keyof WeeklyPlan;
  mealType: MealType;
  meal: Meal | null;
  onCardClick: (day: keyof WeeklyPlan, mealType: MealType, meal: Meal | null) => void;
  onDrop: (source: DragItem, target: DragItem) => void;
}

const mealTypeDetails = {
  breakfast: { icon: Coffee, title: 'Breakfast' },
  lunch: { icon: Sandwich, title: 'Lunch' },
  dinner: { icon: Soup, title: 'Dinner' },
};

export default function MealCard({
  day,
  mealType,
  meal,
  onCardClick,
  onDrop,
}: MealCardProps) {
  const [isOver, setIsOver] = useState(false);
  const { icon: Icon, title } = mealTypeDetails[mealType];

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ day, mealType, mealId: meal?.id }));
    e.currentTarget.style.opacity = '0.4';
  };

  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    e.currentTarget.style.opacity = '1';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsOver(false);
    const source = JSON.parse(
      e.dataTransfer.getData('application/json')
    ) as DragItem;
    const target = { day, mealType, mealId: meal?.id };
    onDrop(source, target);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDragEnter = () => setIsOver(true);
  const handleDragLeave = () => setIsOver(false);

  return (
    <Card
      className={cn(
        'transition-all duration-200 ease-in-out',
        isOver && 'border-primary border-dashed ring-2 ring-primary',
        meal ? 'cursor-grab hover:shadow-lg' : 'cursor-pointer hover:border-primary'
      )}
      draggable={!!meal}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onClick={() => !meal && onCardClick(day, mealType, meal)}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent
        className={cn('h-24 flex items-center justify-center', meal && 'p-0')}
      >
        {meal ? (
          <div
            className="w-full h-full p-6 flex items-center justify-between"
            onClick={() => onCardClick(day, mealType, meal)}
          >
            <p className="font-semibold text-lg flex-grow text-center">{meal.name}</p>
            <GripVertical className="h-5 w-5 text-muted-foreground/50 shrink-0" />
          </div>
        ) : (
          <div className="flex flex-col items-center text-muted-foreground">
            <Plus className="h-6 w-6" />
            <p className="text-xs mt-1">Add Meal</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
