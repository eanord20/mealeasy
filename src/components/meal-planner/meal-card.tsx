
'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { DragItem, Meal, MealType, WeeklyPlan, Product, MealSlot } from '@/lib/types';
import { Plus, BookOpen, Trash2, Apple, Utensils } from 'lucide-react';
import { useDrop, useDrag } from 'react-dnd';
import { Button } from '../ui/button';
import React from 'react';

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
        "w-full p-1 flex items-center justify-between cursor-grab active:cursor-grabbing group/meal-item hover:bg-accent rounded-md",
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

interface ProductItemProps {
    product: Product & { quantity: number | string };
    onDelete: () => void;
  }
  
  function ProductItem({ product, onDelete }: ProductItemProps) {
    return (
      <div className="w-full p-1 flex items-center justify-between group/product-item hover:bg-accent rounded-md">
        <p className="flex-grow text-sm truncate">
          {product.name} <span className='text-muted-foreground'>({product.quantity} {product.unit})</span>
        </p>
        <div className="flex items-center opacity-0 group-hover/product-item:opacity-100 transition-opacity">
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); onDelete(); }}>
            <Trash2 className="h-4 w-4 text-muted-foreground" />
          </Button>
        </div>
      </div>
    );
  }

interface MealCardProps {
  day: keyof WeeklyPlan;
  mealType: MealType;
  mealSlot: MealSlot;
  onAddMeal: (day: keyof WeeklyPlan, mealType: MealType) => void;
  onAddProduct: (day: keyof WeeklyPlan, mealType: MealType) => void;
  onDrop: (source: DragItem, target: { day: keyof WeeklyPlan, mealType: MealType }) => void;
  onEditRecipe: (meal: Meal) => void;
  onDeleteMeal: (day: keyof WeeklyPlan, mealType: MealType, mealId: string) => void;
  onDeleteProduct: (day: keyof WeeklyPlan, mealType: MealType, index: number) => void;
}


export default function MealCard({
  day,
  mealType,
  mealSlot,
  onAddMeal,
  onAddProduct,
  onDrop,
  onEditRecipe,
  onDeleteMeal,
  onDeleteProduct,
}: MealCardProps) {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'meal',
    drop: (item: DragItem) => onDrop(item, { day, mealType }),
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }));

  const hasItems = mealSlot.meals.length > 0 || mealSlot.products.length > 0;

  return (
    <Card
      ref={drop}
      className={cn(
        'transition-colors duration-200 ease-in-out flex flex-col',
        isOver && 'border-primary border-dashed ring-2 ring-primary'
      )}
    >
      <CardHeader className="p-2 border-b">
        <CardTitle className="text-base capitalize">{mealType}</CardTitle>
      </CardHeader>
      <CardContent
        className={cn('flex-grow flex flex-col items-center justify-start p-2 min-h-[100px] gap-1')}
      >
        {hasItems ? (
          <div className="w-full space-y-0.5">
            {mealSlot.meals.map(meal => (
                <MealItem
                    key={meal.id}
                    meal={meal}
                    day={day}
                    mealType={mealType}
                    onEditRecipe={onEditRecipe}
                    onDelete={(mealId) => onDeleteMeal(day, mealType, mealId)}
                />
            ))}
            {mealSlot.products.map((product, index) => (
              <ProductItem 
                key={`${product.id}-${index}`}
                product={product}
                onDelete={() => onDeleteProduct(day, mealType, index)}
              />
            ))}
          </div>
        ) : (
          <div className="flex-grow flex flex-row items-center justify-center text-muted-foreground gap-2">
             <Button variant="ghost" className="flex flex-col h-auto p-2" onClick={() => onAddMeal(day, mealType)}>
                <Utensils className="h-5 w-5" />
                <p className="text-xs mt-1">Add Meal</p>
            </Button>
            <Button variant="ghost" className="flex flex-col h-auto p-2" onClick={() => onAddProduct(day, mealType)}>
                <Apple className="h-5 w-5" />
                <p className="text-xs mt-1">Add Product</p>
            </Button>
          </div>
        )}
        {hasItems && (
             <div className='flex items-center justify-center mt-auto w-full'>
                <Button variant="ghost" size="sm" className="flex-1 rounded-t-none" onClick={() => onAddMeal(day, mealType)}>
                    <Utensils className="h-4 w-4 mr-1" />
                    Meal
                </Button>
                 <Button variant="ghost" size="sm" className="flex-1 rounded-t-none" onClick={() => onAddProduct(day, mealType)}>
                    <Apple className="h-4 w-4 mr-1" />
                    Product
                </Button>
             </div>
        )}
      </CardContent>
    </Card>
  );
}
