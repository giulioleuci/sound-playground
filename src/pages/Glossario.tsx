/**
 * Glossario Page
 * Dizionario interattivo di termini musicali e acustici
 */

import { useState, useMemo } from 'react';
import { Search, Volume2 } from 'lucide-react';
import { RunningHead } from '@/components/ModuleLayout';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { playNote } from '@/lib/audioUtils';

interface GlossaryTerm {
  term: string;
  definition: string;
  category: 'fisica' | 'musicale' | 'tecnico' | 'matematico';
  relatedTerms?: string[];
  example?: string;
  audioDemo?: () => void;
}

const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Frequenza',
    definition:
      'Numero di oscillazioni complete al secondo di un\'onda sonora, misurata in Hertz (Hz). Determina l\'altezza percepita del suono: frequenze più alte producono suoni più acuti, frequenze più basse producono suoni più gravi.',
    category: 'fisica',
    relatedTerms: ['Hz', 'Altezza', 'Periodo'],
    example: 'Il La centrale (A4) ha una frequenza di 440 Hz',
    audioDemo: () => playNote(440, 1),
  },
  {
    term: 'Ampiezza',
    definition:
      'Grandezza massima dello spostamento di un\'onda dalla sua posizione di equilibrio. Nell\'audio, determina l\'intensità o volume del suono. Maggiore ampiezza significa suono più forte.',
    category: 'fisica',
    relatedTerms: ['Volume', 'Intensità', 'Decibel'],
    example: 'Un sussurro ha bassa ampiezza, un grido ha alta ampiezza',
  },
  {
    term: 'Timbro',
    definition:
      'Qualità o "colore" del suono che permette di distinguere strumenti diversi anche quando suonano la stessa nota. È determinato dalla combinazione unica di armonici presenti nel suono.',
    category: 'musicale',
    relatedTerms: ['Armonici', 'Spettro', 'Forma d\'onda'],
    example: 'Il timbro di un violino è diverso da quello di un flauto',
  },
  {
    term: 'Armonici',
    definition:
      'Frequenze multiple intere della frequenza fondamentale. Gli armonici determinano il timbro di un suono. Il primo armonico è la fondamentale, il secondo ha frequenza doppia, il terzo tripla, ecc.',
    category: 'fisica',
    relatedTerms: ['Fondamentale', 'Timbro', 'Serie armonica'],
    example: 'Se la fondamentale è 100 Hz, gli armonici sono 200, 300, 400 Hz...',
  },
  {
    term: 'Fondamentale',
    definition:
      'La frequenza più bassa in un suono complesso, quella che percepiamo come "altezza" della nota. Anche se gli armonici sono presenti, il nostro orecchio identifica principalmente la fondamentale.',
    category: 'fisica',
    relatedTerms: ['Armonici', 'Frequenza'],
  },
  {
    term: 'Ottava',
    definition:
      'Intervallo musicale tra una nota e un\'altra con frequenza doppia o metà. Due note distanti un\'ottava hanno un rapporto di frequenze di 2:1 e suonano molto simili.',
    category: 'musicale',
    relatedTerms: ['Intervallo', 'Rapporto di frequenze'],
    example: 'A4 (440 Hz) e A5 (880 Hz) sono distanti un\'ottava',
    audioDemo: () => {
      playNote(440, 0.5);
      setTimeout(() => playNote(880, 0.5), 600);
    },
  },
  {
    term: 'Quinta',
    definition:
      'Intervallo musicale di cinque note nella scala diatonica. Nella scala pitagorica, il rapporto di frequenze è 3:2. È considerato un intervallo consonante.',
    category: 'musicale',
    relatedTerms: ['Intervallo', 'Consonanza', 'Pitagorico'],
    example: 'Do-Sol è una quinta giusta (rapporto 3:2)',
    audioDemo: () => {
      playNote(261.63, 0.5);
      setTimeout(() => playNote(392, 0.5), 600);
    },
  },
  {
    term: 'Temperamento Equabile',
    definition:
      'Sistema di accordatura che divide l\'ottava in 12 semitoni esattamente uguali. Ogni semitono ha rapporto di frequenze di 2^(1/12) ≈ 1.0595. È lo standard moderno per pianoforti e strumenti a tastiera.',
    category: 'tecnico',
    relatedTerms: ['Temperamento', 'Semitono', 'Accordatura'],
    example: 'Nel temperamento equabile, tutte le tonalità suonano ugualmente "stonate"',
  },
  {
    term: 'Temperamento Pitagorico',
    definition:
      'Sistema di accordatura basato su quinte pure (rapporto 3:2). Gli intervalli sono semplici, ma dopo 12 quinte resta una piccola differenza, la virgola pitagorica.',
    category: 'tecnico',
    relatedTerms: ['Temperamento', 'Quinta', 'Comma pitagorico'],
    example: 'Usato nella musica medievale e rinascimentale',
  },
  {
    term: 'Battimento',
    definition:
      'Oscillazione periodica del volume percepita quando due frequenze leggermente diverse suonano insieme. La frequenza del battimento è uguale alla differenza tra le due frequenze.',
    category: 'fisica',
    relatedTerms: ['Interferenza', 'Frequenza'],
    example: 'Due note a 440 Hz e 442 Hz creano un battimento di 2 Hz',
    audioDemo: () => {
      const ctx = new AudioContext();
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.frequency.value = 440;
      osc2.frequency.value = 442;
      gain.gain.value = 0.2;

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      setTimeout(() => {
        osc1.stop();
        osc2.stop();
      }, 2000);
    },
  },
  {
    term: 'Hz (Hertz)',
    definition:
      'Unità di misura della frequenza nel Sistema Internazionale. 1 Hz = 1 ciclo al secondo. Prende il nome dal fisico Heinrich Hertz.',
    category: 'fisica',
    relatedTerms: ['Frequenza'],
    example: 'Il La standard dell\'orchestra è 440 Hz',
  },
  {
    term: 'Sintesi Additiva',
    definition:
      'Tecnica di sintesi sonora che crea suoni complessi sommando onde sinusoidali semplici (armonici). Basata sul principio di Fourier che ogni suono può essere scomposto in sinusoidi.',
    category: 'tecnico',
    relatedTerms: ['Armonici', 'Fourier', 'Sintesi'],
  },
  {
    term: 'ADSR',
    definition:
      'Attack, Decay, Sustain, Release: i quattro parametri che descrivono l\'inviluppo di ampiezza di un suono nel tempo. Si usano nei sintetizzatori per imitare il comportamento degli strumenti.',
    category: 'tecnico',
    relatedTerms: ['Inviluppo', 'Sintesi'],
    example: 'Piano: attacco veloce, decay rapido. Organo: attacco lento, sustain lungo',
  },
  {
    term: 'Spettro',
    definition:
      'Rappresentazione grafica delle frequenze presenti in un suono e della loro intensità relativa. Lo spettro è come "l\'impronta digitale" di un suono.',
    category: 'tecnico',
    relatedTerms: ['FFT', 'Armonici', 'Timbro'],
  },
  {
    term: 'Fase',
    definition:
      'Punto specifico del ciclo di un\'onda in un dato momento, misurata in gradi (0-360°) o radianti. Due onde identiche ma sfasate di 180° si annullano completamente.',
    category: 'fisica',
    relatedTerms: ['Onda', 'Interferenza'],
  },
  {
    term: 'Consonanza',
    definition:
      'Combinazione di suoni percepita come stabile, piacevole e "in riposo". Generalmente basata su rapporti semplici di frequenze (ottava 2:1, quinta 3:2, quarta 4:3).',
    category: 'musicale',
    relatedTerms: ['Dissonanza', 'Intervallo', 'Rapporto di frequenze'],
  },
  {
    term: 'Dissonanza',
    definition:
      'Combinazione di suoni percepita come instabile o tesa, che "richiede risoluzione". Basata su rapporti complessi di frequenze.',
    category: 'musicale',
    relatedTerms: ['Consonanza', 'Intervallo'],
  },
  {
    term: 'Semitono',
    definition:
      'Intervallo più piccolo tra due note nella musica occidentale. Nel temperamento equabile, il rapporto di frequenze è 2^(1/12) ≈ 1.0595.',
    category: 'musicale',
    relatedTerms: ['Temperamento Equabile', 'Intervallo'],
    example: 'Do-Do# è un semitono',
  },
  {
    term: 'Intervallo',
    definition:
      'Distanza tra due note musicali. Può essere misurata in semitoni (temperamento equabile) o come rapporto di frequenze.',
    category: 'musicale',
    relatedTerms: ['Semitono', 'Rapporto di frequenze'],
  },
  {
    term: 'Risonanza',
    definition:
      'Fenomeno per cui un sistema vibra con ampiezza maggiore a certe frequenze specifiche (frequenze di risonanza). Fondamentale negli strumenti musicali.',
    category: 'fisica',
    relatedTerms: ['Frequenza', 'Vibrazione'],
    example: 'La cassa di risonanza di una chitarra amplifica certe frequenze',
  },
  {
    term: 'FFT',
    definition:
      'Fast Fourier Transform: algoritmo matematico che scompone un segnale audio nelle sue componenti frequenziali. Usato per analisi spettrale in tempo reale.',
    category: 'tecnico',
    relatedTerms: ['Spettro', 'Fourier'],
  },
  {
    term: 'Decibel (dB)',
    definition:
      'Unità logaritmica per misurare l\'intensità del suono. 0 dB è la soglia dell\'udibile, 120 dB è la soglia del dolore. Ogni 10 dB in più corrispondono, in modo approssimato, a un raddoppio del volume percepito.',
    category: 'fisica',
    relatedTerms: ['Ampiezza', 'Intensità'],
  },
];

const CATEGORIES = {
  fisica: { label: 'Fisica', color: 'blue' },
  musicale: { label: 'Musicale', color: 'purple' },
  tecnico: { label: 'Tecnico', color: 'green' },
  matematico: { label: 'Matematico', color: 'orange' },
} as const;

export default function Glossario() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);


  const filteredTerms = useMemo(() => {
    let filtered = GLOSSARY_TERMS;

    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(
        term =>
          term.term.toLowerCase().includes(search) ||
          term.definition.toLowerCase().includes(search) ||
          term.example?.toLowerCase().includes(search)
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter(term => term.category === selectedCategory);
    }

    return filtered.sort((a, b) => a.term.localeCompare(b.term, 'it'));
  }, [searchTerm, selectedCategory]);

  return (
    <div className="min-h-screen bg-background">
      <RunningHead>Glossario</RunningHead>

      <main className="mx-auto max-w-[66rem] px-5 pb-20 pt-10 sm:pt-14">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Glossario</h1>
          <p className="mt-3 font-display text-lg text-muted-foreground">
            I termini usati nei moduli, in ordine alfabetico. Le voci con «ascolta» hanno un esempio sonoro.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative flex-1">
              <span className="sr-only">Cerca un termine</span>
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input type="search" placeholder="Cerca un termine" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" />
            </label>
            <div className="flex flex-wrap gap-1 text-sm" role="group" aria-label="Categoria">
              {[[null, 'Tutti'] as const, ...Object.entries(CATEGORIES).map(([k, v]) => [k, v.label] as const)].map(([key, label]) => (
                <button
                  key={label}
                  onClick={() => setSelectedCategory(key)}
                  aria-pressed={selectedCategory === key}
                  className={cn('rounded px-2.5 py-1', selectedCategory === key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            {filteredTerms.length} {filteredTerms.length === 1 ? 'voce' : 'voci'}
          </p>

          <dl className="mt-2 border-t border-border">
            {filteredTerms.map(term => (
              <div key={term.term} className="border-b border-border py-5">
                <dt className="flex items-baseline gap-3">
                  <span className="font-display text-xl font-semibold">{term.term}</span>
                  <span className="text-xs text-muted-foreground">{CATEGORIES[term.category].label.toLowerCase()}</span>
                  {term.audioDemo && (
                    <button onClick={term.audioDemo} className="ml-auto inline-flex items-center gap-1 text-sm text-accent hover:underline">
                      <Volume2 className="h-4 w-4" /> ascolta
                    </button>
                  )}
                </dt>
                <dd className="mt-2 font-display leading-relaxed">{term.definition}</dd>
                {term.example && <dd className="mt-2 font-display italic text-muted-foreground">{term.example}</dd>}
                {term.relatedTerms && term.relatedTerms.length > 0 && (
                  <dd className="mt-2 text-sm text-muted-foreground">
                    Vedi anche:{' '}
                    {term.relatedTerms.map((r, i) => (
                      <span key={r}>
                        {i > 0 && ', '}
                        <button onClick={() => setSearchTerm(r)} className="text-accent hover:underline">{r}</button>
                      </span>
                    ))}
                  </dd>
                )}
              </div>
            ))}
          </dl>

          {filteredTerms.length === 0 && (
            <p className="mt-6 font-display text-lg">
              Nessuna voce per «{searchTerm}».{' '}
              <button onClick={() => setSearchTerm('')} className="text-accent underline underline-offset-2">Azzera la ricerca</button>
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
