import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/useProgress';

export function DarkModeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === 'dark';
  const label = `Tema ${dark ? 'chiaro' : 'scuro'}`;

  return (
    <button
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      className="rounded p-1 text-muted-foreground hover:text-foreground"
      aria-label={label}
      title={label}
    >
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
