import { useState, useCallback, useRef, useEffect } from 'react';
import { ModuleLayout } from '@/components/ModuleLayout';
import { Figure, Note } from '@/components/Book';
import { TermTooltip } from '@/components/TermTooltip';
import { Slider } from '@/components/Slider';
import { PlayButton } from '@/components/PlayButton';

// Pan flute notes with their ratios
const panFluteNotes = [
  { name: 'Do', ratio: 1, lengthPercent: 100 },
  { name: 'Re', ratio: 9/8, lengthPercent: 100 / (9/8) },
  { name: 'Mi', ratio: 81/64, lengthPercent: 100 / (81/64) },
  { name: 'Fa', ratio: 4/3, lengthPercent: 100 / (4/3) },
  { name: 'Sol', ratio: 3/2, lengthPercent: 100 / (3/2) },
  { name: 'La', ratio: 27/16, lengthPercent: 100 / (27/16) },
  { name: 'Si', ratio: 243/128, lengthPercent: 100 / (243/128) },
  { name: 'Do₂', ratio: 2, lengthPercent: 50 },
];

const Module9 = () => {
  const [stringLength, setStringLength] = useState(100);
  const [selectedPipe, setSelectedPipe] = useState<number | null>(null);
  const [isPlayingString, setIsPlayingString] = useState(false);
  const [isPlayingPipe, setIsPlayingPipe] = useState(false);
  const [playingPipeIndex, setPlayingPipeIndex] = useState<number | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);

  const baseFreq = 220; // Base frequency at 100% length

  const stopSound = useCallback(() => {
    if (oscillatorRef.current) {
      oscillatorRef.current.stop();
      oscillatorRef.current = null;
    }
    setIsPlayingString(false);
    setIsPlayingPipe(false);
  }, []);

  const playString = useCallback(() => {
    if (isPlayingString) {
      stopSound();
      return;
    }

    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;

    // Frequency is inversely proportional to length
    const freq = baseFreq * (100 / stringLength);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle'; // Sounds more like a string
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    oscillatorRef.current = osc;
    setIsPlayingString(true);
    setIsPlayingPipe(false);
  }, [isPlayingString, stringLength, stopSound]);

  const playPipe = useCallback((pipeIndex: number) => {
    stopSound();
    
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;

    const note = panFluteNotes[pipeIndex];
    const freq = baseFreq * note.ratio;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine'; // Pure tone like a flute
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    oscillatorRef.current = osc;
    setIsPlayingPipe(true);
    setPlayingPipeIndex(pipeIndex);
    setSelectedPipe(pipeIndex);

    // Stop after 1 second
    setTimeout(() => {
      try { osc.stop(); } catch {}
      setIsPlayingPipe(false);
      setPlayingPipeIndex(null);
    }, 1000);
  }, [stopSound]);

  const playPanFluteScale = useCallback(() => {
    panFluteNotes.forEach((_, i) => {
      setTimeout(() => playPipe(i), i * 400);
    });
  }, [playPipe]);

  // Update frequency while playing string
  useEffect(() => {
    if (isPlayingString && oscillatorRef.current && audioContextRef.current) {
      const freq = baseFreq * (100 / stringLength);
      oscillatorRef.current.frequency.setValueAtTime(freq, audioContextRef.current.currentTime);
    }
  }, [stringLength, isPlayingString]);

  // Calculate ratios for display
  const stringRatio = (100 / stringLength).toFixed(2);
  const stringFreq = (baseFreq * (100 / stringLength)).toFixed(0);

  return (
    <ModuleLayout
      moduleNumber={9}
      description="Una corda di chitarra e una canna di flauto seguono la stessa regola: più sono corte, più il suono è acuto."
    >
      <p>
        Accorciando una corda tesa la sua frequenza aumenta. La relazione è di proporzionalità inversa:
        a metà lunghezza la frequenza raddoppia e il suono sale di un’<TermTooltip term="ottava">ottava</TermTooltip>.
      </p>

      <Figure n="9.1" caption={<>Una corda tra due ponticelli. Al 100% della lunghezza suona a 220 Hz; ora è al {stringLength}%, con rapporto {stringRatio} e frequenza {stringFreq} Hz.</>}>
        <div className="relative flex h-16 items-center" aria-hidden>
          <div className="absolute left-0 h-12 w-2 rounded-sm bg-primary" />
          <div className="ml-2 h-0.5 bg-accent transition-all duration-300" style={{ width: `calc(${stringLength}% - 1rem)` }} />
          <div className="absolute h-12 w-2 rounded-sm bg-primary transition-all duration-300" style={{ left: `calc(${stringLength}% - 0.5rem)` }} />
        </div>
        <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-end">
          <PlayButton isPlaying={isPlayingString} onToggle={playString} />
          <div className="flex-1">
            <Slider value={stringLength} onChange={setStringLength} min={50} max={100} step={1} label="Lunghezza della corda" unit="%" color="#3f8a4f" />
          </div>
        </div>
      </Figure>

      <p>
        Con il suono acceso, portando il cursore da 100 a 50 si sente la nota salire fino all’ottava.
        Nelle colonne d’aria vale la stessa legge: una canna più corta suona più acuta. Il flauto di Pan
        è una fila di canne tagliate secondo i rapporti della scala.
      </p>

      <Figure n="9.2" caption={selectedPipe !== null
        ? <>Flauto di Pan. {panFluteNotes[selectedPipe].name}: lunghezza {panFluteNotes[selectedPipe].lengthPercent.toFixed(1)}%, rapporto di frequenza {panFluteNotes[selectedPipe].ratio.toFixed(3)}.</>
        : 'Flauto di Pan con le otto note della scala pitagorica di Do. L’altezza di ogni canna è proporzionale alla sua lunghezza; si può fare clic per ascoltarla.'}>
        <div className="flex h-40 items-end justify-center gap-2">
          {panFluteNotes.map((note, i) => (
            <button
              key={i}
              onClick={() => playPipe(i)}
              aria-label={`Canna ${note.name}`}
              className={`w-9 rounded-t-sm transition-colors ${playingPipeIndex === i || selectedPipe === i ? 'bg-accent' : 'bg-primary/70 hover:bg-primary'}`}
              style={{ height: `${note.lengthPercent}%` }}
            />
          ))}
        </div>
        <div className="mt-1 flex justify-center gap-2 text-xs">
          {panFluteNotes.map((note, i) => <span key={i} className="w-9 text-center">{note.name}</span>)}
        </div>
        <div className="mt-4">
          <button onClick={playPanFluteScale} className="btn">Suona la scala</button>
        </div>
      </Figure>

      <h2>Le frazioni della musica</h2>
      <p>
        Siccome frequenza e lunghezza sono inversamente proporzionali, ogni intervallo corrisponde
        a una frazione della corda.
      </p>
      <table className="tbl">
        <thead><tr><th>Lunghezza</th><th>Frequenza</th><th>Intervallo</th></tr></thead>
        <tbody>
          <tr><td>1/2</td><td>× 2</td><td>ottava</td></tr>
          <tr><td>2/3</td><td>× 3/2</td><td>quinta</td></tr>
          <tr><td>3/4</td><td>× 4/3</td><td>quarta</td></tr>
        </tbody>
      </table>
      <Note>
        La tradizione attribuisce a Pitagora, circa 2500 anni fa, la scoperta di questi rapporti con il
        monocordo: una sola corda tesa, premuta a metà, a 2/3, a 3/4.
      </Note>
      <p>
        Sia la corda sia la canna vibrano per <TermTooltip term="risonanza">risonanza</TermTooltip>,
        e le stesse frazioni producono le stesse note in strumenti molto diversi.
      </p>
    </ModuleLayout>
  );
};

export default Module9;