
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Meal } from '@/lib/types';
import { PlusCircle, Utensils, Edit } from 'lucide-react';
import { useDrag } from 'react-dnd';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useMemo } from 'react';

interface DishMenuItemProps {
  dish: Meal;
  onEdit: (meal: Meal) => void;
}

function DishMenuItem({ dish, onEdit }: DishMenuItemProps) {
  const [, drag] = useDrag(() => ({
    type: 'meal',
    item: { mealId: dish.id, day: 'dish-menu' },
  }));

  return (
    <div
      ref={drag}
      className="p-3 mb-2 bg-card border rounded-lg cursor-grab active:cursor-grabbing flex justify-between items-center group"
    >
      <span>{dish.name}</span>
      <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100" onClick={() => onEdit(dish)}>
          <Edit className="h-4 w-4" />
      </Button>
    </div>
  );
}

interface DishMenuProps {
    dishes: Meal[];
    onNewRecipe: () => void;
    onEditRecipe: (meal: Meal) => void;
    dishCategories: string[];
  }
  
  export default function DishMenu({ dishes, onNewRecipe, onEditRecipe, dishCategories }: DishMenuProps) {
    const categorizedDishes = useMemo(() => {
        const uniqueCategories = Array.from(new Set([...dishCategories, 'Uncategorized']));
        const categories = uniqueCategories.reduce((acc, cat) => ({...acc, [cat]: []}), {} as Record<string, Meal[]>);
      
        return dishes.reduce((acc, dish) => {
          const category = dish.category && uniqueCategories.includes(dish.category) ? dish.category : 'Uncategorized';
          if (!acc[category]) {
            acc[category] = [];
          }
          acc[category].push(dish);
          return acc;
        }, categories);

    }, [dishes, dishCategories]);

    const categories = Object.keys(categorizedDishes).sort();
  
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Utensils />
            Dish Menu
            </CardTitle>
          <Button variant="outline" size="sm" onClick={onNewRecipe}>
            <PlusCircle className="mr-2" />
            New Recipe
          </Button>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96">
            {dishes.length > 0 ? (
               <Accordion type="multiple" defaultValue={categories} className="w-full">
               {categories.map(category => (
                categorizedDishes[category].length > 0 && (
                 <AccordionItem value={category} key={category}>
                   <AccordionTrigger>{category}</AccordionTrigger>
                   <AccordionContent>
                     {categorizedDishes[category].map(dish => <DishMenuItem key={dish.id} dish={dish} onEdit={onEditRecipe} />)}
                   </AccordionContent>
                 </AccordionItem>
                )
               ))}
             </Accordion>
            ) : (
              <p className="text-muted-foreground text-sm text-center pt-4">
                Add recipes to see them here.
              </p>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    );
  }

    
