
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
import type { Meal, Ingredient, Product } from '@/lib/types';
import { Trash2, PlusCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { cn, generateId } from '@/lib/utils';
import { Check, ChevronsUpDown } from 'lucide-react';
import { measurementUnits } from '@/lib/types';


const conversionFactors: Record<string, Record<string, number>> = {
    'g': { 'kg': 0.001 },
    'kg': { 'g': 1000 },
    'ml': { 'l': 0.001 },
    'l': { 'ml': 1000 },
  };

interface RecipeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (recipe: Omit<Meal, 'id'>, mealId?: string) => void;
  meal: Meal | null;
  products: Product[];
  onAddNewProduct: (product: Product) => Product;
  dishCategories: string[];
}

export default function RecipeModal({
  isOpen,
  onClose,
  onSave,
  meal,
  products,
  onAddNewProduct,
  dishCategories
}: RecipeModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>('Uncategorized');
  const [ingredients, setIngredients] = useState<Partial<Ingredient>[]>([]);
  const [instructions, setInstructions] = useState('');
  const [openProducts, setOpenProducts] = useState<Record<number, boolean>>({});
  const [productSearch, setProductSearch] = useState<Record<number, string>>({});

  useEffect(() => {
    if (isOpen) {
      setName(meal?.name || '');
      setCategory(meal?.category || 'Uncategorized');
      const initialIngredients = meal?.ingredients?.map(ing => ({...ing})) || [{ id: generateId(), name: '', quantity: '', unit: 'g' }];
      setIngredients(initialIngredients);
      const initialSearch = initialIngredients.reduce((acc, ing, index) => {
        acc[index] = ing.name || '';
        return acc;
      }, {} as Record<number, string>);
      setProductSearch(initialSearch);
      setInstructions(meal?.instructions || '');
    }
  }, [isOpen, meal]);

  const handleIngredientChange = (index: number, field: keyof Ingredient, value: string | number) => {
    const newIngredients = [...ingredients];
    const currentIngredient = { ...newIngredients[index] };
  
    if (field === 'quantity') {
      const newQuantity = value === '' ? '' : Math.max(0, Number(value));
      currentIngredient[field] = newQuantity;
    } else if (field === 'unit') {
        const oldUnit = currentIngredient.unit;
        const newUnit = value as string;
        const quantity = currentIngredient.quantity;

        if (oldUnit && newUnit && quantity && oldUnit !== newUnit && oldUnit !== 'pcs' && newUnit !== 'pcs') {
            const factor = conversionFactors[oldUnit]?.[newUnit];
            if (factor) {
                currentIngredient.quantity = Number((Number(quantity) * factor).toPrecision(3));
            }
        }
        currentIngredient[field] = newUnit;
    } else {
      currentIngredient[field] = value as string;
    }
  
    newIngredients[index] = currentIngredient;
    setIngredients(newIngredients);
  };

  const handleProductSelect = (index: number, productName: string) => {
    const product = products.find(p => p.name.toLowerCase() === productName.toLowerCase());
    const newIngredients = [...ingredients];
    newIngredients[index] = {
      ...newIngredients[index],
      id: newIngredients[index].id || generateId(),
      name: product?.name || productName,
      unit: product?.unit || newIngredients[index].unit || 'g',
    };
    setIngredients(newIngredients);
    setOpenProducts(prev => ({...prev, [index]: false}));
    setProductSearch(prev => ({...prev, [index]: product?.name || productName}));
  };

  const handleAddNewProductToRecipe = (index: number, productName: string) => {
    if (!productName.trim()) return;

    const existingProduct = products.find(p => p.name.toLowerCase() === productName.trim().toLowerCase());
    if (existingProduct) {
        handleProductSelect(index, existingProduct.name);
        return;
    }

    const newProduct: Product = {
        id: generateId(),
        name: productName.trim(),
        category: 'Other',
        unit: 'pcs'
    };
    const addedProduct = onAddNewProduct(newProduct);
    handleProductSelect(index, addedProduct.name);
  }
  

  const addIngredient = () => {
    setIngredients([...ingredients, { id: generateId(), name: '', quantity: '', unit: 'g' }]);
  };

  const removeIngredient = (index: number) => {
    const newIngredients = ingredients.filter((_, i) => i !== index);
    setIngredients(newIngredients);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      const finalIngredients = ingredients.filter(
        ing => ing.name && ing.name.trim() !== '' && ing.quantity !== ''
      ).map(ing => ({...ing, id: ing.id || generateId(), quantity: Number(ing.quantity)} as Ingredient));

      onSave({ name, category, ingredients: finalIngredients, instructions }, meal?.id);
    }
  };

  const uniqueDishCategories = useMemo(() => Array.from(new Set([...dishCategories, 'Uncategorized'])).sort(), [dishCategories]);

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

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="recipe-category" className="text-right">
                Category
              </Label>
              <select
                id="recipe-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="col-span-3 w-full border border-input rounded-md px-2 py-2 text-sm bg-background"
                >
                {uniqueDishCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            
            <div className="grid grid-cols-4 items-start gap-4">
              <Label className="text-right pt-2">Ingredients</Label>
              <div className="col-span-3 space-y-2">
                {ingredients.map((ing, index) => (
                  <div key={index} className="flex items-center gap-2">
                     <Popover open={openProducts[index]} onOpenChange={(isOpen) => setOpenProducts(prev => ({...prev, [index]: isOpen}))}>
                        <PopoverTrigger asChild>
                            <Button
                            variant="outline"
                            role="combobox"
                            className="w-[180px] justify-between"
                            >
                            {ing.name || "Select product..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[200px] p-0">
                            <Command 
                                filter={(value, search) => {
                                    if (products.find(p => p.name.toLowerCase() === value)?.name.toLowerCase().includes(search.toLowerCase())) return 1
                                    return 0
                                }}
                            >
                            <CommandInput 
                                placeholder="Search or add product..." 
                                value={productSearch[index]}
                                onValueChange={(value) => setProductSearch(prev => ({...prev, [index]: value}))}
                                onKeyDown={(e) => {
                                    if(e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddNewProductToRecipe(index, productSearch[index] || '')
                                    }
                                }}
                            />
                            <CommandList>
                                <CommandEmpty>
                                    <Button
                                        className='w-full'
                                        variant='ghost'
                                        onClick={() => handleAddNewProductToRecipe(index, productSearch[index] || '')}
                                    >
                                        Add "{productSearch[index]}"
                                    </Button>
                                </CommandEmpty>
                                <CommandGroup>
                                {products.map((product) => (
                                    <CommandItem
                                        key={product.id}
                                        value={product.name}
                                        onSelect={(currentValue) => {
                                            handleProductSelect(index, currentValue);
                                        }}
                                    >
                                    <Check
                                        className={cn(
                                        "mr-2 h-4 w-4",
                                        ing.name?.toLowerCase() === product.name.toLowerCase() ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                    {product.name}
                                    </CommandItem>
                                ))}
                                </CommandGroup>
                            </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>

                    <Input
                      type="number"
                      min="0"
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
