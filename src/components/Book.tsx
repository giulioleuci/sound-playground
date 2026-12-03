import { ReactNode } from 'react';

/** Interactive figure with a numbered textbook caption. */
export const Figure = ({ n, caption, children }: { n: string; caption: ReactNode; children: ReactNode }) => (
  <figure className="figure">
    <div className="rounded-md border border-border bg-card p-4 sm:p-6">{children}</div>
    <figcaption className="mt-2 font-sans text-sm text-muted-foreground">
      <span className="font-semibold text-foreground">Fig. {n}</span> {caption}
    </figcaption>
  </figure>
);

/** Margin note: floats into the right margin from xl, inline below. */
export const Note = ({ children }: { children: ReactNode }) => (
  <aside className="note">{children}</aside>
);
