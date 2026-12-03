import { useState, useCallback, useRef } from 'react';
import { ModuleLayout } from '@/components/ModuleLayout';
import { Figure, Note } from '@/components/Book';
import { TermTooltip } from '@/components/TermTooltip';
import { Play } from 'lucide-react';

const Module8 = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorsRef = useRef<OscillatorNode[]>([]);

  const baseFreq = 261.63; // C4
  const dominantFreq = baseFreq * 1.5; // G4 (perfect fifth)

  const playTension = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;

    // Play tonic
    const playNote = (freq: number, startTime: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + startTime + 0.05);
      gain.gain.setValueAtTime(0.3, ctx.currentTime + startTime + duration - 0.1);
      gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + startTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + startTime);
      osc.stop(ctx.currentTime + startTime + duration);
    };

    // Sequence: Do - Sol - Do
    playNote(baseFreq, 0, 0.6);
    playNote(dominantFreq, 0.7, 0.6);
    playNote(baseFreq, 1.4, 0.8);
  }, []);

  const playDominantAlone = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(dominantFreq, ctx.currentTime);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1);
  }, []);

  const playTonicAlone = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1);
  }, []);

  const playTogether = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;

    [baseFreq, dominantFreq].forEach(freq => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.5);
    });
  }, []);

  return (
    <ModuleLayout
      moduleNumber={8}
      description="Il quinto grado della scala, la dominante, crea una tensione che si scioglie tornando alla tonica."
    >
      <p>
        Nella scala di Do maggiore la prima nota, Do, è la <em>tonica</em>: il punto di riposo.
        La quinta nota, Sol, è la <em>dominante</em>. Tra le due c’è un rapporto di frequenze 3/2,
        lo stesso usato nel modulo 7 per costruire la scala.
      </p>

      <Figure n="8.1" caption="Tonica (Do, 262 Hz) e dominante (Sol, 392 Hz), da sole, in sequenza o insieme.">
        <div className="flex flex-wrap gap-3">
          <button onClick={playTonicAlone} className="min-w-[8rem] rounded-md border border-border px-4 py-3 text-left hover:bg-muted">
            <span className="block font-display text-lg font-semibold">Do</span>
            <span className="block text-xs text-muted-foreground">tonica</span>
          </button>
          <button onClick={playDominantAlone} className="min-w-[8rem] rounded-md border border-border px-4 py-3 text-left hover:bg-muted">
            <span className="block font-display text-lg font-semibold">Sol</span>
            <span className="block text-xs text-muted-foreground">dominante</span>
          </button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={playTension} className="btn"><Play size={14} fill="currentColor" /> Do, Sol, Do</button>
          <button onClick={playTogether} className="btn-quiet">Do e Sol insieme</button>
        </div>
      </Figure>

      <p>
        Ascoltando Do e poi Sol si ha l’impressione che il discorso non sia finito. I musicisti chiamano
        questa sensazione <em>tensione</em>; il ritorno al Do la scioglie, ed è detto <em>risoluzione</em>.
      </p>

      <h2>Perché proprio la quinta</h2>
      <p>
        Dopo 2/1, l’<TermTooltip term="ottava">ottava</TermTooltip>, il rapporto 3/2 è il più semplice
        possibile. Le due onde coincidono ogni tre cicli della più acuta e due della più grave, e l’intervallo
        risulta molto <TermTooltip term="consonanza">consonante</TermTooltip>.
      </p>
      <p>
        La quinta compare anche negli armonici. Il terzo armonico di una nota è il primo che non è
        un’ottava della fondamentale; diviso per 2, cioè abbassato di un’ottava, dà esattamente la dominante.
      </p>

      <table className="tbl">
        <thead><tr><th>Componente</th><th>Calcolo</th><th>Frequenza</th></tr></thead>
        <tbody>
          <tr><td>Fondamentale</td><td>f</td><td>262 Hz (Do)</td></tr>
          <tr><td>2° armonico</td><td>2f</td><td>524 Hz (Do)</td></tr>
          <tr><td>3° armonico</td><td>3f</td><td>785 Hz</td></tr>
          <tr><td>3° armonico ÷ 2</td><td>3/2 × f</td><td><strong>393 Hz (Sol)</strong></td></tr>
        </tbody>
      </table>

      <Note>
        Il passaggio dalla dominante alla tonica chiude moltissimi brani: per esempio il finale di
        «Tanti auguri a te» o l’accordo conclusivo di una sinfonia.
      </Note>
    </ModuleLayout>
  );
};

export default Module8;
