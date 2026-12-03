import { useState, useCallback } from 'react';
import { ModuleLayout } from '@/components/ModuleLayout';
import { WaveVisualizer } from '@/components/WaveVisualizer';
import { PlayButton } from '@/components/PlayButton';
import { Slider } from '@/components/Slider';
import { Figure, Note } from '@/components/Book';
import { TermTooltip } from '@/components/TermTooltip';
import { useAudioContext } from '@/hooks/useAudioContext';

const Module1 = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const { startOscillator, stopOscillator, setFrequency } = useAudioContext();
  
  const baseFrequency = 220; // A3
  const currentFrequency = baseFrequency * speed;

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      stopOscillator();
      setIsPlaying(false);
    } else {
      startOscillator(currentFrequency, 0.25);
      setIsPlaying(true);
    }
  }, [isPlaying, currentFrequency, startOscillator, stopOscillator]);

  const handleSpeedChange = useCallback((newSpeed: number) => {
    setSpeed(newSpeed);
    if (isPlaying) {
      setFrequency(baseFrequency * newSpeed);
    }
  }, [isPlaying, setFrequency]);

  return (
    <ModuleLayout
      moduleNumber={1}
      description="Ogni suono nasce da qualcosa che vibra. Questo modulo collega il movimento di un oggetto a quello che arriva all’orecchio."
    >
      <p>
        Una corda pizzicata, la membrana di un tamburo, le corde vocali: in tutti questi casi
        qualcosa si muove avanti e indietro molto in fretta. Questo movimento si chiama{' '}
        <TermTooltip term="frequenza">vibrazione</TermTooltip>, ed è l’origine di ogni suono.
      </p>
      <p>
        L’oggetto che vibra spinge l’aria vicina, che a sua volta spinge quella più lontana.
        La perturbazione si propaga come un’onda sull’acqua, finché raggiunge l’orecchio,
        che la trasforma in suono.
      </p>

      <Figure n="1.1" caption="Un’onda sonora. L’altoparlante vibra con la velocità scelta dal cursore; la curva ne mostra l’andamento.">
        <WaveVisualizer frequency={currentFrequency} amplitude={60} isAnimating={isPlaying} speed={speed} />
        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end">
          <PlayButton isPlaying={isPlaying} onToggle={handleTogglePlay} />
          <div className="flex-1">
            <Slider value={speed} onChange={handleSpeedChange} min={0.5} max={2} step={0.1} label="Velocità della vibrazione" unit="×" />
          </div>
        </div>
      </Figure>

      <p>
        Con il suono acceso, sposta il cursore. Quando la vibrazione accelera le creste dell’onda
        si avvicinano e il suono diventa più acuto; quando rallenta si allontanano e il suono diventa più grave.
      </p>

      <Note>
        Il numero di vibrazioni al secondo si chiama <TermTooltip term="frequenza">frequenza</TermTooltip>.
        Il modulo 2 la misura in hertz.
      </Note>
    </ModuleLayout>
  );
};

export default Module1;
