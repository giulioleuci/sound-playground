/**
 * Modulo 14: Psicoacustica
 * Illusioni audio e percezione del suono
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { ModuleLayout } from '@/components/ModuleLayout';
import { Figure, Note } from '@/components/Book';
import { PlayButton } from '@/components/PlayButton';
import { getAudioContext, stopOscillator, type OscillatorNodes } from '@/lib/audioUtils';
import { TermTooltip } from '@/components/TermTooltip';
import { Spectrogram } from '@/components/Spectrogram';

export default function Module14() {
  const [shepardPlaying, setShepardPlaying] = useState(false);
  const [missingFundPlaying, setMissingFundPlaying] = useState(false);
  const [maskingPlaying, setMaskingPlaying] = useState(false);
  const [phantomPlaying, setPhantomPlaying] = useState(false);
  const [tritonePlaying, setTritonePlaying] = useState(false);
  const shepardOscillatorsRef = useRef<OscillatorNodes[]>([]);
  const missingFundOscillatorsRef = useRef<OscillatorNodes[]>([]);
  const maskingOscillatorsRef = useRef<OscillatorNodes[]>([]);
  const phantomOscillatorsRef = useRef<OscillatorNodes[]>([]);
  const tritoneOscillatorsRef = useRef<OscillatorNodes[]>([]);
  const shepardMasterGainRef = useRef<GainNode | null>(null);
  const missingFundMasterGainRef = useRef<GainNode | null>(null);
  const shepardIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const tritoneIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Shepard Tone - scala infinita che sale
  const handleShepardTone = useCallback(() => {
    if (shepardPlaying) {
      // Stop
      shepardOscillatorsRef.current.forEach(nodes => stopOscillator(nodes));
      shepardOscillatorsRef.current = [];
      shepardMasterGainRef.current = null;
      if (shepardIntervalRef.current) {
        clearInterval(shepardIntervalRef.current);
        shepardIntervalRef.current = null;
      }
      setShepardPlaying(false);
    } else {
      // Start
      try {
        const ctx = getAudioContext();
        let baseFreq = 220; // A3

        // Create master gain for visualization
        const masterGain = ctx.createGain();
        masterGain.gain.value = 1;
        masterGain.connect(ctx.destination);
        shepardMasterGainRef.current = masterGain;

        const playShepardStep = () => {
          // Stop previous
          shepardOscillatorsRef.current.forEach(nodes => stopOscillator(nodes));
          shepardOscillatorsRef.current = [];

          // Play 5 ottave simultaneamente con ampiezza gaussiana
          const octaves = [0, 1, 2, 3, 4];
          const newOscillators: OscillatorNodes[] = [];

          octaves.forEach(octave => {
            const freq = baseFreq * Math.pow(2, octave);
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.value = freq;

            // Gaussian envelope - ottave centrali più forti
            const center = 2; // ottava centrale
            const sigma = 1.2;
            const amplitude = Math.exp(-Math.pow(octave - center, 2) / (2 * sigma * sigma)) * 0.15;

            gain.gain.value = amplitude;

            osc.connect(gain);
            gain.connect(masterGain);
            osc.start();

            newOscillators.push({ oscillator: osc, gainNode: gain });
          });

          shepardOscillatorsRef.current = newOscillators;

          // Increase base frequency (salendo la scala)
          baseFreq *= Math.pow(2, 1 / 12); // semitono

          // Reset quando troppo alto (crea l'illusione di continuità)
          if (baseFreq > 440) {
            baseFreq = 220;
          }
        };

        // Start loop
        playShepardStep();
        shepardIntervalRef.current = setInterval(playShepardStep, 500);
        setShepardPlaying(true);
      } catch (error) {
        console.error('Errore Shepard Tone:', error);
      }
    }
  }, [shepardPlaying]);

  // Missing Fundamental - percezione della fondamentale assente
  const handleMissingFundamental = useCallback(() => {
    if (missingFundPlaying) {
      // Stop
      missingFundOscillatorsRef.current.forEach(nodes => stopOscillator(nodes));
      missingFundOscillatorsRef.current = [];
      missingFundMasterGainRef.current = null;
      setMissingFundPlaying(false);
    } else {
      // Start - play harmonics WITHOUT fundamental
      try {
        const ctx = getAudioContext();
        const fundamental = 200; // Hz
        const harmonics = [2, 3, 4, 5, 6]; // Armonici senza la fondamentale!

        // Create master gain for visualization
        const masterGain = ctx.createGain();
        masterGain.gain.value = 1;
        masterGain.connect(ctx.destination);
        missingFundMasterGainRef.current = masterGain;

        const newOscillators: OscillatorNodes[] = [];

        harmonics.forEach(n => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.value = fundamental * n;
          gain.gain.value = 0.15;

          osc.connect(gain);
          gain.connect(masterGain);
          osc.start();

          newOscillators.push({ oscillator: osc, gainNode: gain });
        });

        missingFundOscillatorsRef.current = newOscillators;
        setMissingFundPlaying(true);
      } catch (error) {
        console.error('Errore Missing Fundamental:', error);
      }
    }
  }, [missingFundPlaying]);

  // Mascheramento (Masking) - un suono forte nasconde suoni deboli
  const handleMasking = useCallback(() => {
    if (maskingPlaying) {
      maskingOscillatorsRef.current.forEach(nodes => stopOscillator(nodes));
      maskingOscillatorsRef.current = [];
      setMaskingPlaying(false);
    } else {
      try {
        const ctx = getAudioContext();
        const newOscillators: OscillatorNodes[] = [];

        // Suono mascherante forte a 1000 Hz
        const maskOsc = ctx.createOscillator();
        const maskGain = ctx.createGain();
        maskOsc.type = 'sine';
        maskOsc.frequency.value = 1000;
        maskGain.gain.value = 0.3;
        maskOsc.connect(maskGain);
        maskGain.connect(ctx.destination);
        maskOsc.start();
        newOscillators.push({ oscillator: maskOsc, gainNode: maskGain });

        // Suono debole a 1050 Hz (mascherato)
        const weakOsc = ctx.createOscillator();
        const weakGain = ctx.createGain();
        weakOsc.type = 'sine';
        weakOsc.frequency.value = 1050;
        weakGain.gain.value = 0.05; // Molto più debole
        weakOsc.connect(weakGain);
        weakGain.connect(ctx.destination);
        weakOsc.start();
        newOscillators.push({ oscillator: weakOsc, gainNode: weakGain });

        // Suono a 1500 Hz (non mascherato - udibile)
        const audibleOsc = ctx.createOscillator();
        const audibleGain = ctx.createGain();
        audibleOsc.type = 'sine';
        audibleOsc.frequency.value = 1500;
        audibleGain.gain.value = 0.05;
        audibleOsc.connect(audibleGain);
        audibleGain.connect(ctx.destination);
        audibleOsc.start();
        newOscillators.push({ oscillator: audibleOsc, gainNode: audibleGain });

        maskingOscillatorsRef.current = newOscillators;
        setMaskingPlaying(true);
      } catch (error) {
        console.error('Errore Mascheramento:', error);
      }
    }
  }, [maskingPlaying]);

  // Ottava Phantom (Dichotic pitch) - audio stereo con frequenze diverse
  const handlePhantomOctave = useCallback(() => {
    if (phantomPlaying) {
      phantomOscillatorsRef.current.forEach(nodes => stopOscillator(nodes));
      phantomOscillatorsRef.current = [];
      setPhantomPlaying(false);
    } else {
      try {
        const ctx = getAudioContext();
        const newOscillators: OscillatorNodes[] = [];

        // Frequenza bassa nell'orecchio sinistro (400 Hz)
        const leftOsc = ctx.createOscillator();
        const leftGain = ctx.createGain();
        const leftPanner = ctx.createStereoPanner();
        leftOsc.type = 'sine';
        leftOsc.frequency.value = 400;
        leftGain.gain.value = 0.25;
        leftPanner.pan.value = -1; // Tutto a sinistra
        leftOsc.connect(leftGain);
        leftGain.connect(leftPanner);
        leftPanner.connect(ctx.destination);
        leftOsc.start();
        newOscillators.push({ oscillator: leftOsc, gainNode: leftGain });

        // Frequenza alta nell'orecchio destro (800 Hz)
        const rightOsc = ctx.createOscillator();
        const rightGain = ctx.createGain();
        const rightPanner = ctx.createStereoPanner();
        rightOsc.type = 'sine';
        rightOsc.frequency.value = 800;
        rightGain.gain.value = 0.25;
        rightPanner.pan.value = 1; // Tutto a destra
        rightOsc.connect(rightGain);
        rightGain.connect(rightPanner);
        rightPanner.connect(ctx.destination);
        rightOsc.start();
        newOscillators.push({ oscillator: rightOsc, gainNode: rightGain });

        phantomOscillatorsRef.current = newOscillators;
        setPhantomPlaying(true);
      } catch (error) {
        console.error('Errore Ottava Phantom:', error);
      }
    }
  }, [phantomPlaying]);

  // Paradosso del Tritono (Deutsch's Tritone Paradox)
  const handleTritoneParadox = useCallback(() => {
    if (tritonePlaying) {
      tritoneOscillatorsRef.current.forEach(nodes => stopOscillator(nodes));
      tritoneOscillatorsRef.current = [];
      if (tritoneIntervalRef.current) {
        clearInterval(tritoneIntervalRef.current);
        tritoneIntervalRef.current = null;
      }
      setTritonePlaying(false);
    } else {
      try {
        const ctx = getAudioContext();

        // Shepard tones separati da un tritono (6 semitoni)
        let phase = 0;
        const playTritonePair = () => {
          // Stop previous
          tritoneOscillatorsRef.current.forEach(nodes => stopOscillator(nodes));
          tritoneOscillatorsRef.current = [];

          const baseFreqs = [261.63, 293.66, 329.63, 369.99, 415.30, 466.16]; // C, D, E, F#, G#, A#
          const baseFreq = baseFreqs[phase % 6];
          const tritoneFreq = baseFreq * Math.pow(2, 6/12); // +6 semitoni

          const newOscillators: OscillatorNodes[] = [];
          const octaves = [0, 1, 2, 3];

          // Prima nota (Shepard tone)
          octaves.forEach(octave => {
            const freq = baseFreq * Math.pow(2, octave);
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.value = freq;

            const center = 1.5;
            const sigma = 1.2;
            const amplitude = Math.exp(-Math.pow(octave - center, 2) / (2 * sigma * sigma)) * 0.1;
            gain.gain.value = amplitude;

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.4);

            newOscillators.push({ oscillator: osc, gainNode: gain });
          });

          // Seconda nota dopo 0.5s (Shepard tone con tritono)
          setTimeout(() => {
            octaves.forEach(octave => {
              const freq = tritoneFreq * Math.pow(2, octave);
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();

              osc.type = 'sine';
              osc.frequency.value = freq;

              const center = 1.5;
              const sigma = 1.2;
              const amplitude = Math.exp(-Math.pow(octave - center, 2) / (2 * sigma * sigma)) * 0.1;
              gain.gain.value = amplitude;

              osc.connect(gain);
              gain.connect(ctx.destination);
              osc.start();
              osc.stop(ctx.currentTime + 0.4);

              newOscillators.push({ oscillator: osc, gainNode: gain });
            });
          }, 500);

          tritoneOscillatorsRef.current = newOscillators;
          phase++;
        };

        playTritonePair();
        tritoneIntervalRef.current = setInterval(playTritonePair, 1500);
        setTritonePlaying(true);
      } catch (error) {
        console.error('Errore Tritone Paradox:', error);
      }
    }
  }, [tritonePlaying]);

  // Cleanup
  useEffect(() => {
    return () => {
      shepardOscillatorsRef.current.forEach(nodes => stopOscillator(nodes));
      missingFundOscillatorsRef.current.forEach(nodes => stopOscillator(nodes));
      maskingOscillatorsRef.current.forEach(nodes => stopOscillator(nodes));
      phantomOscillatorsRef.current.forEach(nodes => stopOscillator(nodes));
      tritoneOscillatorsRef.current.forEach(nodes => stopOscillator(nodes));
      if (shepardIntervalRef.current) {
        clearInterval(shepardIntervalRef.current);
      }
      if (tritoneIntervalRef.current) {
        clearInterval(tritoneIntervalRef.current);
      }
    };
  }, []);

  return (
    <ModuleLayout
      moduleNumber={14}
      description="L’orecchio e il cervello non registrano il suono come un microfono: lo interpretano. Le illusioni uditive mostrano dove interpretazione e fisica si separano."
    >
      <p>
        La <TermTooltip term="psicoacustica" definition="Studio di come il cervello percepisce e interpreta i suoni">psicoacustica</TermTooltip>{' '}
        studia la percezione del suono. Gli esempi di questo modulo producono segnali semplici e noti;
        quello che si sente, però, non coincide sempre con quello che viene suonato. Per l’ascolto
        dicotico servono le cuffie.
      </p>

      <h2>La scala infinita di Shepard</h2>
      <p>
        Cinque ottave della stessa nota suonano insieme e salgono di un semitono ogni mezzo secondo.
        Le ottave centrali sono più forti, quelle agli estremi più deboli (la distribuzione è una
        gaussiana): così, mentre tutto sale, nessuna componente esce dal suono in modo udibile.
        Il cervello segue la direzione del movimento e non si accorge del ciclo, e la scala sembra
        salire senza fine.
      </p>
      <Figure n="14.1" caption="Tono di Shepard: cinque ottave sovrapposte a partire da 220 Hz, un semitono ogni 0,5 s.">
        <PlayButton isPlaying={shepardPlaying} onToggle={handleShepardTone} />
        {shepardPlaying && shepardMasterGainRef.current && (
          <div className="mt-5">
            <p className="mb-2 text-sm text-muted-foreground">Spettro: cinque picchi a distanza d’ottava che si spostano verso l’alto.</p>
            <Spectrogram audioSource={shepardMasterGainRef.current as any} fftSize={2048} colorScheme="blue" />
          </div>
        )}
      </Figure>
      <Note>Il tono di Shepard è stato usato nelle colonne sonore di «Dunkirk» e «Il cavaliere oscuro» per creare tensione.</Note>

      <h2>La fondamentale mancante</h2>
      <p>
        Qui suonano solo gli <TermTooltip term="armonico">armonici</TermTooltip> dal 2° al 6° di una nota
        a 200 Hz. La <TermTooltip term="fondamentale">fondamentale</TermTooltip> non c’è, eppure l’altezza
        che si percepisce è quella di 200 Hz: il cervello la ricostruisce dalla distanza costante tra gli armonici.
      </p>
      <Figure n="14.2" caption="Armonici senza fondamentale.">
        <table className="tbl mb-5">
          <tbody>
            <tr><td>Fondamentale</td><td>200 Hz</td><td className="text-muted-foreground">assente</td></tr>
            <tr><td>Armonici 2°–6°</td><td>400, 600, 800, 1000, 1200 Hz</td><td>presenti</td></tr>
          </tbody>
        </table>
        <PlayButton isPlaying={missingFundPlaying} onToggle={handleMissingFundamental} />
        {missingFundPlaying && missingFundMasterGainRef.current && (
          <div className="mt-5">
            <p className="mb-2 text-sm text-muted-foreground">Spettro: nessun picco a 200 Hz.</p>
            <Spectrogram audioSource={missingFundMasterGainRef.current as any} fftSize={2048} colorScheme="green" />
          </div>
        )}
      </Figure>
      <Note>Per lo stesso motivo un altoparlante piccolo, che non riproduce i bassi, lascia comunque riconoscere la nota grave.</Note>

      <h2>Il mascheramento</h2>
      <p>
        Un suono forte copre i suoni deboli di frequenza vicina. Nell’esempio un tono forte a 1000 Hz
        suona insieme a due toni deboli: quello a 1050 Hz è vicino e quasi non si sente, quello a 1500 Hz
        è lontano e resta udibile.
      </p>
      <Figure n="14.3" caption="Mascheramento: un tono forte e due deboli.">
        <table className="tbl mb-5">
          <tbody>
            <tr><td>1000 Hz</td><td>forte</td><td>maschera</td></tr>
            <tr><td>1050 Hz</td><td>debole</td><td>mascherato, difficile da sentire</td></tr>
            <tr><td>1500 Hz</td><td>debole</td><td>non mascherato, udibile</td></tr>
          </tbody>
        </table>
        <PlayButton isPlaying={maskingPlaying} onToggle={handleMasking} />
      </Figure>
      <Note>I formati MP3 e AAC sfruttano il mascheramento: eliminano le componenti che non si sentirebbero comunque.</Note>

      <h2>Ascolto dicotico</h2>
      <p>
        Con le cuffie, 400 Hz arrivano solo all’orecchio sinistro e 800 Hz solo al destro. Le due note
        non si mescolano nell’aria ma nel cervello, e quello che si sente varia da persona a persona:
        molti percepiscono un unico suono collocato al centro della testa.
      </p>
      <Figure n="14.4" caption="Ascolto dicotico: 400 Hz a sinistra, 800 Hz a destra. Servono le cuffie.">
        <PlayButton isPlaying={phantomPlaying} onToggle={handlePhantomOctave} />
      </Figure>

      <h2>Il paradosso del tritono</h2>
      <p>
        Due toni di Shepard separati da un tritono (sei semitoni) sono ambigui per costruzione: la seconda
        nota è tanto sopra quanto sotto la prima. Alcuni ascoltatori sentono la coppia salire, altri
        scendere. Secondo le ricerche di Diana Deutsch la risposta varia con la lingua o il dialetto di
        chi ascolta. Non esiste una risposta giusta.
      </p>
      <Figure n="14.5" caption="Coppie di toni di Shepard a distanza di tritono, una ogni 1,5 s.">
        <PlayButton isPlaying={tritonePlaying} onToggle={handleTritoneParadox} />
      </Figure>

      <h2>L’effetto McGurk</h2>
      <p>
        Non tutto passa dall’orecchio. Se si vedono labbra che pronunciano «ga» mentre si ascolta «ba»,
        si percepisce «da»: vista e udito si combinano. L’effetto richiede un video; cercando «McGurk effect»
        se ne trovano molti esempi.
      </p>

      <h2>Applicazioni</h2>
      <p>
        Questi fenomeni hanno usi concreti: la compressione audio sfrutta il mascheramento, gli altoparlanti
        piccoli la fondamentale mancante, il sound design crea effetti impossibili in fisica ma reali per
        chi ascolta, e l’acustica architettonica progetta gli spazi tenendo conto di come si percepisce il suono.
      </p>
    </ModuleLayout>
  );
}
