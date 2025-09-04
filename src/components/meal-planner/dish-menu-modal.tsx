'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import DishMenu from './dish-menu';
import { Meal } from '@/lib/types';

interface DishMenuModalProps {
    isOpen: boolean;
    onClose: () => void;
    dishes: Meal[];
    onNewRecipe: () => void;
    onEditRecipe: (meal: Meal) => void;
}

export default function DishMenuModal({ isOpen, onClose, dishes, onNewRecipe, onEditRecipe }: DishMenuModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Dish Menu</DialogTitle>
        </DialogHeader>
        <div className="mt-4">
            <DishMenu dishes={dishes} onNewRecipe={onNewRecipe} onEditRecipe={onEditRecipe} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
