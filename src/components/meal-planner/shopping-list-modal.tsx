
'use client';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Ingredient, WeeklyPlan, DayMeals, MealType, Day } from '@/lib/types';
import { Download, Copy, PlusCircle, Trash2, Share2 } from 'lucide-react';
import { useState, useMemo, useEffect, useCallback } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { DateRange } from 'react-day-picker';
import { addDays, format, getDay, startOfWeek, endOfWeek } from 'date-fns';
import { cn, generateId } from '@/lib/utils';
import { Input } from '../ui/input';

const daysOfWeek: Day[] = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

const conversionFactors: Record<string, Record<string, number>> = {
    'g': { 'kg': 0.001 },
    'kg': { 'g': 1000 },
    'ml': { 'l': 0.001 },
    'l': { 'ml': 1000 },
  };

interface ShoppingListModalProps {
  isOpen: boolean;
  onClose: () => void;
  weeklyPlan?: WeeklyPlan;
  mealTypes: MealType[];
}

export default function ShoppingListModal({
  isOpen,
  onClose,
  weeklyPlan,
  mealTypes,
}: ShoppingListModalProps) {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const { toast } = useToast();
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: startOfWeek(new Date(), { weekStartsOn: 1 }),
    to: endOfWeek(new Date(), { weekStartsOn: 1 }),
  });
  
  const generateList = useCallback(() => {
    if (!weeklyPlan) return;

    const ingredientsMap = new Map<string, Ingredient>();
    
    let daysToInclude: Day[] = daysOfWeek;

    if (dateRange?.from) {
        const fromDayIndex = (getDay(dateRange.from) + 6) % 7; // Monday is 0
        const toDay = dateRange.to || dateRange.from;
        const toDayIndex = (getDay(toDay) + 6) % 7;
        daysToInclude = daysOfWeek.slice(fromDayIndex, toDayIndex + 1);
    }


    const processMeal = (meal: any) => {
        if (meal && meal.ingredients) {
            meal.ingredients.forEach((ing: Ingredient) => {
              const key = `${ing.name.toLowerCase()}_${ing.unit}`;
              if (ingredientsMap.has(key)) {
                const existing = ingredientsMap.get(key)!;
                existing.quantity = (Number(existing.quantity) || 0) + (Number(ing.quantity) || 0);
              } else {
                ingredientsMap.set(key, { ...ing, id: ing.id || generateId() });
              }
            });
        }
    }

    const processProduct = (product: any) => {
        const key = `${product.name.toLowerCase()}_${product.unit}`;
        if (ingredientsMap.has(key)) {
            const existing = ingredientsMap.get(key)!;
            existing.quantity = (Number(existing.quantity) || 0) + (Number(product.quantity) || 0);
        } else {
            ingredientsMap.set(key, {
                id: product.id || generateId(),
                name: product.name,
                quantity: product.quantity,
                unit: product.unit,
            });
        }
    }

    daysToInclude.forEach(dayName => {
        const dayPlan: DayMeals = weeklyPlan.days[dayName];
        if (dayPlan) {
            mealTypes.forEach(mealType => {
                const mealSlot = dayPlan[mealType];
                if (mealSlot) {
                    mealSlot.meals.forEach(processMeal);
                    mealSlot.products.forEach(processProduct);
                }
            })
        }
    });

    const sortedIngredients = Array.from(ingredientsMap.values()).sort((a, b) => a.name.localeCompare(b.name));
    setIngredients(sortedIngredients);
  }, [weeklyPlan, dateRange, mealTypes]);
  
  useEffect(() => {
    if(isOpen) {
        generateList();
        setCheckedItems({});
    }
  }, [isOpen, generateList]);

  const handleCheckedChange = (id: string) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleIngredientChange = (id: string, field: 'name' | 'quantity' | 'unit', value: string | number) => {
    setIngredients(prev => prev.map(ing => {
        if (ing.id === id) {
            const updatedIng = {...ing};
            if (field === 'quantity') {
                updatedIng.quantity = value === '' ? '' : Math.max(0, Number(value));
            } else if (field === 'unit') {
                const oldUnit = ing.unit;
                const newUnit = value as string;
                if (oldUnit !== newUnit && ing.quantity && oldUnit !== 'pcs' && newUnit !== 'pcs') {
                    const factor = conversionFactors[oldUnit]?.[newUnit];
                    if (factor) {
                        updatedIng.quantity = Number((Number(ing.quantity) * factor).toPrecision(3));
                    }
                }
                updatedIng.unit = newUnit;
            } else {
                updatedIng.name = value as string;
            }
            return updatedIng;
        }
        return ing;
    }));
  }

  const handleAddIngredient = () => {
    setIngredients(prev => [...prev, {id: generateId(), name: 'New Item', quantity: 1, unit: 'pcs'}])
  }

  const handleRemoveIngredient = (id: string) => {
    setIngredients(prev => prev.filter(ing => ing.id !== id));
  }
  
  const generateTextContent = () => {
    return ingredients.map(ing => `- ${ing.name} (${ing.quantity} ${ing.unit})`).join('\n');
  };

  const downloadShoppingList = () => {
    const content = generateTextContent();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'shopping-list.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: 'Success', description: 'Shopping list downloaded.' });
  };

  const copyToClipboard = () => {
    const content = generateTextContent();
    navigator.clipboard.writeText(content);
    toast({ title: 'Copied!', description: 'Shopping list copied to clipboard.' });
  };
  
  const shareShoppingList = () => {
    const content = generateTextContent();
    if (navigator.share) {
        navigator.share({
            title: 'My Shopping List',
            text: content,
        }).catch(err => {
            console.error("Share failed:", err);
            // Fallback to copy if share fails
            copyToClipboard();
        });
    } else {
        // Fallback for browsers that don't support Web Share API
        copyToClipboard();
    }
  }


  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Shopping List</DialogTitle>
          <DialogDescription>
            Generate a shopping list for a specific date range.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="date"
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !dateRange && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange?.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "LLL dd, y")} -{" "}
                        {format(dateRange.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(dateRange.from, "LLL dd, y")
                    )
                  ) : (
                    <span>Pick a date range</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={dateRange?.from}
                  selected={dateRange}
                  onSelect={setDateRange}
                  numberOfMonths={1}
                />
              </PopoverContent>
            </Popover>
        </div>


        <div className="max-h-[50vh] overflow-y-auto my-4 pr-2">
          {ingredients.length > 0 ? (
            <ul className="space-y-3">
              {ingredients.map(ing => (
                <li key={ing.id} className="flex items-center space-x-3 group">
                  <Checkbox
                    id={ing.id}
                    checked={checkedItems[ing.id] || false}
                    onCheckedChange={() => handleCheckedChange(ing.id)}
                  />
                  <Input
                    value={ing.name}
                    onChange={(e) => handleIngredientChange(ing.id, 'name', e.target.value)}
                    className={`flex-grow h-8 text-sm ${checkedItems[ing.id] ? 'line-through text-muted-foreground' : ''}`}
                  />
                  <Input
                    type="number"
                    min="0"
                    value={ing.quantity}
                    onChange={(e) => handleIngredientChange(ing.id, 'quantity', e.target.value)}
                    className={`w-20 h-8 text-sm ${checkedItems[ing.id] ? 'line-through text-muted-foreground' : ''}`}
                  />
                  <Input
                    value={ing.unit}
                    onChange={(e) => handleIngredientChange(ing.id, 'unit', e.target.value)}
                    className={`w-24 h-8 text-sm ${checkedItems[ing.id] ? 'line-through text-muted-foreground' : ''}`}
                  />
                   <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100" onClick={() => handleRemoveIngredient(ing.id)}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-sm text-muted-foreground py-8">
              No ingredients in your meal plan for the selected dates.
            </p>
          )}
        </div>
        <div className="flex justify-start">
            <Button variant="outline" size="sm" onClick={handleAddIngredient}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Item
            </Button>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={copyToClipboard}>
            <Copy className="mr-2 h-4 w-4" />
            Copy
          </Button>
          <Button variant="outline" onClick={shareShoppingList}>
            <Share2 className="mr-2 h-4 w-4" />
            Share
          </Button>
          <Button onClick={downloadShoppingList}>
            <Download className="mr-2 h-4 w-4" />
            Download .txt
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

    