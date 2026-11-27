import { Link, useSearchParams } from "react-router";
import { useEffect, useMemo, useState } from "react";
import {
  IdFromUrl,
  SPECIES_LIST_PATH,
  SpriteUrl,
  type GenerationDetail,
  type NamedResourceList,
  type Pokemon,
  type TypeDetail,
} from "../../services/api";
import { DexNo, INPUT_CLASS, Pretty } from "../../lib/format";
import { useFetch, useIncrementalCount, useInView } from "../../lib/hooks";
import {
  ErrorNote,
  GenerationSelect,
  Loading,
  Sentinel,
  TypeSelect,
} from "../common/Common";
import { TypeBadge } from "../common/TypeBadge";

export function PokemonList({ selected }: { selected?: string }) {
  const species = useFetch<NamedResourceList>(SPECIES_LIST_PATH);
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [type, setType] = useState(() => searchParams.get("type") ?? "");
  const [generation, setGeneration] = useState(
    () => searchParams.get("gen") ?? ""
  );
  const typeData = useFetch<TypeDetail>(type ? `/type/${type}` : null);
  const generationData = useFetch<GenerationDetail>(
    generation ? `/generation/${generation}` : null
  );
  const filtersLoading = typeData.loading || generationData.loading;

  const entries = useMemo(
    () =>
      (species.data?.results ?? [])
        .map(r => ({ name: r.name, id: IdFromUrl(r.url) }))
        .sort((a, b) => a.id - b.id),
    [species.data]
  );

  const typeIds = useMemo(
    () =>
      typeData.data
        ? new Set(typeData.data.pokemon.map(p => IdFromUrl(p.pokemon.url)))
        : null,
    [typeData.data]
  );

  const generationIds = useMemo(
    () =>
      generationData.data
        ? new Set(
            generationData.data.pokemon_species.map(s => IdFromUrl(s.url))
          )
        : null,
    [generationData.data]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, "");
    const qNum = /^\d+$/.test(q) ? String(Number(q)) : null;
    return entries.filter(e => {
      if (type && !typeIds?.has(e.id)) return false;
      if (generation && !generationIds?.has(e.id)) return false;
      if (!q) return true;
      if (qNum) return String(e.id).startsWith(qNum);
      return e.name.includes(q.replace(/\s+/g, "-"));
    });
  }, [entries, query, type, typeIds, generation, generationIds]);

  const [count, more] = useIncrementalCount(`${query}|${type}|${generation}`);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 space-y-2 border-b border-line p-3">
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="search name or #"
          className={`${INPUT_CLASS} w-full`}
        />
        <div className="flex flex-wrap items-center gap-2">
          <TypeSelect value={type} onChange={setType} />
          <GenerationSelect value={generation} onChange={setGeneration} />
          <span className="ml-auto text-xs text-muted">
            {species.data ? `${filtered.length} pokemon` : ""}
          </span>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {species.error && <ErrorNote text="could not load the pokedex" />}
        {(species.loading || filtersLoading) && <Loading />}
        {species.data && !filtersLoading && filtered.length === 0 && (
          <Loading text="no matches" />
        )}
        {!filtersLoading &&
          filtered
            .slice(0, count)
            .map(e => (
              <PokemonRow
                key={e.id}
                id={e.id}
                name={e.name}
                active={selected === e.name || selected === String(e.id)}
              />
            ))}
        {!filtersLoading && count < filtered.length && (
          <Sentinel key={count} onVisible={more} />
        )}
      </div>
    </div>
  );
}

function PokemonRow({
  id,
  name,
  active,
}: {
  id: number;
  name: string;
  active: boolean;
}) {
  const [ref, inView] = useInView<HTMLAnchorElement>();
  const pokemon = useFetch<Pokemon>(inView ? `/pokemon/${id}` : null);

  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: "nearest" });
  }, [active, ref]);

  return (
    <Link
      ref={ref}
      to={`/pokemon/${id}`}
      className={`flex items-center gap-3 border-b border-line px-3 py-1 hover:bg-panel-2 ${
        active ? "bg-panel-2 shadow-[inset_2px_0_0_var(--accent)]" : ""
      }`}
    >
      <img
        src={SpriteUrl(id)}
        alt=""
        loading="lazy"
        width={48}
        height={48}
        className="pixelated h-12 w-12 shrink-0"
        onError={e => (e.currentTarget.style.visibility = "hidden")}
      />
      <div className="min-w-0 flex-1">
        <div className="text-[11px] text-muted">{DexNo(id)}</div>
        <div className={`truncate text-sm ${active ? "text-accent" : ""}`}>
          {Pretty(name)}
        </div>
      </div>
      <div className="flex flex-col items-end gap-1">
        {pokemon.data?.types.map(t => (
          <TypeBadge key={t.type.name} type={t.type.name} small />
        ))}
      </div>
    </Link>
  );
}
