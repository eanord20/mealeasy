'use client';

import { suggestMealsFromPrompt } from '@/ai/flows/suggest-meals-from-prompt';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Bot, Loader2, PlusSquare } from 'lucide-react';
import { useState } from 'react';

interface AiMealSuggestProps {
  isOpen: boolean;
  onClose: () => void;
  onAddToPlan: (dishName: string) => void;
}

export default function AiMealSuggest({
  isOpen,
  onClose,
  onAddToPlan,
}: AiMealSuggestProps) {
  const [prompt, setPrompt] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setSuggestions([]);

    try {
      const result = await suggestMealsFromPrompt({ prompt });
      if (result.suggestions) {
        setSuggestions(result.suggestions);
      }
    } catch (error) {
      console.error('AI suggestion error:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to get AI suggestions. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSuggestion = (suggestion: string) => {
    onAddToPlan(suggestion);
    toast({
      title: 'Added to plan',
      description: `Added "${suggestion}" to the next available slot.`,
    })
  }

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>AI Meal Suggestions</SheetTitle>
          <SheetDescription>
            Describe what you're in the mood for, and let AI give you some
            ideas.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-grow flex flex-col gap-4 py-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Textarea
              placeholder="e.g., 'a light and healthy lunch for a hot day'"
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              rows={3}
            />
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Bot className="mr-2 h-4 w-4" />
              )}
              Get Suggestions
            </Button>
          </form>

          <div className="flex-grow overflow-y-auto">
            {isLoading && (
              <div className="flex justify-center items-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}
            {suggestions.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-semibold">Here are some ideas:</h4>
                <ul className="space-y-2 rounded-md border bg-card/50 p-4">
                  {suggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-center justify-between">
                      <span>{suggestion}</span>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleAddSuggestion(suggestion)}>
                        <PlusSquare className="h-4 w-4" />
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
