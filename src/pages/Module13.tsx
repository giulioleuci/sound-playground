/**
 * Modulo 13: Inviluppo ADSR
 * Attack, Decay, Sustain, Release - Controllo dinamica temporale del suono
 */

import { useState, useCallback, useRef } from 'react';
import { ModuleLayout } from '@/components/ModuleLayout';
import { Figure, Note } from '@/components/Book';
import { Slider } from '@/components/Slider';
import { getAudioContext } from '@/lib/audioUtils';
import { useCanvas } from '@/hooks/useCanvas';
import { clearCanvas } from '@/lib/canvasUtils';
import { PresetManager } from '@/components/PresetManager';
import { TermTooltip } from '@/components/TermTooltip';
import { Play } from 'lucide-react';
import { Oscilloscope } from '@/components/Spectrogram';

interface ADSRParams {
  attack: number; // seconds
  decay: number; // seconds
  sustain: number; // 0-1
  release: number; // seconds
}

const PRESETS: Record<string, ADSRParams> = {
  piano: { attack: 0.01, decay: 0.3, sustain: 0.4, release: 0.5 },
  organ: { attack: 0.1, decay: 0.0, sustain: 1.0, release: 0.1 },
  strings: { attack: 0.4, decay: 0.2, sustain: 0.7, release: 0.8 },
  pluck: { attack: 0.001, decay: 0.3, sustain: 0.0, release: 0.1 },
  pad: { attack: 1.0, decay: 0.5, sustain: 0.8, release: 2.0 },
  brass: { attack: 0.1, decay: 0.1, sustain: 0.9, release: 0.3 },
};

const PRESET_NAMES: Record<string, string> = {
  piano: 'Pianoforte',
  organ: 'Organo',
  strings: 'Archi',
  pluck: 'Pizzicato',
  pad: 'Pad',
  brass: 'Ottoni',
};

export default function Module13() {
  const [attack, setAttack] = useState(0.01);
  const [decay, setDecay] = useState(0.3);
  const [sustain, setSustain] = useState(0.7);
  const [release, setRelease] = useState(0.5);
  const [frequency, setFrequency] = useState(440);
  const [isPlaying, setIsPlaying] = useState(false);
  const noteStartTimeRef = useRef<number>(0);
  const activeGainRef = useRef<GainNode | null>(null);

  // Visualizza ADSR envelope
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      clearCanvas(ctx, width, height);

      const padding = 40;
      const graphWidth = width - 2 * padding;
      const graphHeight = height - 2 * padding;

      // Draw axes
      ctx.strokeStyle = '#666';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padding, padding);
      ctx.lineTo(padding, height - padding);
      ctx.lineTo(width - padding, height - padding);
      ctx.stroke();

      // Labels
      ctx.fillStyle = '#666';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Tempo', width / 2, height - 10);
      ctx.save();
      ctx.translate(15, height / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('Ampiezza', 0, 0);
      ctx.restore();

      // Calculate time points
      const totalTime = attack + decay + 0.5 + release; // 0.5s for sustain display
      const attackEnd = padding + (attack / totalTime) * graphWidth;
      const decayEnd = attackEnd + (decay / totalTime) * graphWidth;
      const sustainEnd = decayEnd + (0.5 / totalTime) * graphWidth;
      const releaseEnd = sustainEnd + (release / totalTime) * graphWidth;

      const baseline = height - padding;
      const peak = padding;
      const sustainLevel = baseline - sustain * (baseline - peak);

      // Draw ADSR curve
      ctx.strokeStyle = '#4a63a8';
      ctx.fillStyle = 'rgba(15, 138, 157, 0.1)';
      ctx.lineWidth = 3;

      ctx.beginPath();
      ctx.moveTo(padding, baseline);

      // Attack
      ctx.lineTo(attackEnd, peak);

      // Decay
      ctx.lineTo(decayEnd, sustainLevel);

      // Sustain
      ctx.lineTo(sustainEnd, sustainLevel);

      // Release
      ctx.lineTo(releaseEnd, baseline);

      ctx.stroke();

      // Fill area
      ctx.lineTo(releaseEnd, baseline);
      ctx.lineTo(padding, baseline);
      ctx.closePath();
      ctx.fill();

      // Draw phase labels
      ctx.fillStyle = '#4a63a8';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';

      const labelY = peak - 15;
      if (attack > 0.05) {
        ctx.fillText('A', (padding + attackEnd) / 2, labelY);
      }
      if (decay > 0.05) {
        ctx.fillText('D', (attackEnd + decayEnd) / 2, labelY);
      }
      ctx.fillText('S', (decayEnd + sustainEnd) / 2, labelY);
      if (release > 0.05) {
        ctx.fillText('R', (sustainEnd + releaseEnd) / 2, labelY);
      }

      // Draw vertical phase separators
      ctx.strokeStyle = 'rgba(15, 138, 157, 0.3)';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);

      [attackEnd, decayEnd, sustainEnd].forEach(x => {
        ctx.beginPath();
        ctx.moveTo(x, peak);
        ctx.lineTo(x, baseline);
        ctx.stroke();
      });

      ctx.setLineDash([]);
    },
    [attack, decay, sustain, release]
  );

  const { canvasRef } = useCanvas({ draw, animate: false });

  const handlePlayNote = useCallback(() => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.frequency.value = frequency;
      osc.type = 'sine';

      // ADSR envelope
      gain.gain.setValueAtTime(0, now);
      // Attack
      gain.gain.linearRampToValueAtTime(1, now + attack);
      // Decay
      gain.gain.linearRampToValueAtTime(sustain, now + attack + decay);
      // Sustain (hold for 1 second)
      gain.gain.setValueAtTime(sustain, now + attack + decay + 1);
      // Release
      gain.gain.linearRampToValueAtTime(0, now + attack + decay + 1 + release);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + attack + decay + 1 + release);

      // Save gain reference for visualization
      activeGainRef.current = gain;

      setIsPlaying(true);
      noteStartTimeRef.current = now;

      setTimeout(() => {
        setIsPlaying(false);
        activeGainRef.current = null;
      }, (attack + decay + 1 + release) * 1000);
    } catch (error) {
      console.error('Errore riproduzione nota:', error);
    }
  }, [attack, decay, sustain, release, frequency]);

  const loadPreset = useCallback((presetName: string) => {
    const preset = PRESETS[presetName];
    if (preset) {
      setAttack(preset.attack);
      setDecay(preset.decay);
      setSustain(preset.sustain);
      setRelease(preset.release);
    }
  }, []);

  const handleLoadCustomPreset = useCallback((parameters: Record<string, any>) => {
    if (parameters.attack !== undefined) setAttack(parameters.attack);
    if (parameters.decay !== undefined) setDecay(parameters.decay);
    if (parameters.sustain !== undefined) setSustain(parameters.sustain);
    if (parameters.release !== undefined) setRelease(parameters.release);
    if (parameters.frequency !== undefined) setFrequency(parameters.frequency);
  }, []);

  return (
    <ModuleLayout
      moduleNumber={13}
      description="Una nota non ha un volume fisso: cresce, cala, si stabilizza e si spegne. Questo andamento si descrive con quattro parametri, ADSR."
    >
      <p>
        L’<TermTooltip term="ADSR">inviluppo ADSR</TermTooltip> descrive come l’
        <TermTooltip term="ampiezza">ampiezza</TermTooltip> di un suono cambia nel tempo, in quattro fasi:
      </p>
      <ul>
        <li><strong>Attack</strong>: il tempo per arrivare al volume massimo;</li>
        <li><strong>Decay</strong>: il tempo per scendere al livello di sustain;</li>
        <li><strong>Sustain</strong>: il livello che resta finché la nota è tenuta;</li>
        <li><strong>Release</strong>: il tempo per tornare al silenzio dopo il rilascio.</li>
      </ul>

      <Figure n="13.1" caption="L’inviluppo come grafico ampiezza–tempo. Nel suono di prova la fase di sustain dura un secondo.">
        <canvas ref={canvasRef} className="h-64 w-full rounded bg-muted/40" />
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Slider value={attack} onChange={setAttack} min={0.001} max={2} step={0.001} label={`Attack: ${attack.toFixed(3)} s`} showValue={false} />
          <Slider value={decay} onChange={setDecay} min={0} max={2} step={0.01} label={`Decay: ${decay.toFixed(2)} s`} showValue={false} />
          <Slider value={sustain} onChange={setSustain} min={0} max={1} step={0.01} label={`Sustain: ${(sustain * 100).toFixed(0)}%`} showValue={false} />
          <Slider value={release} onChange={setRelease} min={0.01} max={3} step={0.01} label={`Release: ${release.toFixed(2)} s`} showValue={false} />
        </div>
        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end">
          <button onClick={handlePlayNote} disabled={isPlaying} className="btn min-w-[7.5rem]">
            <Play size={14} fill="currentColor" /> {isPlaying ? 'In corso…' : 'Suona la nota'}
          </button>
          <div className="flex-1">
            <Slider value={frequency} onChange={setFrequency} min={130.81} max={1046.5} step={0.1} label="Frequenza" unit=" Hz" />
          </div>
        </div>
        {isPlaying && activeGainRef.current && (
          <div className="mt-5">
            <p className="mb-2 text-sm text-muted-foreground">Oscilloscopio: l’ampiezza segue le fasi A, D, S, R.</p>
            <Oscilloscope audioSource={activeGainRef.current as any} fftSize={2048} />
          </div>
        )}
      </Figure>

      <h2>Inviluppi tipici</h2>
      <p>
        Ogni strumento ha un inviluppo caratteristico. Un pianoforte attacca subito e poi cala; un organo
        resta pieno finché il tasto è premuto; gli archi crescono lentamente. I valori qui sotto sono
        approssimazioni; facendo clic su una riga si caricano nella figura 13.1.
      </p>
      <table className="tbl w-full">
        <thead><tr><th>Suono</th><th>Attack</th><th>Decay</th><th>Sustain</th><th>Release</th></tr></thead>
        <tbody>
          {Object.entries(PRESETS).map(([name, p]) => (
            <tr key={name} onClick={() => loadPreset(name)} className="cursor-pointer hover:bg-muted/50">
              <td><button className="text-accent underline-offset-2 hover:underline">{PRESET_NAMES[name]}</button></td>
              <td>{p.attack} s</td>
              <td>{p.decay} s</td>
              <td>{Math.round(p.sustain * 100)}%</td>
              <td>{p.release} s</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Note>
        «Pad» è un termine dei sintetizzatori: un suono di sottofondo con attacco e rilascio molto lenti.
      </Note>

      <h2>Configurazioni salvate</h2>
      <PresetManager moduleNumber={13} currentParameters={{ attack, decay, sustain, release, frequency }} onLoadPreset={handleLoadCustomPreset} />
    </ModuleLayout>
  );
}
