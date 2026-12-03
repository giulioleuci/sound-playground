/**
 * PresetManager Component
 * Gestione preset personalizzati per parametri audio
 */

import { useState } from 'react';
import { Save, Trash2, Download } from 'lucide-react';
import { usePresets } from '@/hooks/useProgress';
import { cn } from '@/lib/utils';
import type { AudioPreset } from '@/lib/storage';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface PresetManagerProps {
  moduleNumber: number;
  currentParameters: Record<string, any>;
  onLoadPreset: (parameters: Record<string, any>) => void;
  className?: string;
}

/**
 * Gestione completa preset audio
 */
export function PresetManager({
  moduleNumber,
  currentParameters,
  onLoadPreset,
  className,
}: PresetManagerProps) {
  const { presets, savePreset, deletePreset } = usePresets(moduleNumber);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [presetDescription, setPresetDescription] = useState('');

  const handleSavePreset = () => {
    if (!presetName.trim()) return;

    savePreset({
      name: presetName,
      description: presetDescription || undefined,
      moduleNumber,
      parameters: currentParameters,
    });

    setPresetName('');
    setPresetDescription('');
    setShowSaveDialog(false);
  };

  const handleLoadPreset = (preset: AudioPreset) => {
    onLoadPreset(preset.parameters);
  };

  const handleDeletePreset = (presetId: string) => {
    if (confirm('Eliminare questa configurazione?')) {
      deletePreset(presetId);
    }
  };

  const handleExportPresets = () => {
    const data = JSON.stringify(presets, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sound-playground-presets-module-${moduleNumber}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={cn('font-sans', className)}>
      <div className="flex flex-wrap gap-2">
        <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
          <DialogTrigger asChild>
            <button className="btn"><Save className="h-4 w-4" /> Salva la configurazione</button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Salva la configurazione</DialogTitle>
              <DialogDescription>Resta salvata in questo browser.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <label className="block space-y-2 text-sm font-medium">
                <span>Nome</span>
                <Input value={presetName} onChange={e => setPresetName(e.target.value)} placeholder="Quinta giusta La–Mi" />
              </label>
              <label className="block space-y-2 text-sm font-medium">
                <span>Descrizione (facoltativa)</span>
                <Textarea value={presetDescription} onChange={e => setPresetDescription(e.target.value)} rows={3} className="resize-none" />
              </label>
            </div>
            <DialogFooter>
              <button onClick={() => setShowSaveDialog(false)} className="btn-quiet">Annulla</button>
              <button onClick={handleSavePreset} disabled={!presetName.trim()} className="btn">Salva</button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        {presets.length > 0 && (
          <button onClick={handleExportPresets} className="btn-quiet"><Download className="h-4 w-4" /> Esporta (JSON)</button>
        )}
      </div>

      {presets.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Nessuna configurazione salvata.</p>
      ) : (
        <ul className="mt-4 border-t border-border">
          {presets.map(preset => (
            <li key={preset.id} className="border-b border-border py-3">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{preset.name}</p>
                  {preset.description && <p className="text-sm text-muted-foreground">{preset.description}</p>}
                  <p className="text-xs text-muted-foreground">
                    salvata il {new Date(preset.createdAt).toLocaleDateString('it-IT')}, {Object.keys(preset.parameters).length} parametri
                  </p>
                </div>
                <button onClick={() => handleLoadPreset(preset)} className="btn-quiet !px-3 !py-1">Carica</button>
                <button onClick={() => handleDeletePreset(preset.id)} className="rounded p-1.5 text-muted-foreground hover:text-destructive" aria-label={`Elimina ${preset.name}`} title="Elimina">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <details className="mt-2 text-sm">
                <summary className="cursor-pointer text-accent">Parametri</summary>
                <pre className="mt-2 overflow-auto rounded bg-muted/50 p-3 text-xs">{JSON.stringify(preset.parameters, null, 2)}</pre>
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
