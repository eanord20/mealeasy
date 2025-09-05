
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

// Mock user data, replace with actual user from auth state
const mockUser = {
    email: 'user@example.com',
    displayName: 'User Name',
};

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AccountModal({ isOpen, onClose }: AccountModalProps) {
  const [username, setUsername] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      // In a real app, you would get this from your auth state
      setUsername(mockUser.displayName);
    }
  }, [isOpen]);

  const handleSave = () => {
    // Logic to save username change
    toast({ title: 'Success', description: 'Username updated.' });
    onClose();
  };

  const handleLogout = () => {
    // Logic for logging out
    toast({ title: 'Logged Out', description: 'You have been successfully logged out.' });
    onClose();
  };

  const handleDeleteAccount = () => {
    // Logic for deleting account - should have a confirmation step
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
        toast({ variant: 'destructive', title: 'Account Deleted', description: 'Your account has been permanently deleted.' });
        onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Account</DialogTitle>
          <DialogDescription>
            Manage your account settings.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="email" className="text-right">
              Email
            </Label>
            <Input id="email" value={mockUser.email} disabled className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="username" className="text-right">
              Username
            </Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter className='flex-col items-stretch gap-2'>
            <div className='flex justify-between'>
                <Button variant="outline" onClick={handleLogout}>
                    Log Out
                </Button>
                <Button onClick={handleSave}>Save Changes</Button>
            </div>
            <Button variant="link" className="text-destructive text-xs justify-start p-0 h-auto" onClick={handleDeleteAccount}>
                Delete Account
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
