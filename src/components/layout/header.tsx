import { Button } from '@/components/ui/button';
import { Sparkles, ShoppingCart } from 'lucide-react';

interface HeaderProps {
  onOpenAiSuggest: () => void;
  onOpenShoppingList: () => void;
}

export function Header({ onOpenAiSuggest, onOpenShoppingList }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
      <div className="container flex h-16 items-center justify-between">
        <h1 className="text-2xl font-bold text-primary-foreground font-headline tracking-tight">
          MealEase
        </h1>
        <div className="flex items-center gap-2">
            <Button onClick={onOpenAiSuggest} variant="outline" size="sm">
                <Sparkles className="mr-2 h-4 w-4" />
                AI Suggestions
            </Button>
            <Button onClick={onOpenShoppingList} variant="outline" size="sm">
                <ShoppingCart className="mr-2 h-4 w-4" />
                Shopping List
            </Button>
        </div>
      </div>
    </header>
  );
}
