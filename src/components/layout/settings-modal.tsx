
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
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from 'next-themes';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
    const [language, setLanguage] = useState('en');
    const { theme, setTheme } = useTheme();
    const [colorScheme, setColorScheme] = useState('theme-default');
    const [notifications, setNotifications] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        if (isOpen) {
            const currentTheme = Array.from(document.body.classList).find(c => c.startsWith('theme-'));
            setColorScheme(currentTheme || 'theme-default');
        }
    }, [isOpen]);

    const handleSave = () => {
        // Apply theme
        document.body.classList.forEach(c => {
            if (c.startsWith('theme-')) {
                document.body.classList.remove(c);
            }
        });
        document.body.classList.add(colorScheme);
        localStorage.setItem('color-scheme', colorScheme);

        toast({ title: 'Settings Saved', description: 'Your preferences have been updated.' });
        onClose();
    }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>
            Customize your application experience.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid grid-cols-3 items-center gap-4">
            <Label htmlFor="language">
              Language
            </Label>
            <div className='col-span-2'>
                <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="es" disabled>Español (coming soon)</SelectItem>
                        <SelectItem value="fr" disabled>Français (coming soon)</SelectItem>
                    </SelectContent>
                </Select>
            </div>
          </div>
          <div className="grid grid-cols-3 items-center gap-4">
            <Label htmlFor="theme-mode">
              Theme
            </Label>
            <div className='col-span-2'>
                <Select value={theme} onValueChange={setTheme}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select theme" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="dark">Dark</SelectItem>
                        <SelectItem value="system">System</SelectItem>
                    </SelectContent>
                </Select>
            </div>
          </div>
          <div className="grid grid-cols-3 items-center gap-4">
            <Label htmlFor="color-scheme">
              Color Scheme
            </Label>
            <div className='col-span-2'>
                <Select value={colorScheme} onValueChange={setColorScheme}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select color scheme" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="theme-default">Default</SelectItem>
                        <SelectItem value="theme-ocean">Ocean</SelectItem>
                        <SelectItem value="theme-forest">Forest</SelectItem>
                        <SelectItem value="theme-sunset">Sunset</SelectItem>
                        <SelectItem value="theme-mint">Mint</SelectItem>
                        <SelectItem value="theme-rose">Rose</SelectItem>
                    </SelectContent>
                </Select>
            </div>
          </div>
          <div className="grid grid-cols-3 items-center gap-4">
            <Label htmlFor="notifications" className="">
              Show notifications
            </Label>
            <div className='col-span-2 flex justify-start'>
                <Switch
                    id="notifications"
                    checked={notifications}
                    onCheckedChange={setNotifications}
                />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
