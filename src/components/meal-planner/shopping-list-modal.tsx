'use client';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Ingredient } from '@/lib/types';
import { Download, Copy } from 'lucide-react';
import { useState, useMemo } from 'react';

interface ShoppingListModalProps {
  isOpen: boolean;
  onClose: () => void;
  ingredients: Ingredient[];
}

export default function ShoppingListModal({
  isOpen,
  onClose,
  ingredients,
}: ShoppingListModalProps) {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const { toast } = useToast();

  const sortedIngredients = useMemo(() => {
    return [...ingredients].sort((a, b) => a.name.localeCompare(b.name));
  }, [ingredients]);

  const handleCheckedChange = (id: string) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };
  
  const generateTextContent = () => {
    return sortedIngredients.map(ing => `- ${ing.name} (${ing.quantity} ${ing.unit})`).join('\n');
  };

  const downloadShoppingList = () => {
    const content = generateTextContent();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'shopping-list.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: 'Success', description: 'Shopping list downloaded.' });
  };

  const copyToClipboard = () => {
    const content = generateTextContent();
    navigator.clipboard.writeText(content);
    toast({ title: 'Copied!', description: 'Shopping list copied to clipboard.' });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Shopping List</DialogTitle>
          <DialogDescription>
            Here are all the ingredients for the current week's meal plan.
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-y-auto my-4 pr-2">
          {sortedIngredients.length > 0 ? (
            <ul className="space-y-3">
              {sortedIngredients.map(ing => (
                <li key={ing.id} className="flex items-center space-x-3">
                  <Checkbox
                    id={ing.id}
                    checked={checkedItems[ing.id] || false}
                    onCheckedChange={() => handleCheckedChange(ing.id)}
                  />
                  <label
                    htmlFor={ing.id}
                    className={`flex-grow text-sm ${checkedItems[ing.id] ? 'line-through text-muted-foreground' : ''}`}
                  >
                    {ing.name}{' '}
                    <span className="text-muted-foreground">
                      ({ing.quantity} {ing.unit})
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-sm text-muted-foreground py-8">
              No ingredients in your meal plan for this week.
            </p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={copyToClipboard}>
            <Copy className="mr-2 h-4 w-4" />
            Copy
          </Button>
          <Button onClick={downloadShoppingList}>
            <Download className="mr-2 h-4 w-4" />
            Download .txt
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
