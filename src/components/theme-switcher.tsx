
'use client';

import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Moon, Sun } from 'lucide-react';


export function ThemeSwitcher() {
  const { setTheme, theme } = useTheme();

  return (
     <Button 
        variant="ghost" 
        className="w-full justify-start"
        onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
      >
      <div className="flex items-center gap-2">
        <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        <span>{theme === 'light' ? 'Qorong\'u rejim' : 'Yorug\' rejim'}</span>
      </div>
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
