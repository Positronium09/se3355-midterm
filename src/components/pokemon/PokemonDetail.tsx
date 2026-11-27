import { Link, useNavigate } from "react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArtworkUrl,
  IdFromUrl,
  SPECIES_LIST_PATH,
  type NamedResourceList,
  type Pokemon,
  type Species,
} from "../../services/api";
import {
  CleanText,
  DexNo,
  English,
  GenderText,
  Pretty,
  STAT_LABELS,
} from "../../lib/format";
import { AccentContext, useArtworkInfo, useFetch } from "../../lib/hooks";
import { BackLink, ErrorNote, Loading, Section } from "../common/Common";
import { EvolutionLine } from "./EvolutionLine";
import { PokemonMoves } from "./PokemonMoves";
import { SizeComparison } from "./SizeComparison";
import { StatCalculator } from "./StatCalculator";
import { TypeBadge } from "../common/TypeBadge";
import { TypeMatchups } from "./TypeMatchups";

export function PokemonDetail({ id }: { id: string }) {
  const navigate = useNavigate();
  const pokemon = useFetch<Pokemon>(`/pokemon/${id}`);
  const species = useFetch<Species>(pokemon.data?.species.url);
  const speciesList = useFetch<NamedResourceList>(SPECIES_LIST_PATH);
  const [shiny, setShiny] = useState(false);

  const p = pokemon.data;
  const s = species.data;
  const speciesId = p ? IdFromUrl(p.species.url) : 0;
  const total = speciesList.data?.count ?? 0;
  const prevId = speciesId > 1 ? speciesId - 1 : 0;
  const nextId = total && speciesId < total ? speciesId + 1 : 0;

  const art = p?.sprites.other?.["official-artwork"];
  const artUrl = p
    ? ((shiny ? art?.front_shiny : art?.front_default) ??
      ArtworkUrl(p.id, shiny))
    : null;
  const artwork = useArtworkInfo(artUrl);

  useEffect(() => {
    if (!speciesId) return;
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement
      )
        return;
      if (e.key === "ArrowLeft" && prevId) navigate(`/pokemon/${prevId}`);
      if (e.key === "ArrowRight" && nextId) navigate(`/pokemon/${nextId}`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, speciesId, prevId, nextId]);

  if (pokemon.error) return <ErrorNote text={`no pokemon called "${id}"`} />;
  if (!p || !artUrl) return <Loading />;

  const accent = artwork.data?.color || undefined;

  const displayName = English(s?.names)?.name ?? Pretty(p.name);
  const flavor = CleanText(English(s?.flavor_text_entries)?.flavor_text);
  const statTotal = p.stats.reduce((sum, st) => sum + st.base_stat, 0);
  const speciesName = (n: number) => speciesList.data?.results[n - 1]?.name;

  return (
    <AccentContext value={accent}>
      <div className="mx-auto max-w-5xl space-y-4 p-4">
        <nav className="flex items-center justify-between gap-2 text-sm">
          <BackLink to="/pokemon" label="list" />
          <div className="ml-auto flex gap-2">
            {prevId > 0 && (
              <Link
                to={`/pokemon/${prevId}`}
                className="rounded-sm border border-grid px-2 py-1 text-muted hover:border-limit hover:text-text"
              >
                {"<-"} {DexNo(prevId)} {Pretty(speciesName(prevId))}
              </Link>
            )}
            {nextId > 0 && (
              <Link
                to={`/pokemon/${nextId}`}
                className="rounded-sm border border-grid px-2 py-1 text-muted hover:border-limit hover:text-text"
              >
                {DexNo(nextId)} {Pretty(speciesName(nextId))} {"->"}
              </Link>
            )}
          </div>
        </nav>

        <div
          className="flex flex-wrap gap-6 rounded-sm border border-line bg-panel p-4 transition-colors"
          style={accent ? { borderColor: accent } : undefined}
        >
          <div className="flex h-60 w-60 shrink-0 items-center justify-center rounded-sm border border-grid bg-bg">
            <img
              src={artUrl}
              crossOrigin="anonymous"
              alt={displayName}
              className="h-56 w-56 object-contain"
            />
          </div>
          <div className="min-w-60 flex-1 space-y-3">
            <div className="text-sm text-muted">
              {DexNo(speciesId)}
              {s && p.name !== s.name && <span> - {Pretty(p.name)}</span>}
            </div>
            <h1 className="text-3xl font-bold tracking-tight">{displayName}</h1>
            {s && (
              <div className="text-sm text-muted">
                {English(s.genera)?.genus}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {p.types.map(t => (
                <TypeBadge key={t.type.name} type={t.type.name} />
              ))}
              {s?.is_legendary && <Tag>legendary</Tag>}
              {s?.is_mythical && <Tag>mythical</Tag>}
              {s?.is_baby && <Tag>baby</Tag>}
            </div>
            {flavor && (
              <p className="max-w-prose text-sm leading-relaxed">{flavor}</p>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => setShiny(v => !v)}
                className={`rounded-sm border px-2.5 py-1 text-xs ${
                  shiny
                    ? "border-accent text-accent"
                    : "border-grid text-muted hover:border-limit hover:text-text"
                }`}
              >
                shiny
              </button>
              {p.cries?.latest && (
                <button
                  onClick={() => {
                    const audio = new Audio(p.cries!.latest!);
                    audio.volume = 0.3;
                    void audio.play();
                  }}
                  className="rounded-sm border border-grid px-2.5 py-1 text-xs text-muted hover:border-limit hover:text-text"
                >
                  play cry
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Section title="Info">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              <Info label="Height">{(p.height / 10).toFixed(1)} m</Info>
              <Info label="Weight">{(p.weight / 10).toFixed(1)} kg</Info>
              <Info label="Abilities">
                {p.abilities.map(a => (
                  <span key={a.ability.name} className="mr-3 inline-block">
                    <Link
                      to={`/abilities/${a.ability.name}`}
                      className="hover:text-accent"
                    >
                      {Pretty(a.ability.name)}
                    </Link>
                    {a.is_hidden && (
                      <span className="text-muted"> (hidden)</span>
                    )}
                  </span>
                ))}
              </Info>
              {s && (
                <>
                  <Info label="Generation">
                    {s.generation.name.replace("generation-", "").toUpperCase()}
                  </Info>
                  <Info label="Gender">{GenderText(s.gender_rate)}</Info>
                  <Info label="Catch rate">{s.capture_rate}</Info>
                  <Info label="Egg groups">
                    {s.egg_groups.map(g => Pretty(g.name)).join(", ") || "-"}
                  </Info>
                  <Info label="Growth">{Pretty(s.growth_rate.name)}</Info>
                  {s.habitat && (
                    <Info label="Habitat">{Pretty(s.habitat.name)}</Info>
                  )}
                </>
              )}
              <Info label="Base exp">{p.base_experience ?? "-"}</Info>
            </dl>
          </Section>

          <Section
            title="Base stats"
            right={
              <span className="text-xs text-muted">total {statTotal}</span>
            }
          >
            <div className="space-y-2">
              {p.stats.map(st => (
                <div
                  key={st.stat.name}
                  className="grid grid-cols-[36px_32px_1fr] items-center gap-3 text-sm"
                >
                  <span className="text-muted">
                    {STAT_LABELS[st.stat.name] ?? st.stat.name}
                  </span>
                  <span className="text-right tabular-nums">
                    {st.base_stat}
                  </span>
                  <div className="h-2 overflow-hidden rounded-sm bg-grid">
                    <div
                      className="h-full rounded-sm bg-accent"
                      style={{
                        width: `${Math.min(100, (st.base_stat / 255) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Section>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Section title="Type matchups">
            <TypeMatchups types={p.types.map(t => t.type.name)} />
          </Section>
          <Section title="Stat calculator">
            <StatCalculator pokemon={p} />
          </Section>
        </div>

        <Section title="Size">
          <SizeComparison
            name={displayName}
            heightDm={p.height}
            weightHg={p.weight}
            artUrl={artUrl}
            info={artwork.data}
          />
        </Section>

        <Section title="Evolution line">
          {s?.evolution_chain ? (
            <EvolutionLine
              url={s.evolution_chain.url}
              currentSpecies={s.name}
            />
          ) : species.loading || pokemon.loading ? (
            <Loading />
          ) : (
            <div className="text-sm text-muted">no evolution data</div>
          )}
        </Section>

        {s && s.varieties.length > 1 && (
          <Section title="Forms">
            <div className="flex flex-wrap gap-2">
              {s.varieties.map(v => (
                <Link
                  key={v.pokemon.name}
                  to={`/pokemon/${v.pokemon.name}`}
                  className={`rounded-sm border px-2.5 py-1 text-xs ${
                    v.pokemon.name === p.name
                      ? "border-accent text-accent"
                      : "border-grid text-muted hover:border-limit hover:text-text"
                  }`}
                >
                  {Pretty(v.pokemon.name)}
                </Link>
              ))}
            </div>
          </Section>
        )}

        <PokemonMoves pokemon={p} />
      </div>
    </AccentContext>
  );
}

function Info({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-muted">{label}</dt>
      <dd>{children}</dd>
    </>
  );
}

function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-sm border border-limit px-2 py-0.5 text-xs uppercase tracking-wider text-muted">
      {children}
    </span>
  );
}
