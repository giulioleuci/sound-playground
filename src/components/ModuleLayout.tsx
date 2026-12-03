import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import { modules } from '@/modules';

export const RunningHead = ({ children }: { children?: ReactNode }) => (
  <header className="border-b border-border">
    <div className="mx-auto flex max-w-[66rem] items-center gap-4 px-5 py-3 text-sm">
      <Link to="/" className="font-semibold hover:text-accent">Sound Playground</Link>
      <span className="hidden min-w-0 truncate text-muted-foreground sm:block">{children}</span>
      <nav className="ml-auto flex items-center gap-4">
        <Link to="/" className="text-muted-foreground hover:text-foreground">Indice</Link>
        <Link to="/glossario" className="text-muted-foreground hover:text-foreground">Glossario</Link>
        <DarkModeToggle />
      </nav>
    </div>
  </header>
);

interface ModuleLayoutProps {
  moduleNumber: number;
  description: ReactNode;
  children: ReactNode;
}

export const ModuleLayout = ({ moduleNumber, description, children }: ModuleLayoutProps) => {
  const i = moduleNumber - 1;
  const { title } = modules[i];
  const prev = modules[i - 1];
  const next = modules[i + 1];

  return (
    <div className="min-h-screen bg-background">
      <RunningHead>{moduleNumber}. {title}</RunningHead>

      <main className="mx-auto max-w-[66rem] px-5 pb-16 pt-10 sm:pt-14">
        <article className="book max-w-2xl">
          <p className="font-sans text-sm text-muted-foreground">Modulo {moduleNumber}</p>
          <h1 className="!mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
          <p className="text-xl leading-relaxed text-muted-foreground">{description}</p>
          {children}
        </article>

        <nav className="mt-16 grid max-w-2xl grid-cols-2 gap-6 border-t border-border pt-5 text-sm" aria-label="Moduli">
          {prev ? (
            <Link to={`/modulo-${prev.n}`} className="group">
              <span className="text-muted-foreground">Modulo precedente</span>
              <span className="mt-1 block font-display text-base font-semibold group-hover:text-accent">{prev.n}. {prev.title}</span>
            </Link>
          ) : <span />}
          {next && (
            <Link to={`/modulo-${next.n}`} className="group text-right">
              <span className="text-muted-foreground">Modulo successivo</span>
              <span className="mt-1 block font-display text-base font-semibold group-hover:text-accent">{next.n}. {next.title}</span>
            </Link>
          )}
        </nav>
      </main>
    </div>
  );
};
