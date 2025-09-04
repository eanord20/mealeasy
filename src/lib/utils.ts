import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// A more robust way to generate a unique ID
export const generateId = () => `id_${new Date().getTime()}_${Math.random().toString(36).substr(2, 9)}`;
