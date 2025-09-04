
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
import type { Product, MealType, WeeklyPlan, measurementUnits } from '@/lib/types';
import { useMemo, useState, useEffect } from 'react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ChevronsUpDown, Check, PlusCircle } from 'lucide-react';
import { cn, generateId } from '@/lib/utils';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { productCategories as defaultProductCategories } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface NewProductFormProps {
    onSave: (product: Product) => void;
    onCancel: () => void;
    productCategories: string[];
}

function NewProductForm({ onSave, onCancel, productCategories }: NewProductFormProps) {
    const [name, setName] = useState('');
    const [category, setCategory] = useState(productCategories[0] || 'Other');
    const [unit, setUnit] = useState('pcs');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        const newProduct = {
            id: generateId(),
            name: name.trim(),
            category: category as Product['category'],
            unit,
        };
        onSave(newProduct);
    };

    return (
        <div className="p-4 border rounded-md bg-muted/50 my-4 space-y-4">
            <h4 className="font-semibold">Add New Product</h4>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="new-product-name" className="text-right">Name</Label>
                <Input id="new-product-name" value={name} onChange={e => setName(e.target.value)} className="col-span-3" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="new-product-category" className="text-right">Category</Label>
                <div className="col-span-3">
                    <Select value={category} onValueChange={setCategory}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {productCategories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="new-product-unit" className="text-right">Unit</Label>
                <Input id="new-product-unit" value={unit} onChange={e => setUnit(e.target.value)} className="col-span-3" />
            </div>
            <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button type="button" onClick={handleSubmit}>Add Product</Button>
            </div>
        </div>
    );
}


interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Product, quantity: number, unit: string) => void;
  day: keyof WeeklyPlan | null;
  mealType: MealType | null;
  products: Product[];
  onNewProduct: (product: Product) => Product;
  productCategories: string[];
}

export default function ProductModal({
  isOpen,
  onClose,
  onSave,
  day,
  mealType,
  products,
  onNewProduct,
  productCategories
}: ProductModalProps) {
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<number | string>(1);
  const [unit, setUnit] = useState<string>('pcs');
  const [open, setOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showNewProductForm, setShowNewProductForm] = useState(false);


  const selectedProduct = useMemo(() => {
    return products.find(p => p.id === selectedProductId);
  }, [products, selectedProductId]);

  useEffect(() => {
    if(isOpen) {
      setSelectedProductId(null);
      setQuantity(1);
      setUnit('pcs');
      setSelectedCategory('all');
      setShowNewProductForm(false);
    }
  }, [isOpen]);

  useEffect(() => {
      if (selectedProduct) {
          setUnit(selectedProduct.unit);
      }
  }, [selectedProduct])

  const allProductCategories = useMemo(() => {
    const allCats = new Set(products.map(p => p.category));
    return Array.from(allCats).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'all') {
      return products;
    }
    return products.filter(product => product.category === selectedCategory);
  }, [products, selectedCategory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProduct && quantity) {
      onSave(selectedProduct, Number(quantity), unit);
    }
  };

  const handleAddNewProduct = (newProduct: Product) => {
      const savedProduct = onNewProduct(newProduct);
      setSelectedProductId(savedProduct.id);
      setShowNewProductForm(false);
  }

  const mealTypeTitle = mealType
    ? mealType.charAt(0).toUpperCase() + mealType.slice(1)
    : '';

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add Product</DialogTitle>
            <DialogDescription>
              Add a product for{' '}
              <span className="font-semibold text-primary-foreground">
                {day}'s {mealTypeTitle}
              </span>
              .
            </DialogDescription>
          </DialogHeader>

            {showNewProductForm ? (
                <NewProductForm 
                    onSave={handleAddNewProduct}
                    onCancel={() => setShowNewProductForm(false)}
                    productCategories={productCategories}
                />
            ) : (
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="category" className="text-right">
                            Category
                        </Label>
                        <div className="col-span-3">
                            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Categories</SelectItem>
                                    {allProductCategories.map(cat => (
                                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="product" className="text-right">
                        Product
                    </Label>
                    <div className="col-span-3">
                    <Popover open={open} onOpenChange={setOpen}>
                        <PopoverTrigger asChild>
                            <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={open}
                            className="w-full justify-between"
                            disabled={filteredProducts.length === 0}
                            >
                            {selectedProduct
                                ? selectedProduct.name
                                : "Select product..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0">
                            <Command>
                            <CommandInput placeholder="Search product..." />
                            <CommandList>
                                <CommandEmpty>No product found.</CommandEmpty>
                                <CommandGroup>
                                    {filteredProducts.map((product) => (
                                        <CommandItem
                                            key={product.id}
                                            value={product.name}
                                            onSelect={() => {
                                                setSelectedProductId(product.id);
                                                setOpen(false);
                                            }}
                                        >
                                            <Check
                                                className={cn(
                                                    "mr-2 h-4 w-4",
                                                    selectedProductId === product.id ? "opacity-100" : "opacity-0"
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
                    </div>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="quantity" className='text-right'>Quantity</Label>
                        <div className='col-span-3 grid grid-cols-2 gap-2'>
                            <Input id="quantity" type="number" min="0" value={quantity} onChange={e => setQuantity(Math.max(0, Number(e.target.value)))} />
                            <Input id="unit" value={unit} onChange={e => setUnit(e.target.value)} />
                        </div>
                    </div>
                     <div className="flex justify-end">
                        <Button type="button" variant="link" onClick={() => setShowNewProductForm(true)}>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            New Product
                        </Button>
                    </div>
                </div>
            )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={!selectedProduct || !quantity || showNewProductForm}>Save changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
