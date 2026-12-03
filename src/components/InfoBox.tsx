import { ReactNode } from 'react';
import { Lightbulb, Info, AlertCircle } from 'lucide-react';

interface InfoBoxProps {
  type?: 'tip' | 'info' | 'warning';
  title?: string;
  children: ReactNode;
}

export const InfoBox = ({ type = 'info', title, children }: InfoBoxProps) => {
  const styles = {
    tip: { icon: Lightbulb, iconColor: 'text-wave-secondary', titleColor: 'text-foreground' },
    info: { icon: Info, iconColor: 'text-accent', titleColor: 'text-foreground' },
    warning: { icon: AlertCircle, iconColor: 'text-destructive', titleColor: 'text-foreground' },
  };

  const style = styles[type];
  const Icon = style.icon;

  return (
    <div className={`rounded-lg p-4 border border-border bg-muted/50`}>
      <div className="flex gap-3">
        <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${style.iconColor}`} />
        <div>
          {title && (
            <h4 className={`font-semibold mb-1 ${style.titleColor}`}>{title}</h4>
          )}
          <div className="text-sm text-muted-foreground leading-relaxed">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
