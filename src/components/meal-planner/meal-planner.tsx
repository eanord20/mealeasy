
'use client';

import type { DragItem, Meal, MealType, WeeklyPlan } from '@/lib/types';
import MealCard from './meal-card';
import { Button } from '../ui/button';
import { PlusCircle, Trash2 } from 'lucide-react';
import { Input } from '../ui/input';
import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';

interface MealPlannerProps {
  plan: WeeklyPlan;
  onAddMeal: (day: keyof WeeklyPlan, mealType: MealType) => void;
  onAddProduct: (day: keyof WeeklyPlan, mealType: MealType) => void;
  onDrop: (source: DragItem, target: {day: keyof WeeklyPlan, mealType: MealType}) => void;
  onEditRecipe: (meal: Meal) => void;
  onDeleteMeal: (day: keyof WeeklyPlan, mealType: MealType, mealId: string) => void;
  onDeleteProduct: (day: keyof WeeklyPlan, mealType: MealType, index: number) => void;
  mealTypes: MealType[];
  onUpdateMealTypes: (newMealTypes: MealType[]) => void;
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
  onAddMeal,
  onAddProduct,
  onDrop,
  onEditRecipe,
  onDeleteMeal,
  onDeleteProduct,
  mealTypes,
  onUpdateMealTypes,
}: MealPlannerProps) {
  const [editingMealType, setEditingMealType] = useState<number | null>(null);
  const [newMealTypeName, setNewMealTypeName] = useState('');

  const handleAddMealType = () => {
    onUpdateMealTypes([...mealTypes, `New Column`]);
  };

  const handleRenameMealType = (index: number, newName: string) => {
    const updatedMealTypes = [...mealTypes];
    updatedMealTypes[index] = newName;
    onUpdateMealTypes(updatedMealTypes);
    setEditingMealType(null);
  };

  const handleDeleteMealType = (index: number) => {
    const updatedMealTypes = mealTypes.filter((_, i) => i !== index);
    onUpdateMealTypes(updatedMealTypes);
  }

  const gridColsClass = `grid-cols-[120px_repeat(${mealTypes.length},minmax(0,1fr))_40px]`;

  return (
    <div className="flex flex-col gap-1">
      <div className={`grid ${gridColsClass} gap-1 sticky top-16 bg-background py-2 z-10 items-center`}>
            <div className="text-center font-bold text-lg text-primary-foreground/80 font-headline">Day</div>
            {mealTypes.map((mealType, index) => (
                <div 
                  key={mealType} 
                  className="text-center font-bold text-lg text-primary-foreground/80 font-headline capitalize group relative"
                  onDoubleClick={() => {setEditingMealType(index); setNewMealTypeName(mealType)}}
                >
                  {editingMealType === index ? (
                     <Input 
                        value={newMealTypeName}
                        onChange={e => setNewMealTypeName(e.target.value)}
                        onBlur={() => handleRenameMealType(index, newMealTypeName)}
                        onKeyDown={e => {if (e.key === 'Enter') handleRenameMealType(index, newMealTypeName)}}
                        autoFocus
                        className='text-center'
                     />
                  ) : (
                    <>
                      {mealType}
                      <Button variant="ghost" size="icon" className="absolute -right-2 top-1/2 -translate-y-1/2 h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => handleDeleteMealType(index)}>
                        <Trash2 className="h-4 w-4"/>
                      </Button>
                    </>
                  )}
                </div>
            ))}
            <div className='flex justify-center'>
              <Button variant="ghost" size="icon" onClick={handleAddMealType}>
                <PlusCircle className="h-5 w-5" />
              </Button>
            </div>
        </div>
      {daysOfWeek.map(day => (
        <div key={day} className={`grid ${gridColsClass} gap-1 items-start`}>
          <h2 className="text-left font-bold text-lg text-primary-foreground/80 font-headline pt-2 sticky top-32">
            {day}
          </h2>
          {mealTypes.map(mealType => (
            <MealCard
              key={mealType}
              day={day}
              mealType={mealType}
              mealSlot={plan[day]?.[mealType] || {meals: [], products: []}}
              onAddMeal={onAddMeal}
              onAddProduct={onAddProduct}
              onDrop={onDrop}
              onEditRecipe={onEditRecipe}
              onDeleteMeal={onDeleteMeal}
              onDeleteProduct={onDeleteProduct}
            />
          ))}
          <div></div>
        </div>
      ))}
    </div>
  );
}
