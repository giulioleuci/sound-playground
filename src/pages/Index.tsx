import { Link } from 'react-router-dom';
import { RunningHead } from '@/components/ModuleLayout';
import { modules, parts } from '@/modules';

const Index = () => (
  <div className="min-h-screen bg-background">
    <RunningHead />

    <main className="mx-auto max-w-[66rem] px-5 pb-20 pt-12 sm:pt-20">
      <h1 className="max-w-3xl font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        Suono, musica e matematica
      </h1>
      <p className="mt-5 max-w-2xl font-display text-xl leading-relaxed text-muted-foreground">
        Quattordici moduli da leggere con le cuffie. Ogni figura si può suonare:
        si cambia un parametro e si sente cosa succede.
      </p>

      <h2 className="mt-16 font-display text-2xl font-semibold">Indice</h2>
      <div className="mt-6 grid gap-x-16 gap-y-10 lg:grid-cols-2">
        {parts.map((part, p) => (
          <section key={part}>
            <h3 className="border-b border-foreground/30 pb-2 text-sm font-semibold">
              {['I', 'II', 'III', 'IV'][p]}. {part}
            </h3>
            <ol>
              {modules.filter(m => m.part === p).map(m => (
                <li key={m.n} className="border-b border-border">
                  <Link to={`/modulo-${m.n}`} className="group flex gap-4 py-3">
                    <span className="w-6 shrink-0 font-display text-lg tabular-nums text-muted-foreground">{m.n}</span>
                    <span>
                      <span className="block font-display text-lg font-semibold group-hover:text-accent">{m.title}</span>
                      <span className="block text-sm text-muted-foreground">{m.summary}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <p className="mt-12 text-sm text-muted-foreground">
        I termini tecnici sono raccolti nel <Link to="/glossario" className="text-accent underline underline-offset-2">glossario</Link>.
      </p>
    </main>
  </div>
);

export default Index;
