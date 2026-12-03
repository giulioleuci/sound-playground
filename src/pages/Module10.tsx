import { useState, useCallback, useRef, useEffect } from 'react';
import { ModuleLayout } from '@/components/ModuleLayout';
import { Figure, Note } from '@/components/Book';
import { TermTooltip } from '@/components/TermTooltip';
import { Slider } from '@/components/Slider';
import { PlayButton } from '@/components/PlayButton';
import { Spectrogram, Oscilloscope } from '@/components/Spectrogram';
import { getAudioContext } from '@/lib/audioUtils';

const Module10 = () => {
  const [freq1, setFreq1] = useState(440);
  const [freq2, setFreq2] = useState(442);
  const [isPlaying, setIsPlaying] = useState(false);

  const oscillatorsRef = useRef<OscillatorNode[]>([]);
  const gainNodesRef = useRef<GainNode[]>([]);
  const masterGainRef = useRef<GainNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const phaseRef = useRef(0);

  const beatFrequency = Math.abs(freq2 - freq1);

  const stopAll = useCallback(() => {
    oscillatorsRef.current.forEach(osc => {
      try { osc.stop(); } catch {}
    });
    oscillatorsRef.current = [];
    gainNodesRef.current = [];
    setIsPlaying(false);
  }, []);

  const playBoth = useCallback(() => {
    if (isPlaying) {
      stopAll();
      return;
    }

    const ctx = getAudioContext();

    // Create master gain for visualization
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(1, ctx.currentTime);
    masterGain.connect(ctx.destination);
    masterGainRef.current = masterGain;

    // Oscillator 1
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq1, ctx.currentTime);
    gain1.gain.setValueAtTime(0.15, ctx.currentTime);
    osc1.connect(gain1);
    gain1.connect(masterGain);
    osc1.start();

    // Oscillator 2
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq2, ctx.currentTime);
    gain2.gain.setValueAtTime(0.15, ctx.currentTime);
    osc2.connect(gain2);
    gain2.connect(masterGain);
    osc2.start();

    oscillatorsRef.current = [osc1, osc2];
    gainNodesRef.current = [gain1, gain2];
    setIsPlaying(true);
  }, [isPlaying, freq1, freq2, stopAll]);

  // Update frequencies while playing
  useEffect(() => {
    if (isPlaying && oscillatorsRef.current.length === 2) {
      const ctx = getAudioContext();
      oscillatorsRef.current[0].frequency.setValueAtTime(freq1, ctx.currentTime);
      oscillatorsRef.current[1].frequency.setValueAtTime(freq2, ctx.currentTime);
    }
  }, [freq1, freq2, isPlaying]);

  // Draw beat visualization
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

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
      const centerY = height / 2;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Grid line
      ctx.strokeStyle = 'hsl(220 40% 13% / 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(width, centerY);
      ctx.stroke();

      // One second of signal: true envelope |f1-f2|, carrier slowed to 60 Hz so it stays legible
      const amplitude = height / 2.5;
      const df = freq2 - freq1;
      const envelope = (tt: number) => Math.cos(Math.PI * df * tt) * amplitude;
      const time = (x: number) => x / width + phaseRef.current * 0.005;

      ctx.strokeStyle = 'hsl(220 40% 13% / 0.3)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      [1, -1].forEach(sign => {
        ctx.beginPath();
        for (let x = 0; x <= width; x++) {
          const y = centerY + sign * Math.abs(envelope(time(x)));
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
      ctx.setLineDash([]);

      ctx.strokeStyle = '#c47f0c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = 0; x <= width; x++) {
        const tt = time(x);
        const y = centerY + envelope(tt) * Math.sin(2 * Math.PI * 60 * tt);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      if (isPlaying) {
        phaseRef.current += 0.05;
        animationRef.current = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [freq1, freq2, isPlaying]);

  return (
    <ModuleLayout
      moduleNumber={10}
      description="Due suoni di frequenza molto vicina, suonati insieme, producono una pulsazione regolare del volume: il battimento."
    >
      <p>
        Quando due onde hanno <TermTooltip term="frequenza">frequenze</TermTooltip> vicine, per un istante
        sono in fase e si rinforzano, poco dopo sono in opposizione e si cancellano. Il volume sale e scende
        con regolarità: è il <TermTooltip term="battimento">battimento</TermTooltip>. Le pulsazioni al
        secondo sono pari alla differenza tra le due frequenze.
      </p>

      <Figure n="10.1" caption={<>Due sinusoidi a {freq1} e {freq2} Hz. Battimento: |{freq1} − {freq2}| = <strong>{beatFrequency} Hz</strong>, cioè {beatFrequency} pulsazioni al secondo. Il grafico copre un secondo; la linea tratteggiata è l’inviluppo, l’oscillazione interna è rallentata per leggibilità.</>}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider value={freq1} onChange={setFreq1} min={420} max={460} step={1} label="Prima frequenza" unit=" Hz" color="#0f8a9d" />
          <Slider value={freq2} onChange={setFreq2} min={420} max={460} step={1} label="Seconda frequenza" unit=" Hz" color="#4a63a8" />
        </div>
        <canvas ref={canvasRef} className="mt-5 h-32 w-full rounded bg-muted/40" />
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <PlayButton isPlaying={isPlaying} onToggle={playBoth} />
          <span className="ml-2 text-sm text-muted-foreground">Esempi:</span>
          {[1, 4, 10].map(d => (
            <button key={d} onClick={() => { setFreq1(440); setFreq2(440 + d); }} className="btn-quiet !px-3 !py-1">
              {d} Hz
            </button>
          ))}
        </div>
        {isPlaying && masterGainRef.current && (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <p className="mb-2 text-sm text-muted-foreground">Spettro: due picchi vicini, a {freq1} e {freq2} Hz.</p>
              <Spectrogram audioSource={masterGainRef.current as any} fftSize={2048} colorScheme="purple" />
            </div>
            <div>
              <p className="mb-2 text-sm text-muted-foreground">Oscilloscopio: l’ampiezza che pulsa a {beatFrequency} Hz.</p>
              <Oscilloscope audioSource={masterGainRef.current as any} fftSize={2048} />
            </div>
          </div>
        )}
      </Figure>

      <p>
        Con 1 Hz di differenza il battimento è lento, quasi un’onda di volume; a 4 Hz è una pulsazione
        chiara; a 10 Hz diventa un tremolio veloce.
      </p>

      <h2>La formula</h2>
      <p>
        Sommando due onde di frequenza <em>f</em>₁ e <em>f</em>₂ si ottiene un’onda che oscilla alla
        frequenza media (<em>f</em>₁ + <em>f</em>₂)/2, con un’ampiezza che varia con frequenza
        |<em>f</em>₁ − <em>f</em>₂|. È questa ampiezza variabile che si sente pulsare.
      </p>

      <Note>
        Accordando una chitarra o un pianoforte si ascoltano i battimenti tra due corde: quando
        rallentano fino a sparire, le corde sono accordate. Il metodo si usa da secoli.
      </Note>

      <p>
        I battimenti tornano nel modulo 11: rivelano le piccole differenze tra la scala pitagorica e
        quella temperata, dove due note che dovrebbero coincidere non coincidono del tutto.
      </p>
    </ModuleLayout>
  );
};

export default Module10;