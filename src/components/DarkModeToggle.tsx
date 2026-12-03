/**
 * DarkModeToggle Component
 */

import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/useProgress';
import { cn } from '@/lib/utils';

export function DarkModeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  const handleToggle = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <button
      onClick={handleToggle}
      className={cn(
        'p-2 rounded-lg transition-colors',
        'bg-muted',
        'hover:bg-muted',
        'text-foreground',
        className
      )}
      title={`Passa a tema ${resolvedTheme === 'dark' ? 'chiaro' : 'scuro'}`}
    >
      {resolvedTheme === 'dark' ? (
        <Sun className="w-5 h-5" />
      ) : (
        <Moon className="w-5 h-5" />
      )}
    </button>
  );
}
