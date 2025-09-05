
'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Meal, MealType, WeeklyPlan } from '@/lib/types';
import { useMemo, useState, useEffect } from 'react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ChevronsUpDown, Check, PlusCircle, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '../ui/scroll-area';


interface MealModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (meals: Meal[]) => void;
  day: keyof WeeklyPlan | null;
  mealType: MealType | null;
  dishes: Meal[];
  dishCategories: string[];
  onNewRecipe: () => void;
  mealsInSlot: Meal[];
}

export default function MealModal({
  isOpen,
  onClose,
  onSave,
  day,
  mealType,
  dishes,
  dishCategories,
  onNewRecipe,
  mealsInSlot,
}: MealModalProps) {
  const [open, setOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [currentMeals, setCurrentMeals] = useState<Meal[]>([]);


  useEffect(() => {
    if(isOpen) {
      setSelectedCategory('all');
      setCurrentMeals(mealsInSlot);
    }
  }, [isOpen, mealsInSlot]);

  const categorizedDishes = useMemo(() => {
    const categories = [...dishCategories, 'Uncategorized'].reduce((acc, cat) => ({...acc, [cat]: []}), {} as Record<string, Meal[]>);
    
    return dishes.reduce((acc, dish) => {
      const category = dish.category && dishCategories.includes(dish.category) ? dish.category : 'Uncategorized';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(dish);
      return acc;
    }, categories);
  }, [dishes, dishCategories]);
  
  const categories = Object.keys(categorizedDishes).sort();

  const filteredDishes = useMemo(() => {
    if (selectedCategory === 'all') {
      return dishes;
    }
    return dishes.filter(dish => (dish.category || 'Uncategorized') === selectedCategory);
  }, [dishes, selectedCategory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(currentMeals);
  };

  const handleAddDish = (dishId: string) => {
    const dishToAdd = dishes.find(d => d.id === dishId);
    if (dishToAdd) {
        setCurrentMeals(prev => [...prev, dishToAdd]);
    }
  }

  const handleRemoveDish = (mealId: string) => {
    setCurrentMeals(prev => {
        const index = prev.findIndex(m => m.id === mealId);
        if (index > -1) {
          const newMeals = [...prev];
          newMeals.splice(index, 1);
          return newMeals;
        }
        return prev;
      });
  }

  const mealTypeTitle = mealType
    ? mealType.charAt(0).toUpperCase() + mealType.slice(1)
    : '';

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[525px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Meals</DialogTitle>
            <DialogDescription>
              Manage the meals for{' '}
              <span className="font-semibold text-primary-foreground">
                {day}'s {mealTypeTitle}
              </span>
              .
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            
            <div className='space-y-2'>
                <Label>Current Meals</Label>
                <ScrollArea className="h-32 border rounded-md p-2 bg-muted/50">
                    {currentMeals.length > 0 ? (
                        currentMeals.map((meal, index) => (
                            <div key={`${meal.id}-${index}`} className="flex items-center justify-between p-1 rounded-md hover:bg-accent/50 group">
                                <span>{meal.name}</span>
                                <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => handleRemoveDish(meal.id)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-muted-foreground text-center py-4">No meals added yet.</p>
                    )}
                </ScrollArea>
            </div>

             <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="category" className="text-right">
                    Category
                </Label>
                <div className="col-span-3">
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Categories</SelectItem>
                            {categories.map(cat => (
                                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
             </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Add Dish
              </Label>
              <div className="col-span-3">
              <Popover open={open} onOpenChange={setOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={open}
                      className="w-full justify-between"
                      disabled={filteredDishes.length === 0}
                    >
                      Select dish to add...
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[300px] p-0">
                    <Command>
                      <CommandInput placeholder="Search dish..." />
                      <CommandList>
                        <CommandEmpty>No dish found.</CommandEmpty>
                        <CommandGroup>
                            {filteredDishes.map((dish) => (
                                <CommandItem
                                    key={dish.id}
                                    value={dish.name}
                                    onSelect={() => {
                                        handleAddDish(dish.id);
                                        setOpen(false);
                                    }}
                                >
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                    {dish.name}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div className="flex justify-end">
                <Button type="button" variant="link" onClick={onNewRecipe}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    New Recipe
                </Button>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">Save changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
