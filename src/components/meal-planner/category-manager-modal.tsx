
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle, Trash2 } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface CategoryListProps {
  categories: string[];
  onCategoriesChange: (categories: string[]) => void;
  categoryType: string;
}

function CategoryList({ categories, onCategoriesChange, categoryType }: CategoryListProps) {
  const [newCategory, setNewCategory] = useState('');

  const handleAddCategory = () => {
    if (newCategory.trim() && !categories.includes(newCategory.trim())) {
      onCategoriesChange([...categories, newCategory.trim()]);
      setNewCategory('');
    }
  };

  const handleRemoveCategory = (catToRemove: string) => {
    onCategoriesChange(categories.filter(cat => cat !== catToRemove));
  };

  const handleCategoryChange = (index: number, value: string) => {
    const newCategories = [...categories];
    newCategories[index] = value;
    onCategoriesChange(newCategories);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          placeholder={`New ${categoryType} category`}
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
        />
        <Button onClick={handleAddCategory}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add
        </Button>
      </div>
      <ScrollArea className="h-64 border rounded-md p-4">
        <div className="space-y-2">
          {categories.map((cat, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                value={cat}
                onChange={(e) => handleCategoryChange(index, e.target.value)}
              />
              <Button variant="ghost" size="icon" onClick={() => handleRemoveCategory(cat)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}


interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  dishCategories: string[];
  productCategories: string[];
  onSaveDishCategories: (categories: string[]) => void;
  onSaveProductCategories: (categories: string[]) => void;
}

export default function CategoryManagerModal({
  isOpen,
  onClose,
  dishCategories,
  productCategories,
  onSaveDishCategories,
  onSaveProductCategories,
}: CategoryManagerModalProps) {
  const [localDishCategories, setLocalDishCategories] = useState(dishCategories);
  const [localProductCategories, setLocalProductCategories] = useState(productCategories);

  useEffect(() => {
    if (isOpen) {
      setLocalDishCategories(dishCategories);
      setLocalProductCategories(productCategories);
    }
  }, [isOpen, dishCategories, productCategories]);

  const handleSave = () => {
    onSaveDishCategories(localDishCategories);
    onSaveProductCategories(localProductCategories);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Manage Categories</DialogTitle>
        </DialogHeader>
        <Tabs defaultValue="dishes" className="w-full mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="dishes">Dish Categories</TabsTrigger>
            <TabsTrigger value="products">Product Categories</TabsTrigger>
          </TabsList>
          <TabsContent value="dishes">
            <CategoryList
              categories={localDishCategories}
              onCategoriesChange={setLocalDishCategories}
              categoryType="dish"
            />
          </TabsContent>
          <TabsContent value="products">
            <CategoryList
              categories={localProductCategories}
              onCategoriesChange={setLocalProductCategories}
              categoryType="product"
            />
          </TabsContent>
        </Tabs>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

    