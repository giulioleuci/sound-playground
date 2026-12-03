import * as SliderPrimitive from '@radix-ui/react-slider';
import { cn } from '@/lib/utils';

interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  label: string;
  unit?: string;
  showValue?: boolean;
  color?: string;
}

export const Slider = ({
  value,
  onChange,
  min,
  max,
  step = 1,
  label,
  unit = '',
  showValue = true,
  color = 'hsl(var(--accent))',
}: SliderProps) => {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-baseline text-sm">
        <span className="text-foreground">{label}</span>
        {showValue && (
          <span className="font-semibold tabular-nums">
            {value.toFixed(step < 1 ? 1 : 0)}{unit}
          </span>
        )}
      </div>
      <SliderPrimitive.Root
        className="relative flex items-center select-none touch-none w-full h-5"
        value={[value]}
        onValueChange={([v]) => onChange(v)}
        min={min}
        max={max}
        step={step}
        aria-label={label}
      >
        <SliderPrimitive.Track className="bg-border relative grow rounded-full h-1">
          <SliderPrimitive.Range className="absolute h-full rounded-full" style={{ backgroundColor: color }} />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          aria-label={label}
          className={cn(
            "block w-4 h-4 rounded-full border-2 border-background",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring"
          )}
          style={{ backgroundColor: color }}
        />
      </SliderPrimitive.Root>
    </div>
  );
};
