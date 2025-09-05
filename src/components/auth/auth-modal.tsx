
'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
// import { signInWithPopup } from 'firebase/auth';
// import { auth, googleProvider, facebookProvider, appleProvider } from '@/lib/firebase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const providerNameToProvider: Record<string, any> = {
  // To enable providers, uncomment them below and in the firebase.ts file
  // Google: googleProvider,
  // Facebook: facebookProvider,
  // Apple: appleProvider,
};

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { toast } = useToast();

  const handleSignIn = async (providerName: string) => {
    const provider = providerNameToProvider[providerName];
    if (!provider) return;

    try {
      // await signInWithPopup(auth, provider);
      onClose();
      toast({
        title: 'Success',
        description: `Logged in with ${providerName}.`,
      });
    } catch (error: any) {
      console.error(`Sign in with ${providerName} error:`, error);
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: error.message,
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create an account or sign in</DialogTitle>
          <DialogDescription>
            Use a provider below to continue to MealEase.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {Object.keys(providerNameToProvider).map((providerName) => (
            <Button
              key={providerName}
              variant="outline"
              onClick={() => handleSignIn(providerName)}
            >
              {`Continue with ${providerName}`}
            </Button>
          ))}
          {!Object.keys(providerNameToProvider).length && (
            <p className="text-sm text-muted-foreground text-center">
              Authentication providers are not configured. Please uncomment them in the code.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
