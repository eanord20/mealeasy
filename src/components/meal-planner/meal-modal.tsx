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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Meal, MealType, WeeklyPlan } from '@/lib/types';
import { useEffect, useState } from 'react';

interface MealModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, mealId?: string) => void;
  onDelete: () => void;
  meal: Meal | null;
  day: keyof WeeklyPlan | null;
  mealType: MealType | null;
  dishes: Meal[];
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
}: MealModalProps) {
  const [name, setName] = useState('');

  useEffect(() => {
    if (isOpen && meal) {
      setName(meal.name);
    } else {
      setName('');
    }
  }, [isOpen, meal]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSave(name, meal?.id);
    }
  };

  const mealTypeTitle = mealType
    ? mealType.charAt(0).toUpperCase() + mealType.slice(1)
    : '';

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {meal ? 'Edit Meal' : 'Add Meal'}
            </DialogTitle>
            <DialogDescription>
              {meal ? 'Change the details for' : 'Add a meal for'}{' '}
              <span className="font-semibold text-primary-foreground">
                {day}'s {mealTypeTitle}
              </span>
              . Type to search for an existing dish or create a new one.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Meal
              </Label>
              <div className="col-span-3 relative">
                <Input
                  id="name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full"
                  placeholder="e.g., Avocado Toast"
                  autoFocus
                  list="dish-suggestions"
                />
                <datalist id="dish-suggestions">
                    {dishes.map(d => <option key={d.id} value={d.name} />)}
                </datalist>
              </div>
            </div>
          </div>
          <DialogFooter>
            {meal && (
              <Button type="button" variant="destructive" onClick={onDelete}>
                Delete
              </Button>
            )}
            <Button type="submit">Save changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
