import { Link } from 'react-router-dom';
import { RunningHead } from '@/components/ModuleLayout';

const NotFound = () => (
  <div className="min-h-screen bg-background">
    <RunningHead />
    <main className="mx-auto max-w-[66rem] px-5 pt-20">
      <h1 className="font-display text-3xl font-semibold">Pagina non trovata</h1>
      <p className="mt-4 font-display text-lg text-muted-foreground">
        Questo indirizzo non corrisponde a nessun modulo. Torna all’<Link to="/" className="text-accent underline underline-offset-2">indice</Link>.
      </p>
    </main>
  </div>
);

export default NotFound;
