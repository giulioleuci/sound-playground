/**
 * Modulo 12: Sintesi Additiva
 * Creare timbri complessi sommando armonici (drawbars tipo organo Hammond)
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { ModuleLayout } from '@/components/ModuleLayout';
import { Figure, Note } from '@/components/Book';
import { PlayButton } from '@/components/PlayButton';
import { Slider } from '@/components/Slider';
import { getAudioContext, stopOscillator, type OscillatorNodes } from '@/lib/audioUtils';
import { useCanvas } from '@/hooks/useCanvas';
import { clearCanvas, drawSineWave } from '@/lib/canvasUtils';
import { PresetManager } from '@/components/PresetManager';
import { TermTooltip } from '@/components/TermTooltip';
import { Spectrogram } from '@/components/Spectrogram';

interface Harmonic {
  number: number;
  label: string;
  level: number;
}

const HAMMOND_DRAWBARS: Harmonic[] = [
  { number: 0.5, label: 'Sub (16\')', level: 0 },
  { number: 1, label: 'Fond. (8\')', level: 8 },
  { number: 2, label: '2° (4\')', level: 0 },
  { number: 3, label: '3° (2 2/3\')', level: 0 },
  { number: 4, label: '4° (2\')', level: 0 },
  { number: 5, label: '5° (1 3/5\')', level: 0 },
  { number: 6, label: '6° (1 1/3\')', level: 0 },
  { number: 8, label: '8° (1\')', level: 0 },
];

export default function Module12() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [baseFrequency, setBaseFrequency] = useState(261.63); // C4
  const [harmonics, setHarmonics] = useState<Harmonic[]>(HAMMOND_DRAWBARS);
  const oscillatorsRef = useRef<OscillatorNodes[]>([]);
  const masterGainRef = useRef<GainNode | null>(null);

  // Visualizzazione forma d'onda composita
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      clearCanvas(ctx, width, height);

      const centerY = height / 2;

      // Draw center line
      ctx.strokeStyle = 'rgba(100, 100, 100, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(width, centerY);
      ctx.stroke();

      // Draw composite waveform
      ctx.strokeStyle = '#4a63a8';
      ctx.lineWidth = 2;

      ctx.beginPath();

      for (let x = 0; x <= width; x++) {
        let y = centerY;

        // Sum all harmonics
        harmonics.forEach(harmonic => {
          if (harmonic.level > 0) {
            const amplitude = (harmonic.level / 8) * 0.15 * height;
            const frequency = harmonic.number;
            const phase = (x / width) * Math.PI * 8 * frequency;
            y += Math.sin(phase) * amplitude;
          }
        });

        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      ctx.stroke();
    },
    [harmonics]
  );

  const { canvasRef } = useCanvas({ draw, animate: false });

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      // Stop all oscillators
      oscillatorsRef.current.forEach(nodes => stopOscillator(nodes));
      oscillatorsRef.current = [];
      masterGainRef.current = null;
      setIsPlaying(false);
    } else {
      // Start oscillators for each active harmonic
      try {
        const ctx = getAudioContext();
        const newOscillators: OscillatorNodes[] = [];

        // Create master gain for visualization
        const masterGain = ctx.createGain();
        masterGain.gain.value = 1;
        masterGain.connect(ctx.destination);
        masterGainRef.current = masterGain;

        harmonics.forEach(harmonic => {
          if (harmonic.level > 0) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.value = baseFrequency * harmonic.number;
            gain.gain.value = (harmonic.level / 8) * 0.2; // Max 0.2 per armonico

            osc.connect(gain);
            gain.connect(masterGain);
            osc.start();

            newOscillators.push({ oscillator: osc, gainNode: gain });
          }
        });

        oscillatorsRef.current = newOscillators;
        setIsPlaying(true);
      } catch (error) {
        console.error('Errore avvio sintesi:', error);
      }
    }
  }, [isPlaying, harmonics, baseFrequency]);

  const handleHarmonicChange = useCallback((index: number, newLevel: number) => {
    setHarmonics(prev => prev.map((h, i) => (i === index ? { ...h, level: newLevel } : h)));
  }, []);

  // Update oscillators in real-time when playing
  useEffect(() => {
    if (!isPlaying) return;

    // Stop and restart with new settings
    oscillatorsRef.current.forEach(nodes => stopOscillator(nodes));

    try {
      const ctx = getAudioContext();
      const newOscillators: OscillatorNodes[] = [];

      // Create/reuse master gain
      if (!masterGainRef.current) {
        const masterGain = ctx.createGain();
        masterGain.gain.value = 1;
        masterGain.connect(ctx.destination);
        masterGainRef.current = masterGain;
      }

      harmonics.forEach(harmonic => {
        if (harmonic.level > 0) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.value = baseFrequency * harmonic.number;
          gain.gain.value = (harmonic.level / 8) * 0.2;

          osc.connect(gain);
          gain.connect(masterGainRef.current!);
          osc.start();

          newOscillators.push({ oscillator: osc, gainNode: gain });
        }
      });

      oscillatorsRef.current = newOscillators;
    } catch (error) {
      console.error('Errore aggiornamento sintesi:', error);
    }
  }, [harmonics, baseFrequency, isPlaying]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      oscillatorsRef.current.forEach(nodes => stopOscillator(nodes));
    };
  }, []);

  const handleLoadPreset = useCallback((parameters: Record<string, any>) => {
    if (parameters.baseFrequency) setBaseFrequency(parameters.baseFrequency);
    if (parameters.harmonics) setHarmonics(parameters.harmonics);
  }, []);

  return (
    <ModuleLayout
      moduleNumber={12}
      description="La sintesi additiva costruisce un suono sommando sinusoidi. È lo stesso principio dell’organo Hammond e della serie di Fourier."
    >
      <p>
        Nel modulo 5 gli armonici si potevano solo accendere o spegnere. Qui ognuno ha un volume
        regolabile da 0 a 8, come le <em>drawbar</em> dell’organo Hammond: aste che si estraggono per
        aggiungere un armonico al suono. Ogni <TermTooltip term="armonico">armonico</TermTooltip> pesa
        sul <TermTooltip term="timbro">timbro</TermTooltip> finale in proporzione al suo livello.
      </p>
      <Note>
        Le misure in piedi (16′, 8′, 4′…) vengono dalle canne d’organo: 8′ è la fondamentale,
        4′ l’ottava sopra, 16′ l’ottava sotto.
      </Note>

      <Figure n="12.1" caption="Sintesi additiva a otto drawbar. In alto la forma d’onda risultante; in basso il livello di ciascun armonico, con il multiplo della fondamentale.">
        <canvas ref={canvasRef} className="h-48 w-full rounded bg-muted/40" />
        <div className="mt-5 grid grid-cols-4 gap-4 sm:grid-cols-8">
          {harmonics.map((harmonic, index) => (
            <label key={index} className="flex flex-col items-center gap-2 text-center text-xs">
              <span className="font-semibold">{harmonic.label}</span>
              <input
                type="range"
                min={0}
                max={8}
                step={1}
                value={harmonic.level}
                onChange={e => handleHarmonicChange(index, parseInt(e.target.value))}
                className="h-28 w-4"
                style={{ writingMode: 'vertical-lr', direction: 'rtl' }}
              />
              <span className="text-sm font-semibold tabular-nums">{harmonic.level}</span>
              <span className="text-muted-foreground">{harmonic.number}×</span>
            </label>
          ))}
        </div>
        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end">
          <PlayButton isPlaying={isPlaying} onToggle={handleTogglePlay} />
          <div className="flex-1">
            <Slider value={baseFrequency} onChange={setBaseFrequency} min={130.81} max={523.25} step={0.1} label="Fondamentale (Do₂–Do₄)" unit=" Hz" />
          </div>
        </div>
        {isPlaying && masterGainRef.current && (
          <div className="mt-5">
            <p className="mb-2 text-sm text-muted-foreground">Spettro: un picco per ogni drawbar attiva.</p>
            <Spectrogram audioSource={masterGainRef.current as any} fftSize={2048} colorScheme="purple" />
          </div>
        )}
      </Figure>

      <h2>Combinazioni da provare</h2>
      <ul>
        <li>Solo la fondamentale (8′) e il 2° armonico: un suono vicino al flauto.</li>
        <li>Fondamentale con 3° e 5° armonico, cioè armonici dispari: un suono vicino al clarinetto.</li>
        <li>Armonici pari e dispari bilanciati: un timbro simile agli archi.</li>
        <li>La sub-ottava (16′) aggiunge corpo nel registro grave.</li>
      </ul>

      <h2>Configurazioni salvate</h2>
      <p>Una combinazione di drawbar e fondamentale si può salvare nel browser e ricaricare più tardi.</p>
      <PresetManager moduleNumber={12} currentParameters={{ baseFrequency, harmonics }} onLoadPreset={handleLoadPreset} />
    </ModuleLayout>
  );
}
