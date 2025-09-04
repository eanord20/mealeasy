'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { DragItem, Meal, MealType, WeeklyPlan } from '@/lib/types';
import { Coffee, GripVertical, Plus, Sandwich, Soup, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../ui/button';

interface MealCardProps {
  day: keyof WeeklyPlan;
  mealType: MealType;
  meal: Meal | null;
  onCardClick: (day: keyof WeeklyPlan, mealType: MealType, meal: Meal | null) => void;
  onDrop: (source: DragItem, target: DragItem) => void;
  onEditRecipe: (meal: Meal) => void;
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
  onEditRecipe,
}: MealCardProps) {
  const [isOver, setIsOver] = useState(false);
  const { icon: Icon, title } = mealTypeDetails[mealType];

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.dataTransfer.setData('application/json', JSON.stringify({ day, mealType, mealId: meal?.id }));
    e.currentTarget.style.opacity = '0.4';
  };

  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.style.opacity = '1';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOver(false);
    const source = JSON.parse(
      e.dataTransfer.getData('application/json')
    ) as DragItem;
    const target = { day, mealType, mealId: meal?.id };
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

  const hasRecipe = meal?.ingredients || meal?.instructions;

  return (
    <Card
      className={cn(
        'transition-all duration-200 ease-in-out group',
        isOver && 'border-primary border-dashed ring-2 ring-primary',
        meal ? 'cursor-default' : 'cursor-pointer hover:border-primary'
      )}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onClick={() => !meal && onCardClick(day, mealType, meal)}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="flex items-center">
            {hasRecipe && (
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => {e.stopPropagation(); if (meal) onEditRecipe(meal)}}>
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                </Button>
            )}
            <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent
        className={cn('h-24 flex items-center justify-center', meal && 'p-0')}
      >
        {meal ? (
          <div
            className="w-full h-full p-6 flex items-center justify-between cursor-pointer"
            onClick={() => onCardClick(day, mealType, meal)}
          >
            <p className="font-semibold text-lg flex-grow text-center">{meal.name}</p>
            <div
              draggable={!!meal}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              className="cursor-grab active:cursor-grabbing"
            >
              <GripVertical className="h-5 w-5 text-muted-foreground/50 shrink-0" />
            </div>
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
