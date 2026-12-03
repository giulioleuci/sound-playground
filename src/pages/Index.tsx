// avoid-ai-design-ignore-file: L6 (single left-aligned column by design)
import { ModuleCard } from '@/components/ModuleCard';
import { ProgressBar } from '@/components/ProgressBar';
import { DarkModeToggle } from '@/components/DarkModeToggle';

const modules = [
  {
    number: 1,
    title: 'Il suono come vibrazione',
    description: 'Scopri come nasce un suono osservando le vibrazioni che lo creano.',
    to: '/modulo-1',
  },
  {
    number: 2,
    title: 'Frequenza e altezza',
    description: 'Esplora come la velocità delle vibrazioni determina se un suono è grave o acuto.',
    to: '/modulo-2',
  },
  {
    number: 3,
    title: 'Ampiezza e intensità',
    description: 'Comprendi cosa rende un suono più forte o più debole.',
    to: '/modulo-3',
  },
  {
    number: 4,
    title: 'Timbro e spettro',
    description: 'Perché un violino e un flauto suonano diversi anche sulla stessa nota?',
    to: '/modulo-4',
  },
  {
    number: 5,
    title: 'Armonici e Fourier',
    description: 'Ogni suono complesso è fatto di suoni semplici: scopri come.',
    to: '/modulo-5',
  },
  {
    number: 6,
    title: 'Ottava e rapporti',
    description: 'Il magico rapporto 2:1 che fa "tornare" la musica.',
    to: '/modulo-6',
  },
  {
    number: 7,
    title: 'Costruire la scala con le quinte',
    description: 'Usa le frazioni per costruire tutte le note musicali.',
    to: '/modulo-7',
  },
  {
    number: 8,
    title: 'La dominante',
    description: 'La nota più importante dopo la tonica: perché crea tensione?',
    to: '/modulo-8',
  },
  {
    number: 9,
    title: 'Corde e colonne d\'aria',
    description: 'Dalle corde di chitarra alle canne del flauto di Pan.',
    to: '/modulo-9',
  },
  {
    number: 10,
    title: 'I battimenti',
    description: 'Quando due suoni simili si incontrano: pulsazioni e accordatura.',
    to: '/modulo-10',
  },
  {
    number: 11,
    title: 'Temperamenti',
    description: 'Quando la matematica non torna: la virgola pitagorica.',
    to: '/modulo-11',
  },
  {
    number: 12,
    title: 'Sintesi Additiva',
    description: 'Crea timbri complessi sommando armonici puri.',
    to: '/modulo-12',
  },
  {
    number: 13,
    title: 'Inviluppo ADSR',
    description: 'Controlla la dinamica temporale del suono.',
    to: '/modulo-13',
  },
  {
    number: 14,
    title: 'Psicoacustica',
    description: 'Illusioni audio e percezione del suono.',
    to: '/modulo-14',
  },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <header className="container mx-auto px-4 pt-6 pb-10 sm:pb-16">
        <div className="flex justify-end mb-10 sm:mb-16">
          <DarkModeToggle />
        </div>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight max-w-3xl">
          Matematica, fisica e musica
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-2xl">
          Dai numeri alle melodie, dalle vibrazioni all'armonia: quattordici moduli
          interattivi per ascoltare, misurare e capire il suono.
        </p>
      </header>

      <main className="container mx-auto px-4 pb-16">
        <div className="mb-12 max-w-3xl">
          <ProgressBar showDetails={true} />
        </div>

        <h2 className="section-title mb-2">I moduli</h2>
        <ol className="grid grid-cols-1 lg:grid-cols-2 lg:gap-x-12 border-t border-border">
          {modules.map((module) => (
            <ModuleCard key={module.number} {...module} />
          ))}
        </ol>
      </main>

      <footer className="container mx-auto px-4 py-8 border-t border-border">
        <p className="text-sm text-muted-foreground">
          Un laboratorio interattivo per esplorare la connessione tra matematica e musica
        </p>
      </footer>
    </div>
  );
};

export default Index;
