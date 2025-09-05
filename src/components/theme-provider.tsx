"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import { type ThemeProviderProps } from "next-themes/dist/types"

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  React.useEffect(() => {
    const savedScheme = localStorage.getItem('color-scheme') || 'theme-default';
    document.body.classList.add(savedScheme);
  }, []);
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
