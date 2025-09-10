
'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Holiday, Meal, Product, HolidayMeal, measurementUnits } from '@/lib/types';
import { useEffect, useState, useMemo } from 'react';
import { generateId } from '@/lib/utils';
import { CalendarIcon, PlusCircle, Trash2, ChevronsUpDown, Check } from 'lucide-react';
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
  products,
  onNewRecipe,
  onNewProduct,
}: HolidayFormModalProps) {
  const [name, setName] = useState('');
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [description, setDescription] = useState('');
  const [guests, setGuests] = useState<number>(1);
  const [menu, setMenu] = useState<{ meals: HolidayMeal[], products: (Product & { quantity: number | string; })[] }>({ meals: [], products: [] });

  const [openDishes, setOpenDishes] = useState<Record<number, boolean>>({});
  const [dishSearch, setDishSearch] = useState<Record<number, string>>({});

  const [openProducts, setOpenProducts] = useState<Record<number, boolean>>({});
  const [productSearch, setProductSearch] = useState<Record<number, string>>({});


  useEffect(() => {
    if (holiday) {
      setName(holiday.name);
      setDate(new Date(holiday.date));
      setDescription(holiday.description);
      setGuests(holiday.guests || 1);
      setMenu(holiday.menu);
      const initialDishSearch = holiday.menu.meals.reduce((acc, meal, index) => {
        acc[index] = meal.name || '';
        return acc;
      }, {} as Record<number, string>);
      setDishSearch(initialDishSearch);
      const initialProductSearch = holiday.menu.products.reduce((acc, product, index) => {
        acc[index] = product.name || '';
        return acc;
      }, {} as Record<number, string>);
      setProductSearch(initialProductSearch);
    } else {
      // Reset for new holiday
      setName('');
      setDate(new Date());
      setDescription('');
      setGuests(1);
      setMenu({ meals: [], products: [] });
      setDishSearch({});
      setProductSearch({});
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

  // Dish handlers
  const handleDishSelect = (index: number, dishName: string) => {
    const dish = dishes.find(d => d.name.toLowerCase() === dishName.toLowerCase());
    
    if (dish) {
        const newMeals = [...menu.meals];
        newMeals[index] = {
            ...dish,
            servings: newMeals[index]?.servings || guests,
        };
        setMenu(prev => ({ ...prev, meals: newMeals}));
        setOpenDishes(prev => ({...prev, [index]: false}));
        setDishSearch(prev => ({...prev, [index]: dish.name}));
    }
  };

  const handleAddNewDish = () => {
    onClose();
    onNewRecipe();
  }

  const addMenuDish = () => {
    const newMeal: HolidayMeal = {
        id: generateId(),
        name: '',
        category: 'Uncategorized',
        servings: guests
    };
    setMenu(prev => ({...prev, meals: [...prev.meals, newMeal]}));
  };

  const removeMenuDish = (index: number) => {
    const newMeals = menu.meals.filter((_, i) => i !== index);
    setMenu(prev => ({...prev, meals: newMeals}));
  };

  const handleMealServingsChange = (index: number, newServings: number) => {
    const newMeals = [...menu.meals];
    newMeals[index].servings = newServings;
    setMenu(prev => ({...prev, meals: newMeals}));
  }

  // Product Handlers
  const addMenuProduct = () => {
    const newProduct: (Product & { quantity: string | number }) = {
        id: generateId(),
        name: '',
        category: 'Other',
        unit: 'pcs',
        quantity: 1,
    };
    setMenu(prev => ({ ...prev, products: [...prev.products, newProduct]}));
  }

  const removeMenuProduct = (index: number) => {
    const newProducts = menu.products.filter((_, i) => i !== index);
    setMenu(prev => ({...prev, products: newProducts}));
  }

  const handleProductSelect = (index: number, productName: string) => {
    const product = products.find(p => p.name.toLowerCase() === productName.toLowerCase());
    if (product) {
        const newProducts = [...menu.products];
        newProducts[index] = {
            ...product,
            quantity: newProducts[index]?.quantity || 1,
        }
        setMenu(prev => ({...prev, products: newProducts}));
        setOpenProducts(prev => ({...prev, [index]: false}));
        setProductSearch(prev => ({...prev, [index]: product.name}));
    }
  }

  const handleAddNewProductToMenu = (index: number, productName: string) => {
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
    const addedProduct = onNewProduct(newProduct);
    handleProductSelect(index, addedProduct.name);
  }

  const handleProductAttributeChange = (index: number, field: 'quantity' | 'unit', value: string | number) => {
    const newProducts = [...menu.products];
    const productToUpdate = {...newProducts[index]};

    if (field === 'quantity') {
        productToUpdate.quantity = value === '' ? '' : Math.max(0, Number(value));
    } else {
        productToUpdate.unit = value as string;
    }
    newProducts[index] = productToUpdate;
    setMenu(prev => ({...prev, products: newProducts}));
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
                    <div>
                        <h4 className="font-medium text-sm mb-2">Dishes</h4>
                        <div className="space-y-2">
                        {menu.meals.map((meal, index) => (
                            <div key={`dish-${index}`} className='flex items-center gap-2'>
                                <Popover open={openDishes[index]} onOpenChange={(isOpen) => setOpenDishes(prev => ({...prev, [index]: isOpen}))}>
                                    <PopoverTrigger asChild>
                                        <Button
                                        variant="outline"
                                        role="combobox"
                                        className="w-[200px] justify-between"
                                        >
                                        {meal.name || "Select dish..."}
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[200px] p-0">
                                        <Command>
                                            <CommandInput 
                                                placeholder="Search or add dish..." 
                                                value={dishSearch[index]}
                                                onValueChange={(value) => setDishSearch(prev => ({...prev, [index]: value}))}
                                            />
                                            <CommandList>
                                                <CommandEmpty>
                                                    <Button
                                                        className='w-full'
                                                        variant='ghost'
                                                        onClick={handleAddNewDish}
                                                    >
                                                        Add a new recipe
                                                    </Button>
                                                </CommandEmpty>
                                                <CommandGroup>
                                                {dishes.map((dish) => (
                                                    <CommandItem
                                                        key={dish.id}
                                                        value={dish.name}
                                                        onSelect={(currentValue) => {
                                                            handleDishSelect(index, currentValue);
                                                        }}
                                                    >
                                                    <Check
                                                        className={cn(
                                                        "mr-2 h-4 w-4",
                                                        meal.name?.toLowerCase() === dish.name.toLowerCase() ? "opacity-100" : "opacity-0"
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
                                <Input 
                                    type="number" 
                                    min="1" 
                                    value={meal.servings} 
                                    onChange={e => handleMealServingsChange(index, Number(e.target.value))}
                                    className="h-10 w-24"
                                    placeholder="Servings"
                                />
                                <Button type="button" variant="ghost" size="icon" onClick={() => removeMenuDish(index)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                        <Button type="button" variant="outline" size="sm" onClick={addMenuDish}>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Dish
                        </Button>
                        </div>
                    </div>
                    <div>
                        <h4 className="font-medium text-sm mb-2">Products</h4>
                        <div className="space-y-2">
                        {menu.products.map((product, index) => (
                             <div key={`product-${index}`} className="flex items-center gap-2">
                                <Popover open={openProducts[index]} onOpenChange={(isOpen) => setOpenProducts(prev => ({...prev, [index]: isOpen}))}>
                                    <PopoverTrigger asChild>
                                        <Button
                                        variant="outline"
                                        role="combobox"
                                        className="w-[180px] justify-between"
                                        >
                                        {product.name || "Select product..."}
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[200px] p-0">
                                        <Command>
                                        <CommandInput 
                                            placeholder="Search or add product..." 
                                            value={productSearch[index] || ''}
                                            onValueChange={(value) => setProductSearch(prev => ({...prev, [index]: value}))}
                                            onKeyDown={(e) => {
                                                if(e.key === 'Enter') {
                                                    e.preventDefault();
                                                    handleAddNewProductToMenu(index, productSearch[index] || '')
                                                }
                                            }}
                                        />
                                        <CommandList>
                                            <CommandEmpty>
                                                <Button
                                                    className='w-full'
                                                    variant='ghost'
                                                    onClick={() => handleAddNewProductToMenu(index, productSearch[index] || '')}
                                                >
                                                    Add "{productSearch[index]}"
                                                </Button>
                                            </CommandEmpty>
                                            <CommandGroup>
                                            {products.map((p) => (
                                                <CommandItem
                                                    key={p.id}
                                                    value={p.name}
                                                    onSelect={(currentValue) => {
                                                        handleProductSelect(index, currentValue);
                                                    }}
                                                >
                                                <Check
                                                    className={cn(
                                                    "mr-2 h-4 w-4",
                                                    product.name?.toLowerCase() === p.name.toLowerCase() ? "opacity-100" : "opacity-0"
                                                    )}
                                                />
                                                {p.name}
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
                                    value={product.quantity}
                                    onChange={(e) => handleProductAttributeChange(index, 'quantity', e.target.value)}
                                    className="w-20"
                                />
                                <select
                                    value={product.unit}
                                    onChange={(e) => handleProductAttributeChange(index, 'unit', e.target.value)}
                                    className="w-24 border border-input rounded-md px-2 py-2 text-sm bg-background h-10"
                                >
                                    {measurementUnits.map(unit => <option key={unit} value={unit}>{unit}</option>)}
                                </select>
                                <Button type="button" variant="ghost" size="icon" onClick={() => removeMenuProduct(index)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                             </div>
                        ))}
                         <Button type="button" variant="outline" size="sm" onClick={addMenuProduct}>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Product
                        </Button>
                        </div>
                    </div>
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
