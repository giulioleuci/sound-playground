import { useState, useCallback, useRef, useEffect } from 'react';
import { ModuleLayout } from '@/components/ModuleLayout';
import { Figure, Note } from '@/components/Book';
import { TermTooltip } from '@/components/TermTooltip';
import { Spectrogram } from '@/components/Spectrogram';
import { getAudioContext } from '@/lib/audioUtils';

type WaveType = 'sine' | 'square' | 'triangle' | 'sawtooth';

interface InstrumentType {
  id: WaveType;
  name: string;
  color: string;
  description: string;
}

const instruments: InstrumentType[] = [
  {
    id: 'sine',
    name: 'Onda sinusoidale',
    color: '#0f8a9d',
    description: 'Solo la fondamentale (1° armonico). Suono puro senza armonici superiori.'
  },
  {
    id: 'triangle',
    name: 'Onda triangolare',
    color: '#4a63a8',
    description: 'Armonici dispari (1°, 3°, 5°...) con decadimento quadratico (1, 1/9, 1/25...).'
  },
  {
    id: 'square',
    name: 'Onda quadra',
    color: '#c47f0c',
    description: 'Armonici dispari (1°, 3°, 5°...) con decadimento lineare (1, 1/3, 1/5...).'
  },
  {
    id: 'sawtooth',
    name: 'Onda a dente di sega',
    color: '#cf4a2e',
    description: 'Tutti gli armonici (1°, 2°, 3°, 4°...) con decadimento lineare (1, 1/2, 1/3...).'
  },
];

// Custom wave drawer for each instrument type
const drawInstrumentWave = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  waveType: WaveType,
  phase: number,
  color: string
) => {
  const centerY = height / 2;
  const amplitude = height / 3;

  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();

  for (let x = 0; x <= width; x++) {
    const t = (x / width) * Math.PI * 4 + phase;
    let y = centerY;

    if (waveType === 'sine') {
      // Pure sinusoid
      y = centerY + Math.sin(t) * amplitude;
    } else if (waveType === 'triangle') {
      // Triangle wave - using arcsin of sin to create triangle shape
      const period = Math.PI * 2;
      const normalized = ((t % period) + period) % period;
      if (normalized < period / 2) {
        y = centerY + (normalized / (period / 4) - 1) * amplitude;
      } else {
        y = centerY + (3 - normalized / (period / 4)) * amplitude;
      }
    } else if (waveType === 'square') {
      // Square wave
      const sinVal = Math.sin(t);
      y = centerY + (sinVal > 0 ? 1 : -1) * amplitude * 0.8;
    } else if (waveType === 'sawtooth') {
      // Sawtooth wave
      const period = Math.PI * 2;
      const normalized = ((t % period) + period) % period;
      y = centerY + ((normalized / period) * 2 - 1) * amplitude;
    }

    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
};

const Module4 = () => {
  const [activeInstrument, setActiveInstrument] = useState<WaveType | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const phaseRef = useRef(0);

  const frequency = 440;

  const playInstrument = useCallback((waveType: WaveType) => {
    // Stop current if same instrument clicked
    if (activeInstrument === waveType && isPlaying) {
      if (oscillatorRef.current) {
        oscillatorRef.current.stop();
        oscillatorRef.current = null;
      }
      setIsPlaying(false);
      setActiveInstrument(null);
      return;
    }

    // Stop previous sound
    if (oscillatorRef.current) {
      oscillatorRef.current.stop();
    }

    // Use shared audio context
    const ctx = getAudioContext();

    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = waveType;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    gainNode.gain.setValueAtTime(0.2, ctx.currentTime);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start();
    oscillatorRef.current = oscillator;
    gainNodeRef.current = gainNode;
    
    setActiveInstrument(waveType);
    setIsPlaying(true);
  }, [activeInstrument, isPlaying]);

  const stopAll = useCallback(() => {
    if (oscillatorRef.current) {
      oscillatorRef.current.stop();
      oscillatorRef.current = null;
    }
    setIsPlaying(false);
    setActiveInstrument(null);
  }, []);

  // Draw wave animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !activeInstrument) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    resizeCanvas();

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw grid
      ctx.strokeStyle = 'hsl(220 40% 13% / 0.08)';
      ctx.lineWidth = 1;
      const centerY = height / 2;
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(width, centerY);
      ctx.stroke();

      const inst = instruments.find(i => i.id === activeInstrument);
      if (inst) {
        drawInstrumentWave(ctx, width, height, activeInstrument, phaseRef.current, inst.color);
      }

      if (isPlaying) {
        phaseRef.current += 0.08;
        animationRef.current = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [activeInstrument, isPlaying]);

  const active = instruments.find(i => i.id === activeInstrument);

  return (
    <ModuleLayout
      moduleNumber={4}
      description="Un violino e un flauto possono suonare la stessa nota e restare riconoscibili. La differenza si chiama timbro."
    >
      <p>
        Il <TermTooltip term="timbro">timbro</TermTooltip> è la qualità che distingue due suoni con la
        stessa altezza e la stessa intensità. Dipende dalla forma dell’onda, cioè da quali frequenze
        la compongono e in che proporzione.
      </p>
      <p>
        Nella figura 4.1 le quattro forme d’onda classiche dei sintetizzatori suonano tutte il La a 440 Hz.
        La nota è la stessa; cambia la composizione armonica.
      </p>

      <Figure n="4.1" caption={active ? <>{active.name}. {active.description}</> : 'Quattro forme d’onda alla stessa frequenza. Scegline una per ascoltarla.'}>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Forma d’onda">
          {instruments.map((inst) => (
            <button
              key={inst.id}
              onClick={() => playInstrument(inst.id)}
              aria-pressed={activeInstrument === inst.id}
              className={activeInstrument === inst.id ? 'btn' : 'btn-quiet'}
            >
              {inst.name}
            </button>
          ))}
          {isPlaying && <button onClick={stopAll} className="btn-quiet ml-auto">Ferma</button>}
        </div>
        {activeInstrument ? (
          <>
            <canvas ref={canvasRef} className="mt-5 block h-48 w-full rounded bg-muted/40" />
            {oscillatorRef.current && (
              <div className="mt-5">
                <p className="mb-2 text-sm text-muted-foreground">
                  <TermTooltip term="spettro">Spettro</TermTooltip> in tempo reale (FFT): ogni barra è l’intensità di una frequenza.
                </p>
                <Spectrogram
                  audioSource={oscillatorRef.current}
                  fftSize={2048}
                  colorScheme={activeInstrument === 'sine' ? 'blue' : activeInstrument === 'sawtooth' ? 'rainbow' : 'purple'}
                  showFrequencyLabels={true}
                />
              </div>
            )}
          </>
        ) : (
          <div className="mt-5 flex h-48 items-center justify-center rounded bg-muted/40 text-sm text-muted-foreground">
            Nessun suono
          </div>
        )}
      </Figure>

      <h2>Lo spettro</h2>
      <p>
        Lo spettro elenca le frequenze presenti in un suono. La sinusoide contiene solo la{' '}
        <TermTooltip term="fondamentale">fondamentale</TermTooltip>; le altre forme aggiungono{' '}
        <TermTooltip term="armonico">armonici</TermTooltip>, multipli interi della fondamentale,
        ciascuna con le proprie proporzioni.
      </p>

      <Figure n="4.2" caption="Spettro schematico dei primi sei armonici per ciascuna forma d’onda. Si può fare clic per ascoltarla.">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          {instruments.map((inst) => (
            <button key={inst.id} onClick={() => playInstrument(inst.id)} className="text-left" aria-label={`Ascolta: ${inst.name}`}>
              <div className="flex h-16 items-end gap-1 border-b border-border">
                {[1, 2, 3, 4, 5, 6].map((n) => {
                  const h = inst.id === 'sine' ? (n === 1 ? 100 : 0)
                    : inst.id === 'triangle' ? (n % 2 ? 100 / (n * n) : 0)
                    : inst.id === 'square' ? (n % 2 ? 100 / n : 0)
                    : 100 / n;
                  return <div key={n} className="flex-1" style={{ height: `${h}%`, backgroundColor: inst.color }} />;
                })}
              </div>
              <span className="mt-2 block text-sm">{inst.name}</span>
            </button>
          ))}
        </div>
      </Figure>

      <table className="tbl">
        <thead><tr><th>Forma d’onda</th><th>Armonici presenti</th><th>Ampiezze relative</th></tr></thead>
        <tbody>
          <tr><td>Sinusoidale</td><td>solo il 1°</td><td>1</td></tr>
          <tr><td>Triangolare</td><td>dispari: 1°, 3°, 5°…</td><td>1, 1/9, 1/25… (1/n²)</td></tr>
          <tr><td>Quadra</td><td>dispari: 1°, 3°, 5°…</td><td>1, 1/3, 1/5… (1/n)</td></tr>
          <tr><td>Dente di sega</td><td>tutti: 1°, 2°, 3°…</td><td>1, 1/2, 1/3… (1/n)</td></tr>
        </tbody>
      </table>

      <Note>La scomposizione di un suono nelle sue sinusoidi si chiama analisi di Fourier: è l’argomento del modulo 5.</Note>
    </ModuleLayout>
  );
};

export default Module4;