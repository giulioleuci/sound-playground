import { useState, useCallback, useRef, useEffect } from 'react';
import { ModuleLayout } from '@/components/ModuleLayout';
import { Figure, Note } from '@/components/Book';
import { TermTooltip } from '@/components/TermTooltip';
import { PlayButton } from '@/components/PlayButton';
import { Plus, Minus } from 'lucide-react';
import { Spectrogram } from '@/components/Spectrogram';
import { getAudioContext } from '@/lib/audioUtils';

interface Harmonic {
  n: number;
  ratio: string;
  active: boolean;
  amplitude: number;
}

const createInitialHarmonics = (count: number): Harmonic[] => {
  return Array.from({ length: count }, (_, i) => ({
    n: i + 1,
    ratio: String(i + 1),
    active: i === 0, // Only first harmonic active initially
    amplitude: Math.round(100 / (i + 1)),
  }));
};

const Module5 = () => {
  const [harmonics, setHarmonics] = useState<Harmonic[]>(createInitialHarmonics(5));
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingHarmonic, setPlayingHarmonic] = useState<number | null>(null);

  const oscillatorsRef = useRef<OscillatorNode[]>([]);
  const gainNodesRef = useRef<GainNode[]>([]);
  const masterGainRef = useRef<GainNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  const baseFrequency = 220;

  const stopAll = useCallback(() => {
    oscillatorsRef.current.forEach(osc => {
      try { osc.stop(); } catch {}
    });
    oscillatorsRef.current = [];
    gainNodesRef.current = [];
    masterGainRef.current = null;
    setIsPlaying(false);
    setPlayingHarmonic(null);
  }, []);

  const playAll = useCallback(() => {
    if (isPlaying) {
      stopAll();
      return;
    }

    const ctx = getAudioContext();

    // Create master gain for spectrum analysis
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(1.0, ctx.currentTime);
    masterGain.connect(ctx.destination);
    masterGainRef.current = masterGain;

    const activeHarmonics = harmonics.filter(h => h.active);

    activeHarmonics.forEach(h => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFrequency * h.n, ctx.currentTime);
      gain.gain.setValueAtTime((h.amplitude / 100) * 0.15 / h.n, ctx.currentTime);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start();

      oscillatorsRef.current.push(osc);
      gainNodesRef.current.push(gain);
    });

    setIsPlaying(true);
  }, [isPlaying, harmonics, stopAll]);

  const playSingleHarmonic = useCallback((n: number) => {
    stopAll();

    const ctx = getAudioContext();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFrequency * n, ctx.currentTime);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    
    oscillatorsRef.current.push(osc);
    setPlayingHarmonic(n);
    
    // Stop after 0.5s
    setTimeout(() => {
      try { osc.stop(); } catch {}
      setPlayingHarmonic(null);
    }, 500);
  }, [stopAll]);

  const toggleHarmonic = (n: number) => {
    setHarmonics(prev => prev.map(h => 
      h.n === n ? { ...h, active: !h.active } : h
    ));
  };

  const addMoreHarmonics = () => {
    setHarmonics(prev => {
      const currentMax = prev.length;
      const newHarmonics: Harmonic[] = [];
      for (let i = 1; i <= 5; i++) {
        const n = currentMax + i;
        newHarmonics.push({
          n,
          ratio: String(n),
          active: true, // Activate new harmonics by default
          amplitude: Math.round(100 / n),
        });
      }
      return [...prev, ...newHarmonics];
    });
  };

  const removeHarmonics = () => {
    setHarmonics(prev => {
      if (prev.length <= 5) return prev;
      return prev.slice(0, -5);
    });
  };

  // Draw combined wave
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      const centerY = height / 2;
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Grid
      ctx.strokeStyle = 'hsl(220 40% 13% / 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(width, centerY);
      ctx.stroke();

      // Draw combined wave
      ctx.strokeStyle = '#c47f0c';
      ctx.lineWidth = 3;
      ctx.beginPath();

      const activeHarmonics = harmonics.filter(h => h.active);
      
      for (let x = 0; x <= width; x++) {
        let y = centerY;
        const t = (x / width) * Math.PI * 4;
        
        activeHarmonics.forEach(h => {
          y += Math.sin(t * h.n) * (h.amplitude / 100) * 40 / h.n;
        });

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      if (isPlaying) {
        animationRef.current = requestAnimationFrame(draw);
      }
    };

    // Resize canvas
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);

    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [harmonics, isPlaying]);

  return (
    <ModuleLayout
      moduleNumber={5}
      description="Un suono complesso si può scrivere come somma di suoni semplici, le sinusoidi. Questo modulo lo fa al contrario: parte dalle sinusoidi e costruisce il suono."
    >
      <p>
        Gli <TermTooltip term="armonico">armonici</TermTooltip> di una nota sono le frequenze multiple
        intere della <TermTooltip term="fondamentale">fondamentale</TermTooltip>. Se la fondamentale è
        220 Hz, il secondo armonico è 440 Hz, il terzo 660 Hz, e così via. La fondamentale decide quale
        nota si sente; gli armonici, con la loro intensità, decidono il{' '}
        <TermTooltip term="timbro">timbro</TermTooltip>.
      </p>

      <Figure n="5.1" caption={<>Somma di armonici su una fondamentale di 220 Hz. Attivi: {harmonics.filter(h => h.active).length} su {harmonics.length}. Ogni armonico ha ampiezza proporzionale a 1/n.</>}>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3 lg:grid-cols-5">
          {harmonics.map((h) => (
            <li key={h.n} className="flex items-center gap-2 py-1 text-sm">
              <input type="checkbox" id={`h${h.n}`} checked={h.active} onChange={() => toggleHarmonic(h.n)} />
              <label htmlFor={`h${h.n}`} className="tabular-nums">
                {h.n === 1 ? 'fond.' : `${h.n}°`} <span className="text-muted-foreground">{baseFrequency * h.n} Hz</span>
              </label>
              <button
                onClick={() => playSingleHarmonic(h.n)}
                className={`ml-auto rounded px-1.5 text-xs ${playingHarmonic === h.n ? 'bg-accent text-accent-foreground' : 'text-accent hover:underline'}`}
                aria-label={`Ascolta l’armonico ${h.n}`}
              >
                ascolta
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={removeHarmonics} disabled={harmonics.length <= 5} className="btn-quiet">
            <Minus size={14} /> 5 armonici
          </button>
          <button onClick={addMoreHarmonics} disabled={harmonics.length >= 30} className="btn-quiet">
            <Plus size={14} /> 5 armonici
          </button>
        </div>
        <canvas ref={canvasRef} className="mt-5 h-32 w-full rounded bg-muted/40" />
        <div className="mt-5">
          <PlayButton isPlaying={isPlaying} onToggle={playAll} label="Ascolta la somma" />
        </div>
        {isPlaying && masterGainRef.current && (
          <div className="mt-5">
            <p className="mb-2 text-sm text-muted-foreground">Spettro: un picco per ogni armonico attivo, a 220, 440, 660 Hz…</p>
            <Spectrogram audioSource={masterGainRef.current} fftSize={4096} colorScheme="rainbow" showFrequencyLabels={true} minDecibels={-100} maxDecibels={-20} />
          </div>
        )}
      </Figure>

      <p>
        Con la sola fondamentale la curva è una sinusoide. Aggiungendo armonici la forma si complica,
        e il suono passa da puro a più ricco. Ogni armonico si può ascoltare anche da solo.
      </p>

      <Note>
        Jean-Baptiste Joseph Fourier pubblicò questa idea nel 1822: un’onda periodica si può scrivere
        come somma di sinusoidi con frequenze multiple della fondamentale.
      </Note>

      <p>
        Un flauto ha pochi armonici deboli, un violino molti e intensi: per questo, sulla stessa nota,
        suonano diversi.
      </p>

      <h2>Armonici e intervalli</h2>
      <p>I primi armonici corrispondono a intervalli musicali noti.</p>
      <table className="tbl">
        <thead><tr><th>Armonico</th><th>Rapporto con la fondamentale</th><th>Intervallo</th></tr></thead>
        <tbody>
          <tr><td>2°</td><td>2 : 1</td><td>un’ottava sopra</td></tr>
          <tr><td>3°</td><td>3 : 1</td><td>un’ottava più una quinta</td></tr>
          <tr><td>4°</td><td>4 : 1</td><td>due ottave sopra</td></tr>
        </tbody>
      </table>
    </ModuleLayout>
  );
};

export default Module5;