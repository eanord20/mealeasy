'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Meal } from '@/lib/types';
import { Utensils } from 'lucide-react';

interface DishMenuProps {
  dishes: Meal[];
}

function DishMenuItem({ dish }: { dish: Meal }) {
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData(
      'application/json',
      JSON.stringify({ day: 'dish-menu', mealType: dish.id, mealId: dish.id })
    );
    e.currentTarget.style.opacity = '0.4';
  };

  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    e.currentTarget.style.opacity = '1';
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className="p-3 mb-2 bg-card border rounded-lg cursor-grab active:cursor-grabbing"
    >
      {dish.name}
    </div>
  );
}

export default function DishMenu({ dishes }: DishMenuProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-bold">Dish Menu</CardTitle>
        <Utensils className="h-5 w-5 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          {dishes.length > 0 ? (
            dishes.map(dish => <DishMenuItem key={dish.id} dish={dish} />)
          ) : (
            <p className="text-muted-foreground text-sm text-center pt-4">
              Add meals to your planner to see them here.
            </p>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
