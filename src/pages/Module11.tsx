import { useState, useCallback, useRef } from 'react';
import { ModuleLayout } from '@/components/ModuleLayout';
import { Figure, Note } from '@/components/Book';
import { TermTooltip } from '@/components/TermTooltip';
import { Play } from 'lucide-react';

// Pythagorean tuning - built from perfect fifths
const pythagoreanScale = [
  { name: 'Do', ratio: 1, cents: 0 },
  { name: 'Re', ratio: 9/8, cents: 203.91 },
  { name: 'Mi', ratio: 81/64, cents: 407.82 },
  { name: 'Fa', ratio: 4/3, cents: 498.04 },
  { name: 'Sol', ratio: 3/2, cents: 701.96 },
  { name: 'La', ratio: 27/16, cents: 905.87 },
  { name: 'Si', ratio: 243/128, cents: 1109.78 },
  { name: 'Do₂', ratio: 2, cents: 1200 },
];

// Equal temperament - 12 equal semitones
const equalScale = [
  { name: 'Do', ratio: 1, cents: 0 },
  { name: 'Re', ratio: Math.pow(2, 2/12), cents: 200 },
  { name: 'Mi', ratio: Math.pow(2, 4/12), cents: 400 },
  { name: 'Fa', ratio: Math.pow(2, 5/12), cents: 500 },
  { name: 'Sol', ratio: Math.pow(2, 7/12), cents: 700 },
  { name: 'La', ratio: Math.pow(2, 9/12), cents: 900 },
  { name: 'Si', ratio: Math.pow(2, 11/12), cents: 1100 },
  { name: 'Do₂', ratio: 2, cents: 1200 },
];

const Module11 = () => {
  const [activeScale, setActiveScale] = useState<'pythagorean' | 'equal' | null>(null);
  const [playingNote, setPlayingNote] = useState<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const baseFreq = 261.63; // C4

  const playNote = useCallback((ratio: number, index: number) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * ratio, ctx.currentTime);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);

    setPlayingNote(index);
    setTimeout(() => setPlayingNote(null), 600);
  }, []);

  const playScale = useCallback((scale: typeof pythagoreanScale, type: 'pythagorean' | 'equal') => {
    setActiveScale(type);
    scale.forEach((note, i) => {
      setTimeout(() => playNote(note.ratio, i), i * 350);
    });
    setTimeout(() => setActiveScale(null), scale.length * 350 + 600);
  }, [playNote]);

  const playComparison = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;

    const duration = 8; // Durata lunga per apprezzare il battimento

    // Play pythagorean Mi
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(baseFreq * 81/64, ctx.currentTime);
    gain1.gain.setValueAtTime(0.25, ctx.currentTime);
    // Mantieni volume costante, poi fade out rapido alla fine
    gain1.gain.setValueAtTime(0.25, ctx.currentTime + duration - 0.5);
    gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);

    // Play equal Mi
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(baseFreq * Math.pow(2, 4/12), ctx.currentTime);
    gain2.gain.setValueAtTime(0.25, ctx.currentTime);
    // Mantieni volume costante, poi fade out rapido alla fine
    gain2.gain.setValueAtTime(0.25, ctx.currentTime + duration - 0.5);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);

    osc1.start();
    osc2.start();

    osc1.stop(ctx.currentTime + duration);
    osc2.stop(ctx.currentTime + duration);
  }, []);

  // Calculate the Pythagorean comma
  const pythagoreanComma = Math.pow(3/2, 12) / Math.pow(2, 7);
  const commaCents = 1200 * Math.log2(pythagoreanComma);

  return (
    <ModuleLayout
      moduleNumber={11}
      description="Dodici quinte pure non tornano esattamente alla nota di partenza. Il temperamento equabile è il compromesso che risolve il problema."
    >
      <p>
        Nel modulo 7 la scala è stata costruita per quinte. Proseguendo, dopo dodici quinte si dovrebbe
        tornare al Do, sette ottave più in alto. I conti però non coincidono.
      </p>

      <table className="tbl">
        <tbody>
          <tr><td>12 quinte</td><td>(3/2)¹²</td><td>= 129,75</td></tr>
          <tr><td>7 ottave</td><td>2⁷</td><td>= 128,00</td></tr>
        </tbody>
      </table>

      <p>
        La differenza tra i due numeri si chiama <em>virgola pitagorica</em> e vale circa{' '}
        {commaCents.toFixed(1)} centesimi di semitono. È piccola, ma basta perché un sistema costruito solo
        con quinte pure non si chiuda.
      </p>

      <Figure n="11.1" caption="Le note della scala di Do nei due sistemi, in centesimi (¢) sopra il Do. Si può fare clic su un valore per ascoltare la nota, oppure ascoltare tutta la scala.">
        <table className="tbl w-full">
          <thead>
            <tr>
              <th>Nota</th>
              <th><TermTooltip term="pitagorico">Pitagorica</TermTooltip></th>
              <th><TermTooltip term="temperamento">Equabile</TermTooltip></th>
              <th>Differenza</th>
            </tr>
          </thead>
          <tbody>
            {pythagoreanScale.map((note, i) => (
              <tr key={note.name}>
                <td>{note.name}</td>
                <td>
                  <button onClick={() => playNote(note.ratio, i)} className={`rounded px-1 hover:text-accent ${playingNote === i && activeScale === 'pythagorean' ? 'bg-accent/20' : ''}`}>
                    {note.cents.toFixed(0)} ¢
                  </button>
                </td>
                <td>
                  <button onClick={() => playNote(equalScale[i].ratio, i)} className={`rounded px-1 hover:text-accent ${playingNote === i && activeScale === 'equal' ? 'bg-accent/20' : ''}`}>
                    {equalScale[i].cents} ¢
                  </button>
                </td>
                <td className="text-muted-foreground">{(note.cents - equalScale[i].cents).toFixed(1)} ¢</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => playScale(pythagoreanScale, 'pythagorean')} className="btn"><Play size={14} fill="currentColor" /> Scala pitagorica</button>
          <button onClick={() => playScale(equalScale, 'equal')} className="btn"><Play size={14} fill="currentColor" /> Scala equabile</button>
          <button onClick={playComparison} className="btn-quiet">I due Mi insieme</button>
        </div>
      </Figure>

      <p>
        La scala pitagorica usa quinte pure (3/2): gli intervalli sono semplici, ma il sistema non si chiude.
        Il <TermTooltip term="temperamento">temperamento</TermTooltip> equabile divide invece
        l’<TermTooltip term="ottava">ottava</TermTooltip> in 12 <TermTooltip term="semitono">semitoni</TermTooltip>{' '}
        uguali, ciascuno con rapporto 2<sup>1/12</sup>: gli intervalli non sono più puri, ma la scala si chiude
        e si può suonare in tutte le tonalità.
      </p>

      <Note>
        Il Mi pitagorico (81/64) è circa {(baseFreq * (81 / 64 - Math.pow(2, 4 / 12))).toFixed(1)} Hz più alto
        di quello equabile. Suonati insieme per otto secondi producono un battimento lento (modulo 10).
      </Note>

      <p>
        Il pulsante «I due Mi insieme» fa sentire la differenza: la colonna di destra della tabella dice
        di quanto ogni nota pitagorica si scosta da quella temperata. Il temperamento equabile è lo standard
        di oggi.
      </p>
    </ModuleLayout>
  );
};

export default Module11;