import { Link } from "react-router";
import { useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  GENERATION_LIST_PATH,
  IdFromUrl,
  SpriteUrl,
  type NamedResourceList,
} from "../../services/api";
import {
  GenerationLabel,
  HIDDEN_TYPES,
  INPUT_CLASS,
  Pretty,
  TYPE_COLORS,
} from "../../lib/format";
import { AccentContext, useFetch } from "../../lib/hooks";

export function Loading({ text = "loading..." }: { text?: string }) {
  return <div className="p-4 text-sm text-muted">{text}</div>;
}

export function ErrorNote({ text }: { text: string }) {
  return <div className="p-4 text-sm text-[#f0716b]">{text}</div>;
}

export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center text-muted">
      <div className="text-sm">{title}</div>
      {hint && <div className="text-xs text-limit">{hint}</div>}
    </div>
  );
}

export function Section({
  title,
  right,
  children,
}: {
  title: ReactNode;
  right?: ReactNode;
  children: ReactNode;
}) {
  const accent = useContext(AccentContext);
  return (
    <section
      className="rounded-sm border border-line bg-panel transition-colors"
      style={accent ? { borderColor: accent } : undefined}
    >
      <header className="flex min-h-10 items-center justify-between gap-3 border-b border-line px-3 py-2">
        <h2 className="text-xs uppercase tracking-widest text-muted">
          {title}
        </h2>
        {right}
      </header>
      <div className="p-3">{children}</div>
    </section>
  );
}

export function Sentinel({ onVisible }: { onVisible: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(entries => {
      if (entries[0]?.isIntersecting) onVisible();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [onVisible]);
  return <div ref={ref} className="h-8" />;
}

export function TypeSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (type: string) => void;
}) {
  const types = useFetch<NamedResourceList>("/type?limit=100");
  const names = (types.data?.results ?? [])
    .map(t => t.name)
    .filter(n => !HIDDEN_TYPES.has(n));

  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className={INPUT_CLASS}
      style={value ? { color: TYPE_COLORS[value] } : undefined}
    >
      <option value="">all types</option>
      {names.map(n => (
        <option key={n} value={n} style={{ color: TYPE_COLORS[n] }}>
          {n}
        </option>
      ))}
    </select>
  );
}

export function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="text-sm text-muted hover:text-accent lg:hidden">
      {"<-"} {label}
    </Link>
  );
}

export function GenerationSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (generation: string) => void;
}) {
  const generations = useFetch<NamedResourceList>(GENERATION_LIST_PATH);
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className={INPUT_CLASS}
    >
      <option value="">all gens</option>
      {(generations.data?.results ?? []).map(g => (
        <option key={g.name} value={g.name}>
          {GenerationLabel(g.name)}
        </option>
      ))}
    </select>
  );
}

export interface PokemonGridEntry {
  name: string;
  url: string;
  note?: string;
}

export function PokemonGridSection({
  title,
  entries,
}: {
  title: string;
  entries: PokemonGridEntry[];
}) {
  const [filter, setFilter] = useState("");
  const query = filter.trim().toLowerCase().replace(/\s+/g, "-");
  const shown = entries
    .map(entry => ({ ...entry, id: IdFromUrl(entry.url) }))
    .sort((a, b) => a.id - b.id)
    .filter(entry => !query || entry.name.includes(query));

  return (
    <Section
      title={`${title} - ${entries.length}`}
      right={
        <input
          value={filter}
          onChange={e => setFilter(e.target.value)}
          placeholder="filter"
          className={`${INPUT_CLASS} w-36`}
        />
      }
    >
      {shown.length === 0 ? (
        <div className="text-sm text-muted">none</div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-1.5">
          {shown.map(entry => (
            <Link
              key={entry.name}
              to={`/pokemon/${entry.name}`}
              className="flex items-center gap-1.5 rounded-sm border border-grid bg-bg pl-1 pr-2 text-xs hover:border-limit hover:text-accent"
            >
              <img
                src={SpriteUrl(entry.id)}
                alt=""
                loading="lazy"
                width={40}
                height={40}
                className="pixelated h-10 w-10 shrink-0"
                onError={e => (e.currentTarget.style.visibility = "hidden")}
              />
              <span className="min-w-0 flex-1 truncate">
                {Pretty(entry.name)}
              </span>
              {entry.note && (
                <span className="text-[10px] text-limit">{entry.note}</span>
              )}
            </Link>
          ))}
        </div>
      )}
    </Section>
  );
}
