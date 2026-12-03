# DESIGN.md — Sound Playground

One contract for every page. Change it here first, then in code.

## Direction

A school textbook on sound, music and mathematics. Each module is a chapter: one
column of prose, numbered figures that happen to be playable, notes in the margin.
No cards, no icon callouts, no stat tiles. The instrument is the figure; the text
explains it.

## Color (tokens in `src/index.css`)

| Name | Token | Role |
|---|---|---|
| Carta | `--background` | page |
| Inchiostro | `--foreground` / `--primary` | text, headings, primary buttons |
| Matita | `--muted-foreground` | captions, margin notes, secondary text |
| Traccia | `--accent` / `--wave-primary` | links, active controls, main trace |
| Ocra / Rosso | `--wave-secondary` / `--wave-tertiary` | second and third trace only |

Rules: accent marks what is interactive or plotted, never decoration.

## Type

- **Literata** (`font-display`, and `.book` body prose): headings and reading text.
- **IBM Plex Sans** (`font-sans`): controls, captions, notes, tables, running head.
- Numbers in tables and readouts: `tabular-nums`.
- No all-caps labels, no letter-spaced eyebrows.

## Layout

- Container `max-w-[66rem]`, prose column `max-w-2xl` (≈ 65 characters).
- From `xl`: right margin of 17rem holds `<Note>`; `<Figure>` extends into it.
- Below `xl`: notes sit inline, figures are column width.
- Vertical rhythm comes from `.book` (paragraph spacing, `h2` above sections).

## Components

- `ModuleLayout`: running head (Indice · Modulo N · Glossario · tema), title,
  lede, article, then the previous/next chapter at the foot.
- `Figure n="7.1" caption="…"`: a framed instrument with a numbered caption.
- `Note`: a margin note. Short, factual, no title unless it names a term.
- `.tbl`: a small data table (ratios, frequencies). Replaces stat-tile rows.
- `PlayButton`: rectangular, icon + word ("Ascolta" / "Ferma").

## Voice (Italian)

Plain textbook register. Third person or impersonal ("si sente", "il rapporto è"),
imperative only for instructions on the figure ("sposta il cursore").
No exclamation marks, no "Scopri/Esplora", no "magico", no headline questions
used as hooks. A sentence states a fact or tells the reader what to do.
