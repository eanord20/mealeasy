
'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Holiday, Meal, Product, HolidayMeal } from '@/lib/types';
import { useEffect, useMemo, useState } from 'react';
import { generateId } from '@/lib/utils';
import { CalendarIcon, Pencil, PlusCircle, Trash2, ChevronsUpDown, Check } from 'lucide-react';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Calendar } from '../ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { ScrollArea } from '../ui/scroll-area';

interface HolidayFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (holiday: Holiday) => void;
  holiday: Holiday | null;
  dishes: Meal[];
  dishCategories: string[];
  products: Product[];
  productCategories: string[];
  onNewRecipe: () => void;
  onNewProduct: (product: Product) => Product;
}

export default function HolidayFormModal({
  isOpen,
  onClose,
  onSave,
  holiday,
  dishes,
  ...mealModalProps
}: HolidayFormModalProps) {
  const [name, setName] = useState('');
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [description, setDescription] = useState('');
  const [guests, setGuests] = useState<number>(1);
  const [menu, setMenu] = useState<{ meals: HolidayMeal[], products: (Product & { quantity: number | string; })[] }>({ meals: [], products: [] });

  const [dishPopoverOpen, setDishPopoverOpen] = useState(false);

  useEffect(() => {
    if (holiday) {
      setName(holiday.name);
      setDate(new Date(holiday.date));
      setDescription(holiday.description);
      setGuests(holiday.guests || 1);
      setMenu(holiday.menu);
    } else {
      // Reset for new holiday
      setName('');
      setDate(new Date());
      setDescription('');
      setGuests(1);
      setMenu({ meals: [], products: [] });
    }
  }, [holiday, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !date) return;
    onSave({
      id: holiday?.id || generateId(),
      name,
      date,
      description,
      guests,
      menu,
    });
  };

  const handleAddDish = (dishId: string) => {
    const dishToAdd = dishes.find(d => d.id === dishId);
    if(dishToAdd && !menu.meals.find(m => m.id === dishId)) {
        setMenu(prev => ({
            ...prev,
            meals: [...prev.meals, {...dishToAdd, servings: guests}]
        }))
    }
    setDishPopoverOpen(false);
  }

  const handleRemoveMeal = (mealId: string) => {
    setMenu(prev => ({
        ...prev,
        meals: prev.meals.filter(m => m.id !== mealId)
    }))
  }

  const handleMealServingsChange = (mealId: string, newServings: number) => {
    setMenu(prev => ({
        ...prev,
        meals: prev.meals.map(m => m.id === mealId ? {...m, servings: newServings} : m)
    }))
  }


  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[625px]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{holiday ? 'Edit Holiday' : 'Add Holiday'}</DialogTitle>
              <DialogDescription>
                Plan a special menu for your holiday event.
              </DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-[70vh] overflow-y-auto pr-4">
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">Name</Label>
                <Input id="name" value={name} onChange={e => setName(e.target.value)} className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="date" className="text-right">Date</Label>
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                        variant={"outline"}
                        className={cn("col-span-3 justify-start text-left font-normal", !date && "text-muted-foreground")}
                        >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? format(date, "PPP") : <span>Pick a date</span>}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                        <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
                    </PopoverContent>
                </Popover>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="guests" className="text-right">Guests</Label>
                <Input id="guests" type="number" min="1" value={guests} onChange={e => setGuests(Number(e.target.value))} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="description" className="text-right pt-2">Description</Label>
                <Textarea id="description" value={description} onChange={e => setDescription(e.target.value)} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-start gap-4">
                 <Label className="text-right pt-2">Menu</Label>
                 <div className='col-span-3 space-y-4'>
                    <div className='border rounded-md p-4 min-h-[120px] bg-muted/30 space-y-2'>
                        {menu.meals.length === 0 ? <p className='text-sm text-muted-foreground text-center'>No dishes in menu.</p> :
                        menu.meals.map(meal => (
                           <div key={meal.id} className='flex items-center justify-between'>
                                <span className='text-sm font-medium'>{meal.name}</span>
                                <div className='flex items-center gap-2'>
                                    <Label htmlFor={`servings-${meal.id}`} className='text-xs'>Servings:</Label>
                                    <Input 
                                        id={`servings-${meal.id}`}
                                        type="number" 
                                        min="1" 
                                        value={meal.servings} 
                                        onChange={e => handleMealServingsChange(meal.id, Number(e.target.value))}
                                        className="h-8 w-20"
                                    />
                                     <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveMeal(meal.id)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                           </div>
                        ))
                        }
                    </div>
                     <Popover open={dishPopoverOpen} onOpenChange={setDishPopoverOpen}>
                          <PopoverTrigger asChild>
                              <Button variant="outline" className="w-full">
                                <PlusCircle className="mr-2 h-4 w-4"/> Add Dish
                              </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-full p-0">
                              <Command>
                                  <CommandInput placeholder="Search dish..." />
                                  <CommandList>
                                    <CommandEmpty>No dish found.</CommandEmpty>
                                      <CommandGroup>
                                          {dishes.map((dish) => (
                                              <CommandItem key={dish.id} value={dish.name} onSelect={() => handleAddDish(dish.id)}>
                                                  <PlusCircle className="mr-2 h-4 w-4" />{dish.name}
                                              </CommandItem>
                                          ))}
                                      </CommandGroup>
                                  </CommandList>
                              </Command>
                          </PopoverContent>
                      </Popover>
                 </div>
              </div>
            </div>
            </ScrollArea>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit">Save Holiday</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
