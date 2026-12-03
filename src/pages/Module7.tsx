import { useState, useCallback, useRef } from 'react';
import { ModuleLayout } from '@/components/ModuleLayout';
import { Figure, Note } from '@/components/Book';
import { TermTooltip } from '@/components/TermTooltip';
import { Play, RotateCcw, Plus } from 'lucide-react';

interface ScaleNote {
  name: string;
  ratio: number;
  frequency: number;
  fifthsFromC: number;
  calculation: string; // Shows the calculation steps
}

interface CalculationStep {
  from: string;
  to: string;
  step1: string;
  step1Result: string;
  step2?: string;
  step2Result?: string;
  finalRatio: string;
}

// Order of notes in C major scale built by fifths
// DO → SOL → RE → LA → MI → SI, then DO → FA (descending fifth)
const noteNames = ['Do', 'Sol', 'Re', 'La', 'Mi', 'Si', 'Fa'];

const Module7 = () => {
  const [notes, setNotes] = useState<ScaleNote[]>([
    { name: 'Do', ratio: 1, frequency: 261.63, fifthsFromC: 0, calculation: 'Nota di partenza' }
  ]);
  const [activeNote, setActiveNote] = useState<number | null>(null);
  const [calculationSteps, setCalculationSteps] = useState<CalculationStep[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);

  const baseFrequency = 261.63; // C4

  const addFifth = useCallback(() => {
    if (notes.length >= 7) return; // Only 7 notes in major scale

    // Find the note with the highest fifthsFromC to continue the chain
    const lastInChain = notes.reduce((max, note) =>
      note.fifthsFromC > max.fifthsFromC ? note : max
    , notes[0]);

    const fifthsCount = lastInChain.fifthsFromC + 1;

    // Special case for FA: descending fifth from DO
    let newRatio: number;
    let calculation: string;
    let step: CalculationStep;

    if (fifthsCount === 6) {
      // FA: descend a fifth from DO (multiply by 2/3, then bring into octave)
      newRatio = 2/3 * 2; // 4/3
      calculation = 'Do ÷ 3/2 × 2 = 2/3 × 2 = 4/3';
      step = {
        from: 'Do',
        to: 'Fa',
        step1: 'Scendere di quinta: Do × 2/3',
        step1Result: '2/3 (sotto l\'ottava)',
        step2: 'Salire di un\'ottava: 2/3 × 2',
        step2Result: '4/3',
        finalRatio: '4/3'
      };
    } else {
      // Ascending fifths: DO → SOL → RE → LA → MI → SI
      // Calculate ratio from original DO
      let ratio = Math.pow(3/2, fifthsCount);
      const originalRatio = ratio;
      let octaveShifts = 0;

      // Bring back into octave [1, 2)
      while (ratio >= 2) {
        ratio /= 2;
        octaveShifts++;
      }

      newRatio = ratio;

      // Create calculation string
      const previousNote = lastInChain.name;
      const fractionBefore = originalRatio;

      if (octaveShifts > 0) {
        calculation = `${previousNote} × 3/2 = ${fractionBefore.toFixed(4)} → ÷2${octaveShifts > 1 ? `^${octaveShifts}` : ''} = ${newRatio.toFixed(4)}`;
        step = {
          from: previousNote,
          to: noteNames[fifthsCount],
          step1: `${previousNote} × 3/2`,
          step1Result: `${formatCalculationRatio(fractionBefore)} (oltre l'ottava)`,
          step2: `Scendere di ${octaveShifts} ottava${octaveShifts > 1 ? 've' : ''}: ${formatCalculationRatio(fractionBefore)} ÷ ${Math.pow(2, octaveShifts)}`,
          step2Result: formatCalculationRatio(newRatio),
          finalRatio: formatCalculationRatio(newRatio)
        };
      } else {
        calculation = `${previousNote} × 3/2 = ${newRatio.toFixed(4)}`;
        step = {
          from: previousNote,
          to: noteNames[fifthsCount],
          step1: `${previousNote} × 3/2`,
          step1Result: formatCalculationRatio(newRatio),
          finalRatio: formatCalculationRatio(newRatio)
        };
      }
    }

    const newName = noteNames[fifthsCount];

    const newNote: ScaleNote = {
      name: newName,
      ratio: newRatio,
      frequency: baseFrequency * newRatio,
      fifthsFromC: fifthsCount,
      calculation
    };

    setNotes(prev => [...prev, newNote].sort((a, b) => a.ratio - b.ratio));
    setCalculationSteps(prev => [...prev, step]);
  }, [notes]);

  const formatCalculationRatio = (ratio: number): string => {
    // Common Pythagorean ratios for major scale
    const knownRatios: { value: number; label: string }[] = [
      { value: 3/2, label: '3/2' },
      { value: 9/4, label: '9/4' },
      { value: 9/8, label: '9/8' },
      { value: 27/16, label: '27/16' },
      { value: 81/32, label: '81/32' },
      { value: 81/64, label: '81/64' },
      { value: 243/128, label: '243/128' },
      { value: 4/3, label: '4/3' },
      { value: 2/3, label: '2/3' },
    ];

    for (const known of knownRatios) {
      if (Math.abs(ratio - known.value) < 0.0001) {
        return known.label;
      }
    }
    return ratio.toFixed(4);
  };

  const reset = () => {
    setNotes([{ name: 'Do', ratio: 1, frequency: 261.63, fifthsFromC: 0, calculation: 'Nota di partenza' }]);
    setCalculationSteps([]);
  };

  const playNote = useCallback((frequency: number, index: number) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);

    setActiveNote(index);
    setTimeout(() => setActiveNote(null), 500);
  }, []);

  const playScale = useCallback(() => {
    notes.forEach((note, i) => {
      setTimeout(() => playNote(note.frequency, i), i * 300);
    });
  }, [notes, playNote]);

  const formatRatio = (ratio: number): string => {
    // Common Pythagorean ratios
    const knownRatios: { value: number; label: string }[] = [
      { value: 1, label: '1' },
      { value: 3/2, label: '3/2' },
      { value: 9/8, label: '9/8' },
      { value: 27/16, label: '27/16' },
      { value: 81/64, label: '81/64' },
      { value: 243/128, label: '243/128' },
      { value: 729/512, label: '729/512' },
      { value: 4/3, label: '4/3' }, // Fa (from bringing 2187/2048 down, but simpler is 4/3)
      { value: 2187/2048, label: '2187/2048' },
      { value: 6561/4096, label: '6561/4096' },
      { value: 19683/16384, label: '19683/16384' },
      { value: 59049/32768, label: '59049/32768' },
    ];
    
    for (const known of knownRatios) {
      if (Math.abs(ratio - known.value) < 0.0001) {
        return known.label;
      }
    }
    return ratio.toFixed(4);
  };

  // Calculate position based on ratio (logarithmic scale for better visualization)
  const getPosition = (ratio: number): number => {
    // Use log scale: position = log2(ratio) / log2(2) * 100 = log2(ratio) * 100
    return (Math.log2(ratio) / Math.log2(2)) * 90 + 2; // 2-92% range
  };

  return (
    <ModuleLayout
      moduleNumber={7}
      description="Con un solo rapporto, 3/2, e qualche divisione per 2 si ottengono tutte le note della scala di Do maggiore."
    >
      <p>
        Salire di una <TermTooltip term="quinta">quinta</TermTooltip> significa moltiplicare la frequenza
        per 3/2: da Do si arriva a Sol. Ripetendo l’operazione si ottengono Re, La, Mi e Si. Quando il
        risultato supera 2, cioè esce dall’ottava, lo si divide per 2 per riportarlo dentro.
        Il Fa si ottiene nell’altro verso, scendendo di una quinta da Do (× 2/3) e salendo poi di un’ottava.
      </p>

      <Figure n="7.1" caption={<>La scala costruita per quinte, su una scala logaritmica da Do (1) al Do dell’ottava sopra (2). Note costruite: {notes.length} su 7. Ogni nota si può ascoltare.</>}>
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Do = 1</span>
          <span>Do all’ottava = 2</span>
        </div>
        <div className="mt-1 h-px bg-foreground/40" />
        <div className="relative h-20">
          {notes.map((note, i) => (
            <button
              key={`${note.name}-${i}`}
              onClick={() => playNote(note.frequency, i)}
              className="absolute top-0 -translate-x-1/2 text-center"
              style={{ left: `${getPosition(note.ratio)}%` }}
            >
              <span className="mx-auto block h-3 w-px bg-foreground/40" />
              <span className={`mt-1 block rounded px-2 py-1 text-sm font-semibold ${activeNote === i ? 'bg-accent text-accent-foreground' : 'bg-primary text-primary-foreground'}`}>
                {note.name}
              </span>
              <span className="mt-1 block whitespace-nowrap text-xs tabular-nums text-muted-foreground">{formatRatio(note.ratio)}</span>
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={addFifth} disabled={notes.length >= 7} className="btn">
            <Plus size={14} /> {notes.length < 6 ? 'Aggiungi una quinta' : 'Aggiungi il Fa'}
          </button>
          <button onClick={playScale} disabled={notes.length < 3} className="btn-quiet">
            <Play size={14} /> Ascolta la scala
          </button>
          <button onClick={reset} className="btn-quiet">
            <RotateCcw size={14} /> Ricomincia
          </button>
        </div>
        {calculationSteps.length > 0 && (
          <table className="tbl mt-6 w-full">
            <thead><tr><th>Passaggio</th><th>Calcolo</th><th>Rapporto</th></tr></thead>
            <tbody>
              {calculationSteps.map((step, i) => (
                <tr key={i}>
                  <td className="whitespace-nowrap">{step.from} → {step.to}</td>
                  <td>
                    {step.step1} = {step.step1Result}
                    {step.step2 && <><br />{step.step2} = {step.step2Result}</>}
                  </td>
                  <td className="font-semibold">{step.finalRatio}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Figure>

      <p>
        Le note non nascono nell’ordine della scala. Nascono nell’ordine delle quinte, e solo
        ordinandole per frequenza si legge Do, Re, Mi, Fa, Sol, La, Si.
      </p>

      <table className="tbl">
        <thead><tr><th>Ordine</th><th>Nota</th><th>Calcolo</th><th>Rapporto</th></tr></thead>
        <tbody>
          <tr><td>1</td><td>Do</td><td>nota di partenza</td><td>1</td></tr>
          <tr><td>2</td><td>Sol</td><td>Do × 3/2</td><td>3/2</td></tr>
          <tr><td>3</td><td>Re</td><td>Sol × 3/2 = 9/4, ÷ 2</td><td>9/8</td></tr>
          <tr><td>4</td><td>La</td><td>Re × 3/2</td><td>27/16</td></tr>
          <tr><td>5</td><td>Mi</td><td>La × 3/2 = 81/32, ÷ 2</td><td>81/64</td></tr>
          <tr><td>6</td><td>Si</td><td>Mi × 3/2</td><td>243/128</td></tr>
          <tr><td>7</td><td>Fa</td><td>Do × 2/3, × 2</td><td>4/3</td></tr>
        </tbody>
      </table>

      <Note>
        Questo procedimento, detto ciclo delle quinte, è alla base dell’accordatura pitagorica,
        usata fin dall’antichità.
      </Note>

      <p>
        Bastano quindi due operazioni: × 3/2 per salire di quinta, × 2/3 per scendere, e un fattore 2
        per restare nell’ottava. Il modulo 11 mostra che cosa succede quando si prosegue oltre le sette note.
      </p>
    </ModuleLayout>
  );
};

export default Module7;