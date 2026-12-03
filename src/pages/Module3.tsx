import { useState, useCallback } from 'react';
import { ModuleLayout } from '@/components/ModuleLayout';
import { WaveVisualizer } from '@/components/WaveVisualizer';
import { PlayButton } from '@/components/PlayButton';
import { Slider } from '@/components/Slider';
import { Figure, Note } from '@/components/Book';
import { TermTooltip } from '@/components/TermTooltip';
import { useAudioContext } from '@/hooks/useAudioContext';
import { Oscilloscope } from '@/components/Spectrogram';

const Module3 = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [amplitude, setAmplitudeValue] = useState(50);
  const { startOscillator, stopOscillator, setAmplitude, gainNodeRef } = useAudioContext();
  
  const frequency = 440; // Fixed frequency for this module

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      stopOscillator();
      setIsPlaying(false);
    } else {
      startOscillator(frequency, amplitude / 100 * 0.5);
      setIsPlaying(true);
    }
  }, [isPlaying, amplitude, startOscillator, stopOscillator]);

  const handleAmplitudeChange = useCallback((newAmp: number) => {
    setAmplitudeValue(newAmp);
    if (isPlaying) {
      setAmplitude(newAmp / 100 * 0.5);
    }
  }, [isPlaying, setAmplitude]);

  const getVolumeLabel = () => {
    if (amplitude < 25) return 'Pianissimo';
    if (amplitude < 50) return 'Piano';
    if (amplitude < 75) return 'Forte';
    return 'Fortissimo';
  };

  return (
    <ModuleLayout
      moduleNumber={3}
      description="Un suono è forte o debole a seconda di quanto è grande la vibrazione, non di quanto è veloce."
    >
      <p>
        L’<TermTooltip term="ampiezza">ampiezza</TermTooltip> è lo spostamento massimo dell’onda dalla
        posizione di riposo. Una vibrazione ampia sposta più aria e arriva all’orecchio come un suono forte;
        una vibrazione piccola come un suono piano.
      </p>

      <Figure n="3.1" caption={<>Ampiezza e volume. La nota resta a 440 Hz; cambia solo l’altezza dell’onda. Indicazione dinamica: <em>{getVolumeLabel().toLowerCase()}</em>.</>}>
        <WaveVisualizer frequency={frequency} amplitude={amplitude} isAnimating={isPlaying} waveColor="#cf4a2e" />
        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end">
          <PlayButton isPlaying={isPlaying} onToggle={handleTogglePlay} />
          <div className="flex-1">
            <Slider value={amplitude} onChange={handleAmplitudeChange} min={10} max={100} step={1} label="Ampiezza" unit="%" color="#cf4a2e" />
          </div>
        </div>
        {isPlaying && gainNodeRef.current && (
          <div className="mt-5">
            <p className="mb-2 text-sm text-muted-foreground">Oscilloscopio: il segnale reale in uscita.</p>
            <Oscilloscope audioSource={gainNodeRef.current as any} fftSize={2048} />
          </div>
        )}
      </Figure>

      <p>
        Spostando il cursore il suono cambia di volume ma non di nota. Con il suono acceso compare anche
        l’oscilloscopio, che mostra il segnale reale: la sua altezza segue il cursore.
      </p>

      <Note>
        Frequenza e ampiezza sono indipendenti: si può avere una nota acuta e debole, o grave e forte.
      </Note>

      <Figure n="3.2" caption="La stessa nota a 440 Hz con ampiezza piccola (sinistra) e grande (destra).">
        <div className="grid gap-4 sm:grid-cols-2">
          <WaveVisualizer frequency={440} amplitude={25} isAnimating waveColor="#cf4a2e" showGrid={false} />
          <WaveVisualizer frequency={440} amplitude={80} isAnimating waveColor="#cf4a2e" showGrid={false} />
        </div>
      </Figure>

      <h2>Frequenza e ampiezza a confronto</h2>
      <table className="tbl">
        <thead>
          <tr><th></th><th><TermTooltip term="frequenza">Frequenza</TermTooltip></th><th><TermTooltip term="ampiezza">Ampiezza</TermTooltip></th></tr>
        </thead>
        <tbody>
          <tr><td>Che cos’è</td><td>velocità della vibrazione</td><td>dimensione della vibrazione</td></tr>
          <tr><td>Che cosa cambia</td><td>la nota: grave o acuta</td><td>il volume: piano o forte</td></tr>
          <tr><td>Unità</td><td>hertz (Hz)</td><td>decibel (dB)</td></tr>
        </tbody>
      </table>
    </ModuleLayout>
  );
};

export default Module3;
