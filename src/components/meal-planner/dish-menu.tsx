'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Meal } from '@/lib/types';
import { PlusCircle, Utensils } from 'lucide-react';

interface DishMenuProps {
  dishes: Meal[];
  onNewRecipe: () => void;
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

export default function DishMenu({ dishes, onNewRecipe }: DishMenuProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-bold">Dish Menu</CardTitle>
        <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onNewRecipe}>
                <PlusCircle className="h-4 w-4 mr-2" />
                New Recipe
            </Button>
            <Utensils className="h-5 w-5 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          {dishes.length > 0 ? (
            dishes.map(dish => <DishMenuItem key={dish.id} dish={dish} />)
          ) : (
            <p className="text-muted-foreground text-sm text-center pt-4">
              Add meals or recipes to see them here.
            </p>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
