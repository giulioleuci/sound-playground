import { useState, useCallback } from 'react';
import { ModuleLayout } from '@/components/ModuleLayout';
import { WaveVisualizer } from '@/components/WaveVisualizer';
import { PlayButton } from '@/components/PlayButton';
import { Slider } from '@/components/Slider';
import { Figure, Note } from '@/components/Book';
import { TermTooltip } from '@/components/TermTooltip';
import { useAudioContext } from '@/hooks/useAudioContext';

const Module2 = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [frequency, setFrequencyValue] = useState(440);
  const [compareMode, setCompareMode] = useState(false);
  const { startOscillator, stopOscillator, setFrequency, playNote } = useAudioContext();

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      stopOscillator();
      setIsPlaying(false);
    } else {
      startOscillator(frequency, 0.25);
      setIsPlaying(true);
    }
  }, [isPlaying, frequency, startOscillator, stopOscillator]);

  const handleFrequencyChange = useCallback((newFreq: number) => {
    setFrequencyValue(newFreq);
    if (isPlaying) {
      setFrequency(newFreq);
    }
  }, [isPlaying, setFrequency]);

  const playComparison = useCallback(() => {
    setCompareMode(true);
    // Play low note
    playNote(220, 0.6, 0.25);
    // Play high note after delay
    setTimeout(() => {
      playNote(440, 0.6, 0.25);
      setTimeout(() => setCompareMode(false), 700);
    }, 700);
  }, [playNote]);

  const getFrequencyLabel = () => {
    if (frequency < 200) return 'Molto grave';
    if (frequency < 350) return 'Grave';
    if (frequency < 500) return 'Medio';
    if (frequency < 700) return 'Acuto';
    return 'Molto acuto';
  };

  return (
    <ModuleLayout
      moduleNumber={2}
      description="Il numero di vibrazioni in un secondo si chiama frequenza. Da questo numero dipende se un suono è grave o acuto."
    >
      <p>
        La <TermTooltip term="frequenza">frequenza</TermTooltip> si misura in{' '}
        <TermTooltip term="Hz">hertz</TermTooltip> (Hz): un hertz è una vibrazione completa al secondo.
        Un suono a 440 Hz vibra 440 volte in un secondo; è il La che gli strumenti usano per accordarsi.
      </p>
      <p>
        L’orecchio traduce la frequenza in <em>altezza</em>: frequenze basse danno suoni gravi,
        frequenze alte suoni acuti.
      </p>

      <Figure n="2.1" caption={<>Frequenza e altezza. Il cursore va da 100 a 880 Hz; a destra, una descrizione a orecchio del registro ({getFrequencyLabel().toLowerCase()}).</>}>
        <WaveVisualizer frequency={frequency} amplitude={60} isAnimating={isPlaying} waveColor={frequency > 500 ? '#4a63a8' : '#0f8a9d'} />
        <div className="mt-5 space-y-5">
          <Slider value={frequency} onChange={handleFrequencyChange} min={100} max={880} step={1} label="Frequenza" unit=" Hz" color={frequency > 500 ? '#4a63a8' : '#0f8a9d'} />
          <div className="flex flex-wrap items-center gap-3">
            <PlayButton isPlaying={isPlaying} onToggle={handleTogglePlay} />
            <button onClick={playComparison} disabled={compareMode} className="btn-quiet">
              {compareMode ? 'In ascolto…' : 'Confronta 220 e 440 Hz'}
            </button>
            <span className="ml-auto text-sm text-muted-foreground">{getFrequencyLabel()}</span>
          </div>
        </div>
      </Figure>

      <p>
        Il pulsante di confronto suona prima 220 Hz e poi 440 Hz. Le due onde qui sotto mostrano la
        differenza: a 440 Hz, nello stesso tempo, entrano il doppio dei cicli e l’onda appare più fitta.
      </p>

      <Figure n="2.2" caption="A sinistra 220 Hz, a destra 440 Hz, alla stessa scala temporale.">
        <div className="grid gap-4 sm:grid-cols-2">
          <WaveVisualizer frequency={220} amplitude={50} isAnimating={isPlaying && frequency < 300} waveColor="#0f8a9d" />
          <WaveVisualizer frequency={440} amplitude={50} isAnimating={isPlaying && frequency >= 300} waveColor="#4a63a8" />
        </div>
      </Figure>

      <Note>
        Il rapporto 2:1 si chiama <TermTooltip term="ottava">ottava</TermTooltip>: le due note suonano
        simili pur essendo una più acuta. Ne parla il modulo 6.
      </Note>

      <p>
        440 Hz è esattamente il doppio di 220 Hz. Questo rapporto ha un ruolo particolare nella musica,
        e tornerà più avanti.
      </p>
    </ModuleLayout>
  );
};

export default Module2;
