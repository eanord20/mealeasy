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
import type { Meal, Ingredient } from '@/lib/types';
import { Trash2, PlusCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

interface RecipeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (recipe: Omit<Meal, 'id'>, mealId?: string) => void;
  meal: Meal | null;
}

const measurementUnits = [
  'g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'oz', 'lb', 'pcs',
];

export default function RecipeModal({
  isOpen,
  onClose,
  onSave,
  meal,
}: RecipeModalProps) {
  const [name, setName] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [instructions, setInstructions] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(meal?.name || '');
      setIngredients(meal?.ingredients || [{ id: new Date().toISOString(), name: '', quantity: '', unit: 'g' }]);
      setInstructions(meal?.instructions || '');
    }
  }, [isOpen, meal]);

  const handleIngredientChange = (index: number, field: keyof Ingredient, value: string | number) => {
    const newIngredients = [...ingredients];
    if (field === 'quantity') {
      newIngredients[index][field] = value === '' ? '' : Number(value);
    } else {
      newIngredients[index][field] = value as string;
    }
    setIngredients(newIngredients);
  };

  const addIngredient = () => {
    setIngredients([...ingredients, { id: new Date().toISOString(), name: '', quantity: '', unit: 'g' }]);
  };

  const removeIngredient = (index: number) => {
    const newIngredients = ingredients.filter((_, i) => i !== index);
    setIngredients(newIngredients);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      const finalIngredients = ingredients.filter(
        ing => ing.name.trim() !== '' && ing.quantity !== ''
      ).map(ing => ({...ing, quantity: Number(ing.quantity)}));

      onSave({ name, ingredients: finalIngredients, instructions }, meal?.id);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[625px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{meal ? 'Edit Recipe' : 'Add New Recipe'}</DialogTitle>
            <DialogDescription>
              {meal
                ? 'Edit the details of your recipe.'
                : 'Add a new recipe to your dish menu.'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4 max-h-[70vh] overflow-y-auto pr-4">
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
              <Label className="text-right pt-2">Ingredients</Label>
              <div className="col-span-3 space-y-2">
                {ingredients.map((ing, index) => (
                  <div key={ing.id} className="flex items-center gap-2">
                    <Input
                      type="text"
                      placeholder="Ingredient name"
                      value={ing.name}
                      onChange={(e) => handleIngredientChange(index, 'name', e.target.value)}
                    />
                    <Input
                      type="number"
                      placeholder="Qty"
                      value={ing.quantity}
                      onChange={(e) => handleIngredientChange(index, 'quantity', e.target.value)}
                      className="w-20"
                    />
                    <select
                      value={ing.unit}
                      onChange={(e) => handleIngredientChange(index, 'unit', e.target.value)}
                      className="w-24 border border-input rounded-md px-2 py-2 text-sm bg-background"
                    >
                      {measurementUnits.map(unit => <option key={unit} value={unit}>{unit}</option>)}
                    </select>
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeIngredient(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                 <Button type="button" variant="outline" size="sm" onClick={addIngredient}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Ingredient
                </Button>
              </div>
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
          <DialogFooter className="pt-4">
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
