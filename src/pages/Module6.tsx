import { useState, useCallback, useRef } from 'react';
import { ModuleLayout } from '@/components/ModuleLayout';
import { Figure, Note } from '@/components/Book';
import { WaveVisualizer } from '@/components/WaveVisualizer';
import { TermTooltip } from '@/components/TermTooltip';
import { Play } from 'lucide-react';

const notes = [
  { name: 'Do₃', frequency: 261.63, ratio: '1' },
  { name: 'Do₄', frequency: 523.25, ratio: '2' },
  { name: 'Do₅', frequency: 1046.50, ratio: '4' },
];

const Module6 = () => {
  const [activeNote, setActiveNote] = useState<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);

  const playNote = useCallback((frequency: number, index: number) => {
    // Stop previous
    if (oscillatorRef.current) {
      oscillatorRef.current.stop();
    }

    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1);
    
    oscillatorRef.current = osc;
    setActiveNote(index);
    
    setTimeout(() => setActiveNote(null), 1000);
  }, []);

  const playOctaveSequence = useCallback(() => {
    notes.forEach((note, i) => {
      setTimeout(() => playNote(note.frequency, i), i * 600);
    });
  }, [playNote]);

  const playSimultaneous = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;

    [261.63, 523.25].forEach((freq, i) => {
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
      moduleNumber={6}
      description="Raddoppiando la frequenza si ottiene la stessa nota, più acuta. L’intervallo tra le due si chiama ottava."
    >
      <p>
        Do₃ vibra a circa 262 Hz, Do₄ a 523 Hz, Do₅ a 1046 Hz. Ogni nota ha frequenza doppia della
        precedente, e tutte e tre si chiamano Do. L’intervallo tra una nota e quella di frequenza doppia
        è l’<TermTooltip term="ottava">ottava</TermTooltip>.
      </p>

      <Figure n="6.1" caption="Tre Do a distanza di un’ottava. Ogni pulsante suona una nota; sotto, le tre in sequenza o Do₃ e Do₄ insieme.">
        <div className="flex flex-wrap gap-3">
          {notes.map((note, i) => (
            <button
              key={note.name}
              onClick={() => playNote(note.frequency, i)}
              className={`min-w-[6.5rem] rounded-md border px-4 py-3 text-left transition-colors ${activeNote === i ? 'border-accent bg-accent text-accent-foreground' : 'border-border hover:bg-muted'}`}
            >
              <span className="block font-display text-lg font-semibold">{note.name}</span>
              <span className="block text-xs tabular-nums opacity-75">{note.frequency.toFixed(0)} Hz, ×{note.ratio}</span>
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={playOctaveSequence} className="btn"><Play size={14} fill="currentColor" /> In sequenza</button>
          <button onClick={playSimultaneous} className="btn-quiet">Do₃ e Do₄ insieme</button>
        </div>
      </Figure>

      <p>
        Suonati insieme, Do₃ e Do₄ non stridono. Do₄ completa esattamente due vibrazioni mentre Do₃
        ne completa una, quindi le due onde coincidono a ogni ciclo della più grave. Si percepiscono
        come <TermTooltip term="consonanza">consonanti</TermTooltip>, al punto da avere lo stesso nome.
      </p>

      <Figure n="6.2" caption="Do₃ (sopra) e Do₄ (sotto) nello stesso intervallo di tempo: due cicli contro uno.">
        <div className="space-y-3">
          <WaveVisualizer frequency={262} amplitude={50} isAnimating={false} showGrid={false} waveColor="#0f8a9d" />
          <WaveVisualizer frequency={524} amplitude={50} isAnimating={false} showGrid={false} waveColor="#4a63a8" />
        </div>
      </Figure>

      <h2>Contare per ottave</h2>
      <p>
        Partendo da una frequenza <em>f</em>, l’ottava sopra è 2<em>f</em>, due ottave sopra 4<em>f</em>,
        tre ottave sopra 8<em>f</em>. Ogni ottava moltiplica per 2, qualunque sia la nota di partenza:
        conta il rapporto, non la frequenza.
      </p>
      <Note>
        Dopo le sette note Do Re Mi Fa Sol La Si la scala ricomincia dal Do, un’ottava sopra.
        Il modulo 7 costruisce queste sette note.
      </Note>
      <table className="tbl">
        <thead><tr><th>Ottave sopra</th><th>Frequenza</th><th>Da Do₃</th></tr></thead>
        <tbody>
          <tr><td>0</td><td><em>f</em></td><td>262 Hz</td></tr>
          <tr><td>1</td><td>2<em>f</em></td><td>523 Hz</td></tr>
          <tr><td>2</td><td>4<em>f</em></td><td>1046 Hz</td></tr>
          <tr><td>3</td><td>8<em>f</em></td><td>2093 Hz</td></tr>
        </tbody>
      </table>
    </ModuleLayout>
  );
};

export default Module6;
