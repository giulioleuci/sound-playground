import { Play, Square } from 'lucide-react';

interface PlayButtonProps {
  isPlaying: boolean;
  onToggle: () => void;
  label?: string;
}

export const PlayButton = ({ isPlaying, onToggle, label = 'Ascolta' }: PlayButtonProps) => (
  <button onClick={onToggle} aria-pressed={isPlaying} className="btn min-w-[7.5rem]">
    {isPlaying ? <Square size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
    {isPlaying ? 'Ferma' : label}
  </button>
);
