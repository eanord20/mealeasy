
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
import type { Meal, MealSlot, MealType, WeeklyPlan, Product } from '@/lib/types';
import { measurementUnits } from '@/lib/types';
import { useMemo, useState, useEffect } from 'react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ChevronsUpDown, Check, PlusCircle, Trash2 } from 'lucide-react';
import { cn, generateId } from '@/lib/utils';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '../ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '../ui/input';


interface NewProductFormProps {
    onSave: (product: Omit<Product, 'id'>) => void;
    onCancel: () => void;
    productCategories: string[];
}

function NewProductForm({ onSave, onCancel, productCategories }: NewProductFormProps) {
    const [name, setName] = useState('');
    const [category, setCategory] = useState(productCategories[0] || 'Other');
    const [unit, setUnit] = useState('pcs');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            onSave({ name: name.trim(), category, unit });
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 p-4 border rounded-md bg-muted/50 mt-2">
             <h4 className="font-medium">Create New Product</h4>
            <div className='grid grid-cols-2 gap-4'>
                <div>
                    <Label htmlFor="new-product-name">Name</Label>
                    <Input id="new-product-name" value={name} onChange={e => setName(e.target.value)} required />
                </div>
                 <div>
                    <Label htmlFor="new-product-unit">Unit</Label>
                    <Select value={unit} onValueChange={setUnit}>
                        <SelectTrigger><SelectValue/></SelectTrigger>
                        <SelectContent>
                            {(measurementUnits as unknown as string[]).map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div>
                <Label htmlFor="new-product-category">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent>
                        {productCategories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
            <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Save Product</Button>
            </div>
        </form>
    )
}

interface MealModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (mealSlot: MealSlot) => void;
  day: keyof WeeklyPlan | null;
  mealType: MealType | null;
  mealSlot: MealSlot | null;
  dishes: Meal[];
  dishCategories: string[];
  products: Product[];
  productCategories: string[];
  onNewRecipe: () => void;
  onNewProduct: (product: Product) => Product;
}

export default function MealModal({
  isOpen,
  onClose,
  onSave,
  day,
  mealType,
  mealSlot,
  dishes,
  dishCategories,
  products,
  productCategories,
  onNewRecipe,
  onNewProduct,
}: MealModalProps) {
  const [currentMeals, setCurrentMeals] = useState<Meal[]>([]);
  const [currentProducts, setCurrentProducts] = useState<(Product & {quantity: number | string})[]>([]);

  // State for adding new dishes
  const [dishPopoverOpen, setDishPopoverOpen] = useState(false);
  const [selectedDishCategory, setSelectedDishCategory] = useState<string>('all');

  // State for adding new products
  const [productPopoverOpen, setProductPopoverOpen] = useState(false);
  const [selectedProductCategory, setSelectedProductCategory] = useState<string>('all');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<number | string>(1);
  const [unit, setUnit] = useState('pcs');
  const [showNewProductForm, setShowNewProductForm] = useState(false);
  

  useEffect(() => {
    if(isOpen && mealSlot) {
      setCurrentMeals(mealSlot.meals);
      setCurrentProducts(mealSlot.products);
      setShowNewProductForm(false);
      setSelectedProductId(null);
    }
  }, [isOpen, mealSlot]);

  const selectedProduct = useMemo(() => {
    return products.find(p => p.id === selectedProductId);
  }, [products, selectedProductId]);

  useEffect(() => {
    if (selectedProduct) {
        setUnit(selectedProduct.unit);
    }
}, [selectedProduct]);

  const filteredDishes = useMemo(() => {
    if (selectedDishCategory === 'all') {
      return dishes;
    }
    return dishes.filter(dish => (dish.category || 'Uncategorized') === selectedDishCategory);
  }, [dishes, selectedDishCategory]);

  const filteredProducts = useMemo(() => {
    if (selectedProductCategory === 'all') {
      return products;
    }
    return products.filter(product => product.category === selectedProductCategory);
  }, [products, selectedProductCategory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
        meals: currentMeals,
        products: currentProducts,
    });
  };

  const handleAddDish = (dishId: string) => {
    const dishToAdd = dishes.find(d => d.id === dishId);
    if (dishToAdd) {
        setCurrentMeals(prev => [...prev, dishToAdd]);
    }
    setDishPopoverOpen(false);
  }

  const handleRemoveDish = (mealId: string) => {
    setCurrentMeals(prev => {
        const index = prev.findIndex(m => m.id === mealId);
        if (index > -1) {
          const newMeals = [...prev];
          newMeals.splice(index, 1);
          return newMeals;
        }
        return prev;
      });
  }

  const handleAddProduct = () => {
    if (selectedProduct && quantity) {
        setCurrentProducts(prev => [...prev, { ...selectedProduct, quantity: Number(quantity), unit }]);
        setSelectedProductId(null);
        setQuantity(1);
        setUnit('pcs');
    }
  }

  const handleRemoveProduct = (index: number) => {
    setCurrentProducts(prev => {
        const newProducts = [...prev];
        newProducts.splice(index, 1);
        return newProducts;
    });
  }

  const handleSaveNewProduct = (newProductData: Omit<Product, 'id'>) => {
    const newProduct = onNewProduct({ ...newProductData, id: generateId() });
    setSelectedProductId(newProduct.id);
    setUnit(newProduct.unit);
    setShowNewProductForm(false);
  }

  const mealTypeTitle = mealType
    ? mealType.charAt(0).toUpperCase() + mealType.slice(1)
    : '';

  const uniqueDishCategories = useMemo(() => Array.from(new Set(dishCategories)).sort(), [dishCategories]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Slot</DialogTitle>
            <DialogDescription>
              Manage meals and products for{' '}
              <span className="font-semibold text-primary-foreground">
                {day}'s {mealTypeTitle}
              </span>
              .
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="meals" className="w-full mt-4">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="meals">Meals</TabsTrigger>
                <TabsTrigger value="products">Products</TabsTrigger>
            </TabsList>
            <TabsContent value="meals">
                <div className="space-y-4 py-4">
                    <div>
                        <Label>Current Meals</Label>
                        <ScrollArea className="h-32 border rounded-md p-2 bg-muted/50">
                            {currentMeals.length > 0 ? (
                                currentMeals.map((meal, index) => (
                                    <div key={`${meal.id}-${index}`} className="flex items-center justify-between p-1 rounded-md hover:bg-accent/50 group">
                                        <span>{meal.name}</span>
                                        <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => handleRemoveDish(meal.id)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground text-center py-4">No meals added yet.</p>
                            )}
                        </ScrollArea>
                    </div>

                    <div className="space-y-2 p-4 border rounded-md">
                        <h4 className="font-medium">Add New Dish</h4>
                        <div className="flex items-center gap-4">
                            <Label htmlFor="category" className="w-20 text-right">Category</Label>
                            <Select value={selectedDishCategory} onValueChange={setSelectedDishCategory}>
                                <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Categories</SelectItem>
                                    {uniqueDishCategories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-center gap-4">
                            <Label htmlFor="name" className="w-20 text-right">Dish</Label>
                            <Popover open={dishPopoverOpen} onOpenChange={setDishPopoverOpen}>
                                <PopoverTrigger asChild>
                                    <Button variant="outline" role="combobox" aria-expanded={dishPopoverOpen} className="w-full justify-between" disabled={filteredDishes.length === 0}>
                                        Select dish... <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[300px] p-0">
                                    <Command>
                                        <CommandInput placeholder="Search dish..." />
                                        <CommandList><CommandEmpty>No dish found.</CommandEmpty>
                                            <CommandGroup>
                                                {filteredDishes.map((dish) => (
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
                        <div className="flex justify-end">
                            <Button type="button" variant="link" onClick={onNewRecipe}>
                                <PlusCircle className="mr-2 h-4 w-4" /> New Recipe
                            </Button>
                        </div>
                    </div>
                </div>
            </TabsContent>
            <TabsContent value="products">
            <div className="space-y-4 py-4">
                    <div>
                        <Label>Current Products</Label>
                        <ScrollArea className="h-32 border rounded-md p-2 bg-muted/50">
                            {currentProducts.length > 0 ? (
                                currentProducts.map((prod, index) => (
                                    <div key={`${prod.id}-${index}`} className="flex items-center justify-between p-1 rounded-md hover:bg-accent/50 group">
                                        <span>{prod.name} ({prod.quantity} {prod.unit})</span>
                                        <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => handleRemoveProduct(index)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground text-center py-4">No products added yet.</p>
                            )}
                        </ScrollArea>
                    </div>

                    {!showNewProductForm && (
                        <div className="space-y-2 p-4 border rounded-md">
                            <h4 className="font-medium">Add New Product</h4>
                            <div className="flex items-center gap-4">
                                <Label htmlFor="product-category" className="w-20 text-right">Category</Label>
                                <Select value={selectedProductCategory} onValueChange={setSelectedProductCategory}>
                                    <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Categories</SelectItem>
                                        {productCategories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-center gap-4">
                                <Label htmlFor="product" className="w-20 text-right">Product</Label>
                                <Popover open={productPopoverOpen} onOpenChange={setProductPopoverOpen}>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" role="combobox" aria-expanded={productPopoverOpen} className="w-full justify-between" disabled={filteredProducts.length === 0}>
                                            {selectedProduct ? selectedProduct.name : "Select product..."}
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[300px] p-0">
                                        <Command>
                                            <CommandInput placeholder="Search product..." />
                                            <CommandList><CommandEmpty>No product found.</CommandEmpty>
                                                <CommandGroup>
                                                    {filteredProducts.map((product) => (
                                                        <CommandItem key={product.id} value={product.name} onSelect={() => { setSelectedProductId(product.id); setProductPopoverOpen(false); }}>
                                                            <Check className={cn("mr-2 h-4 w-4", selectedProductId === product.id ? "opacity-100" : "opacity-0")} />
                                                            {product.name}
                                                        </CommandItem>
                                                    ))}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            </div>
                            <div className="flex items-center gap-4">
                                <Label htmlFor="quantity" className='w-20 text-right'>Quantity</Label>
                                <Input id="quantity" type="number" min="0" value={quantity} onChange={e => setQuantity(Math.max(0, Number(e.target.value)))} className='flex-1' />
                                <Input id="unit" value={unit} onChange={e => setUnit(e.target.value)} className='w-24' />
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="link" onClick={() => setShowNewProductForm(true)}>
                                    <PlusCircle className="mr-2 h-4 w-4" /> New Product
                                </Button>
                                <Button type="button" onClick={handleAddProduct} disabled={!selectedProduct || !quantity}>
                                    <PlusCircle className="mr-2 h-4 w-4" /> Add to List
                                </Button>
                            </div>
                        </div>
                    )}
                     {showNewProductForm && (
                        <NewProductForm 
                            onSave={handleSaveNewProduct} 
                            onCancel={() => setShowNewProductForm(false)}
                            productCategories={productCategories}
                        />
                    )}
                </div>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">Save changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
