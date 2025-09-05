
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';
import UserNav from './user-nav';

interface HeaderProps {
  onOpenAiSuggest: () => void;
}

export function Header({ onOpenAiSuggest }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
      <div className="container flex h-16 items-center justify-between">
        <h1 className="text-2xl font-bold text-primary-foreground font-headline tracking-tight">
          MealEase
        </h1>
        <div className="flex items-center gap-2">
            <Button onClick={onOpenAiSuggest}>
                <Sparkles />
                AI Suggestions
            </Button>
            <UserNav />
        </div>
      </div>
    </header>
  );
}
