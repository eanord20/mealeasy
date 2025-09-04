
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
import { ChevronsUpDown, Check, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


interface MealModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (mealId: string) => void;
  day: keyof WeeklyPlan | null;
  mealType: MealType | null;
  dishes: Meal[];
  dishCategories: string[];
  onNewRecipe: () => void;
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
}: MealModalProps) {
  const [selectedDishId, setSelectedDishId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');


  useEffect(() => {
    if(isOpen) {
      setSelectedDishId(null);
      setSelectedCategory('all');
    }
  }, [isOpen]);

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
    if (selectedDishId) {
      onSave(selectedDishId);
    }
  };

  const mealTypeTitle = mealType
    ? mealType.charAt(0).toUpperCase() + mealType.slice(1)
    : '';

  const selectedDishName = dishes.find(d => d.id === selectedDishId)?.name;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add Meal</DialogTitle>
            <DialogDescription>
              Add a meal for{' '}
              <span className="font-semibold text-primary-foreground">
                {day}'s {mealTypeTitle}
              </span>
              . Select a dish from your menu.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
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
                Dish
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
                      {selectedDishId
                        ? selectedDishName
                        : "Select dish..."}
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
                                    value={dish.id}
                                    onSelect={(currentValue) => {
                                        setSelectedDishId(currentValue);
                                        setOpen(false);
                                    }}
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 h-4 w-4",
                                            selectedDishId === dish.id ? "opacity-100" : "opacity-0"
                                        )}
                                    />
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
            <Button type="submit" disabled={!selectedDishId}>Save changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
