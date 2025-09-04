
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
import { ChevronsUpDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Label } from '../ui/label';

interface MealModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (mealId: string) => void;
  onDelete: () => void;
  meal: Meal | null;
  day: keyof WeeklyPlan | null;
  mealType: MealType | null;
  dishes: Meal[];
  dishCategories: string[];
}

export default function MealModal({
  isOpen,
  onClose,
  onSave,
  onDelete,
  meal,
  day,
  mealType,
  dishes,
  dishCategories,
}: MealModalProps) {
  const [selectedDishId, setSelectedDishId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if(isOpen) {
      setSelectedDishId(null);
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
            <DialogTitle>{meal ? 'Edit Meal' : 'Add Meal'}</DialogTitle>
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
                        {categories.map(category => (
                          categorizedDishes[category].length > 0 && (
                            <CommandGroup key={category} heading={category}>
                                {categorizedDishes[category].map((dish) => (
                                    <CommandItem
                                        key={dish.id}
                                        value={dish.name}
                                        onSelect={() => {
                                            setSelectedDishId(dish.id);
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
                          )
                        ))}
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>
          <DialogFooter>
            {meal && (
              <Button type="button" variant="destructive" onClick={onDelete}>
                Delete
              </Button>
            )}
            <Button type="submit" disabled={!selectedDishId}>Save changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

    