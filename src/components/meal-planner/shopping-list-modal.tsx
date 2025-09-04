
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
import { Ingredient, WeeklyPlan, DayMeals } from '@/lib/types';
import { Download, Copy, PlusCircle, Trash2 } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { DateRange } from 'react-day-picker';
import { addDays, format, getDay, startOfWeek, endOfWeek } from 'date-fns';
import { cn, generateId } from '@/lib/utils';
import { Input } from '../ui/input';

const daysOfWeek: (keyof WeeklyPlan)[] = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

interface ShoppingListModalProps {
  isOpen: boolean;
  onClose: () => void;
  weeklyPlan: WeeklyPlan;
}

export default function ShoppingListModal({
  isOpen,
  onClose,
  weeklyPlan,
}: ShoppingListModalProps) {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const { toast } = useToast();
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: startOfWeek(new Date(), { weekStartsOn: 1 }),
    to: endOfWeek(new Date(), { weekStartsOn: 1 }),
  });
  
  const generateList = () => {
    if (!dateRange || !dateRange.from) {
        setIngredients([]);
        return;
    }

    const ingredientsMap = new Map<string, Ingredient>();
    const fromDayIndex = (getDay(dateRange.from) + 6) % 7; // Monday is 0
    const toDay = dateRange.to || dateRange.from;
    const toDayIndex = (getDay(toDay) + 6) % 7;

    const daysToInclude = daysOfWeek.slice(fromDayIndex, toDayIndex + 1);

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
        const dayPlan: DayMeals = weeklyPlan[dayName];
        if (dayPlan) {
            Object.values(dayPlan).forEach(mealSlot => {
                mealSlot.meals.forEach(processMeal);
                mealSlot.products.forEach(processProduct);
            });
        }
    });

    const sortedIngredients = Array.from(ingredientsMap.values()).sort((a, b) => a.name.localeCompare(b.name));
    setIngredients(sortedIngredients);
  };
  
  useEffect(() => {
    if(isOpen) {
        generateList();
    }
  }, [isOpen, dateRange, weeklyPlan]);

  const handleCheckedChange = (id: string) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleIngredientChange = (id: string, field: 'quantity' | 'unit', value: string | number) => {
    setIngredients(prev => prev.map(ing => ing.id === id ? {...ing, [field]: value} : ing));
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
            <Button onClick={generateList}>Generate List for Selected Dates</Button>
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
                    onChange={(e) => setIngredients(prev => prev.map(i => i.id === ing.id ? {...i, name: e.target.value} : i))}
                    className={`flex-grow h-8 text-sm ${checkedItems[ing.id] ? 'line-through text-muted-foreground' : ''}`}
                  />
                  <Input
                    type="number"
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
          <Button onClick={downloadShoppingList}>
            <Download className="mr-2 h-4 w-4" />
            Download .txt
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

    