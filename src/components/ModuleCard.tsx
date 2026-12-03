import { Link } from 'react-router-dom';

interface ModuleCardProps {
  number: number;
  title: string;
  description: string;
  to: string;
}

export const ModuleCard = ({ number, title, description, to }: ModuleCardProps) => (
  <li className="border-b border-border">
    <Link to={to} className="group flex gap-5 py-5 -mx-2 px-2 rounded-md transition-colors hover:bg-muted/60">
      <span className="font-display text-3xl font-semibold tabular-nums text-muted-foreground group-hover:text-accent transition-colors w-10 shrink-0">
        {number}
      </span>
      <span>
        <h3 className="font-display text-lg font-semibold text-foreground group-hover:text-accent transition-colors">
          {title}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{description}</p>
      </span>
    </Link>
  </li>
);
