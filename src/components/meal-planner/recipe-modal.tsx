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
import { Textarea } from '@/components/ui/textarea';
import type { Meal } from '@/lib/types';
import { useEffect, useState } from 'react';

interface RecipeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (recipe: Omit<Meal, 'id'>, mealId?: string) => void;
  meal: Meal | null;
}

export default function RecipeModal({
  isOpen,
  onClose,
  onSave,
  meal,
}: RecipeModalProps) {
  const [name, setName] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [instructions, setInstructions] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(meal?.name || '');
      setIngredients(meal?.ingredients || '');
      setInstructions(meal?.instructions || '');
    }
  }, [isOpen, meal]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSave({ name, ingredients, instructions }, meal?.id);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[525px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{meal ? 'Edit Recipe' : 'Add New Recipe'}</DialogTitle>
            <DialogDescription>
              {meal
                ? 'Edit the details of your recipe.'
                : 'Add a new recipe to your dish menu.'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="recipe-name" className="text-right">
                Name
              </Label>
              <Input
                id="recipe-name"
                value={name}
                onChange={e => setName(e.target.value)}
                className="col-span-3"
                placeholder="e.g., Spaghetti Carbonara"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="ingredients" className="text-right pt-2">
                Ingredients
              </Label>
              <Textarea
                id="ingredients"
                value={ingredients}
                onChange={e => setIngredients(e.target.value)}
                className="col-span-3"
                placeholder="List each ingredient on a new line..."
                rows={5}
              />
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="instructions" className="text-right pt-2">
                Instructions
              </Label>
              <Textarea
                id="instructions"
                value={instructions}
                onChange={e => setInstructions(e.target.value)}
                className="col-span-3"
                placeholder="Describe the cooking steps..."
                rows={8}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Save Recipe</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
