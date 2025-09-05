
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
import { useToast } from '@/hooks/use-toast';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AboutModal({ isOpen, onClose }: AboutModalProps) {
  const { toast } = useToast();

  const handleThank = () => {
    toast({
        title: 'You are welcome! 🎉',
        description: "We're glad you enjoy using MealEase."
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>About MealEase</DialogTitle>
          <DialogDescription>
            Your friendly weekly meal planner.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4 text-sm text-muted-foreground">
          <p>
            Welcome to MealEase! This application is designed to help you effortlessly plan your meals for the week, manage your recipes, and generate shopping lists.
          </p>
          <p>
            Version: 1.0.0
          </p>
        </div>
        <DialogFooter className='gap-2 sm:justify-between'>
          <Button variant="outline" onClick={() => alert('Rating functionality coming soon!')}>Rate the application</Button>
          <Button onClick={handleThank}>Thank</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
