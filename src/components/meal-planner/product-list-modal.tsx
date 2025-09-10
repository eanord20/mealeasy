
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Product, measurementUnits } from '@/lib/types';
import { PlusCircle, Trash2, Edit, FolderKanban } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { generateId } from '@/lib/utils';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@/components/ui/table"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../ui/select';

interface ProductFormProps {
    product?: Product | null;
    onSave: (product: Product) => void;
    onCancel: () => void;
    productCategories: string[];
}

function ProductForm({ product, onSave, onCancel, productCategories }: ProductFormProps) {
    const [name, setName] = useState(product?.name || '');
    const [category, setCategory] = useState(product?.category || 'Other');
    const [unit, setUnit] = useState(product?.unit || 'pcs');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name) return;
        onSave({
            id: product?.id || generateId(),
            name,
            category: category as Product['category'],
            unit,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 p-4 border rounded-md bg-muted/50">
            <h3 className="font-semibold">{product ? 'Edit Product' : 'Add New Product'}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="product-name">Name</Label>
                    <Input id="product-name" value={name} onChange={e => setName(e.target.value)} required />
                </div>
                 <div>
                    <Label htmlFor="product-unit">Unit</Label>
                    <Select value={unit} onValueChange={setUnit}>
                        <SelectTrigger><SelectValue/></SelectTrigger>
                        <SelectContent>
                            {measurementUnits.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div>
                <Label htmlFor="product-category">Category</Label>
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


interface ProductListModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onSave: (product: Product) => void;
  onDelete: (productId: string) => void;
  productCategories: string[];
  onOpenCategoryManager: () => void;
}

export default function ProductListModal({ isOpen, onClose, products, onSave, onDelete, productCategories, onOpenCategoryManager }: ProductListModalProps) {
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    const handleSave = (product: Product) => {
        onSave(product);
        setShowForm(false);
        setEditingProduct(null);
    }
  
    const userDefinedProducts = products.filter(p => p.category !== 'from-recipe');

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader className='flex-row justify-between items-center'>
          <DialogTitle>Product List</DialogTitle>
          <Button onClick={() => {onClose(); onOpenCategoryManager();}} variant="outline" size="sm">
            <FolderKanban />
            Manage Categories
          </Button>
        </DialogHeader>
        <div className="mt-4">
            {!showForm && (
                 <Button onClick={() => setShowForm(true)}><PlusCircle className="mr-2" /> Add New Product</Button>
            )}
            {showForm && <ProductForm onSave={handleSave} onCancel={() => {setShowForm(false); setEditingProduct(null)}} product={editingProduct} productCategories={productCategories}/>}
            
            <ScrollArea className="h-[60vh] mt-4">
                <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Default Unit</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                    {userDefinedProducts.map(product => (
                        <TableRow key={product.id}>
                            <TableCell className="font-medium">{product.name}</TableCell>
                            <TableCell>{product.category}</TableCell>
                            <TableCell>{product.unit}</TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="icon" onClick={() => { setEditingProduct(product); setShowForm(true); }}>
                                    <Edit className="h-4 w-4"/>
                                </Button>

                                <Button variant="ghost" size="icon" onClick={() => onDelete(product.id)}>
                                    <Trash2 className="h-4 w-4"/>
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                     {userDefinedProducts.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={4} className="text-center text-muted-foreground">You haven't added any custom products yet.</TableCell>
                        </TableRow>
                    )}
                    </TableBody>
                </Table>
            </ScrollArea>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              Close
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
