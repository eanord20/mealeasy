
'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Holiday, Meal, MealSlot, Product } from '@/lib/types';
import { useEffect, useState } from 'react';
import MealModal from '@/components/meal-planner/meal-modal';
import { generateId } from '@/lib/utils';
import { CalendarIcon, Pencil } from 'lucide-react';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Calendar } from '../ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import MealCard from '../meal-planner/meal-card';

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
  ...mealModalProps
}: HolidayFormModalProps) {
  const [name, setName] = useState('');
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [description, setDescription] = useState('');
  const [menu, setMenu] = useState<MealSlot>({ meals: [], products: [] });

  const [mealModalOpen, setMealModalOpen] = useState(false);

  useEffect(() => {
    if (holiday) {
      setName(holiday.name);
      setDate(new Date(holiday.date));
      setDescription(holiday.description);
      setMenu(holiday.menu);
    } else {
      // Reset for new holiday
      setName('');
      setDate(new Date());
      setDescription('');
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
      menu,
    });
  };

  const handleSaveMenu = (updatedMenu: MealSlot) => {
    setMenu(updatedMenu);
    setMealModalOpen(false);
  }

  const handleDeleteMeal = (mealId: string) => {
    setMenu(prev => ({
        ...prev,
        meals: prev.meals.filter(m => m.id !== mealId)
    }))
  }
  const handleDeleteProduct = (index: number) => {
    setMenu(prev => {
        const newProducts = [...prev.products];
        newProducts.splice(index, 1);
        return {
            ...prev,
            products: newProducts,
        }
    })
  }

  const hasItems = menu.meals.length > 0 || menu.products.length > 0;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[525px]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{holiday ? 'Edit Holiday' : 'Add Holiday'}</DialogTitle>
              <DialogDescription>
                Plan a special menu for your holiday event.
              </DialogDescription>
            </DialogHeader>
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
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="description" className="text-right pt-2">Description</Label>
                <Textarea id="description" value={description} onChange={e => setDescription(e.target.value)} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-start gap-4">
                 <Label className="text-right pt-2">Menu</Label>
                 <div className='col-span-3 border rounded-md p-4 min-h-[120px] bg-muted/30'>
                    {hasItems ? (
                      <div className="w-full space-y-1">
                        {menu.meals.map(meal => (
                            <div key={meal.id} className='text-sm font-medium'>{meal.name}</div>
                        ))}
                        {menu.products.map((prod, i) => (
                           <div key={`${prod.id}-${i}`} className='text-sm font-medium'>{prod.name} ({prod.quantity} {prod.unit})</div>
                        ))}
                      </div>
                    ) : <p className='text-sm text-muted-foreground text-center'>No items in menu.</p>}

                     <Button type="button" variant="outline" size="sm" className="mt-4 w-full" onClick={() => setMealModalOpen(true)}>
                        <Pencil className="mr-2 h-4 w-4"/> Edit Menu
                    </Button>
                 </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit">Save Holiday</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {mealModalOpen && (
        <MealModal
            isOpen={mealModalOpen}
            onClose={() => setMealModalOpen(false)}
            onSave={handleSaveMenu}
            day={null}
            mealType={null}
            mealSlot={menu}
            {...mealModalProps}
        />
      )}
    </>
  );
}
