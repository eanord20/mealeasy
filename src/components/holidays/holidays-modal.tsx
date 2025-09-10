
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Holiday, Meal, Product } from '@/lib/types';
import { PlusCircle, Edit, Copy, Trash2 } from 'lucide-react';
import HolidayFormModal from './holiday-form-modal';
import { format } from 'date-fns';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';

interface HolidaysModalProps {
  isOpen: boolean;
  onClose: () => void;
  holidays: Holiday[];
  onSave: (holiday: Holiday) => void;
  onDelete: (holidayId: string) => void;
  onCopy: (holiday: Holiday) => void;
  dishes: Meal[];
  dishCategories: string[];
  products: Product[];
  productCategories: string[];
  onNewRecipe: () => void;
  onNewProduct: (product: Product) => Product;
}

export default function HolidaysModal({
  isOpen,
  onClose,
  holidays,
  onSave,
  onDelete,
  onCopy,
  dishes,
  dishCategories,
  products,
  productCategories,
  onNewRecipe,
  onNewProduct
}: HolidaysModalProps) {
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);

  const handleOpenForm = (holiday: Holiday | null) => {
    setEditingHoliday(holiday);
    setFormModalOpen(true);
  };
  
  const handleCloseForm = () => {
    setEditingHoliday(null);
    setFormModalOpen(false);
  }

  const handleSaveHoliday = (holiday: Holiday) => {
    onSave(holiday);
    handleCloseForm();
  };

  const sortedHolidays = [...holidays].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Holiday Menus</DialogTitle>
          </DialogHeader>
          <div className="flex-grow overflow-hidden">
            <ScrollArea className="h-full pr-6">
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <Button variant="outline" className="h-full min-h-[200px] flex flex-col items-center justify-center" onClick={() => handleOpenForm(null)}>
                        <PlusCircle className="h-12 w-12 text-muted-foreground" />
                        <span className="mt-2 text-lg">Add Holiday</span>
                    </Button>
                    {sortedHolidays.map(holiday => (
                        <Card key={holiday.id}>
                            <CardHeader>
                                <CardTitle>{holiday.name}</CardTitle>
                                <CardDescription>{format(new Date(holiday.date), 'PPP')}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm line-clamp-3">{holiday.description || 'No description.'}</p>
                            </CardContent>
                            <CardFooter className="flex justify-end gap-2">
                                <Button variant="ghost" size="icon" onClick={() => onCopy(holiday)}>
                                    <Copy className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => handleOpenForm(holiday)}>
                                    <Edit className="h-4 w-4" />
                                </Button>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action cannot be undone. This will permanently delete the "{holiday.name}" holiday.
                                        </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => onDelete(holiday.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </ScrollArea>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={onClose}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {formModalOpen && (
         <HolidayFormModal
            isOpen={formModalOpen}
            onClose={handleCloseForm}
            onSave={handleSaveHoliday}
            holiday={editingHoliday}
            dishes={dishes}
            dishCategories={dishCategories}
            products={products}
            productCategories={productCategories}
            onNewRecipe={onNewRecipe}
            onNewProduct={onNewProduct}
        />
      )}
    </>
  );
}
