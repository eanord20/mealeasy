
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import DishMenu from './dish-menu';
import { Meal } from '@/lib/types';
import { Button } from '../ui/button';
import { FolderKanban } from 'lucide-react';

interface DishMenuModalProps {
    isOpen: boolean;
    onClose: () => void;
    dishes: Meal[];
    onNewRecipe: () => void;
    onEditRecipe: (meal: Meal) => void;
    dishCategories: string[];
    onOpenCategoryManager: () => void;
}

export default function DishMenuModal({ isOpen, onClose, dishes, onNewRecipe, onEditRecipe, dishCategories, onOpenCategoryManager }: DishMenuModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader className='flex-row justify-between items-center'>
          <DialogTitle>Dish Menu</DialogTitle>
          <Button onClick={() => {onClose(); onOpenCategoryManager();}} variant="outline" size="sm">
            <FolderKanban />
            Manage Categories
          </Button>
        </DialogHeader>
        <div className="mt-4">
            <DishMenu dishes={dishes} onNewRecipe={onNewRecipe} onEditRecipe={onEditRecipe} dishCategories={dishCategories}/>
        </div>
      </DialogContent>
    </Dialog>
  );
}
