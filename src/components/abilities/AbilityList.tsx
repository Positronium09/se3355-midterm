import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  ABILITY_LIST_PATH,
  IdFromUrl,
  type Ability,
  type GenerationDetail,
  type NamedResourceList,
} from "../../services/api";
import {
  CleanText,
  English,
  GenerationLabel,
  INPUT_CLASS,
  Pretty,
} from "../../lib/format";
import { useFetch, useIncrementalCount, useInView } from "../../lib/hooks";
import {
  ErrorNote,
  GenerationSelect,
  Loading,
  Sentinel,
} from "../common/Common";

const SPIN_OFF_ID = 10000;

export function AbilityList({ selected }: { selected?: string }) {
  const abilities = useFetch<NamedResourceList>(ABILITY_LIST_PATH);
  const [query, setQuery] = useState("");
  const [generation, setGeneration] = useState("");
  const generationData = useFetch<GenerationDetail>(
    generation ? `/generation/${generation}` : null
  );

  const generationAbilities = useMemo(
    () =>
      generationData.data
        ? new Set(generationData.data.abilities.map(a => a.name))
        : null,
    [generationData.data]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/\s+/g, "-");
    return (abilities.data?.results ?? [])
      .filter(a => IdFromUrl(a.url) < SPIN_OFF_ID)
      .map(a => a.name)
      .filter(
        name =>
          (!generation || generationAbilities?.has(name)) &&
          (!q || name.includes(q))
      )
      .sort();
  }, [abilities.data, query, generation, generationAbilities]);

  const [count, more] = useIncrementalCount(`${query}|${generation}`);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 space-y-2 border-b border-line p-3">
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="search abilities"
          className={`${INPUT_CLASS} w-full`}
        />
        <div className="flex items-center gap-2">
          <GenerationSelect value={generation} onChange={setGeneration} />
          <span className="ml-auto text-xs text-muted">
            {abilities.data ? `${filtered.length} abilities` : ""}
          </span>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {abilities.error && <ErrorNote text="could not load abilities" />}
        {(abilities.loading || generationData.loading) && <Loading />}
        {abilities.data && !generationData.loading && (
          <>
            <div className="sticky top-0 z-10 grid grid-cols-[minmax(0,10rem)_3.5rem_minmax(0,1fr)] gap-3 border-b border-grid bg-panel px-3 py-1.5 text-[11px] uppercase tracking-wider text-muted">
              <span>ability</span>
              <span>gen</span>
              <span>effect</span>
            </div>
            {filtered.length === 0 && <Loading text="no matches" />}
            {filtered.slice(0, count).map(name => (
              <AbilityRow key={name} name={name} active={name === selected} />
            ))}
            {count < filtered.length && (
              <Sentinel key={count} onVisible={more} />
            )}
          </>
        )}
      </div>
    </div>
  );
}

function AbilityRow({ name, active }: { name: string; active: boolean }) {
  const [ref, inView] = useInView<HTMLAnchorElement>();
  const ability = useFetch<Ability>(inView ? `/ability/${name}` : null);
  const a = ability.data;

  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: "nearest" });
  }, [active, ref]);

  return (
    <Link
      ref={ref}
      to={`/abilities/${name}`}
      className={`grid min-h-9 grid-cols-[minmax(0,10rem)_3.5rem_minmax(0,1fr)] items-center gap-3 border-b border-line px-3 py-1 text-sm hover:bg-panel-2 ${
        active ? "bg-panel-2 shadow-[inset_2px_0_0_var(--accent)]" : ""
      }`}
    >
      <span className={`truncate ${active ? "text-accent" : ""}`}>
        {Pretty(name)}
      </span>
      <span className="text-xs text-muted">
        {a ? GenerationLabel(a.generation.name) : ""}
      </span>
      <span className="truncate text-xs text-muted">
        {a ? CleanText(English(a.effect_entries)?.short_effect) : ""}
      </span>
    </Link>
  );
}
