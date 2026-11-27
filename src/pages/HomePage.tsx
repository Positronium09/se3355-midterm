import { useState } from "react";
import { Link } from "react-router";
import { Section } from "../components/common/Common";
import { TypeBadge } from "../components/common/TypeBadge";
import {
  ABILITY_LIST_PATH,
  ArtworkUrl,
  GENERATION_LIST_PATH,
  IdFromUrl,
  MOVE_LIST_PATH,
  SPECIES_LIST_PATH,
  type NamedResourceList,
  type Pokemon,
  type Species,
} from "../services/api";
import {
  ATTACK_TYPES,
  CleanText,
  DexNo,
  English,
  GenerationLabel,
  Pretty,
} from "../lib/format";
import { useFetch } from "../lib/hooks";

const SPIN_OFF_ID = 10000;

export function HomePage() {
  const species = useFetch<NamedResourceList>(SPECIES_LIST_PATH);
  const moves = useFetch<NamedResourceList>(MOVE_LIST_PATH);
  const abilities = useFetch<NamedResourceList>(ABILITY_LIST_PATH);
  const generations = useFetch<NamedResourceList>(GENERATION_LIST_PATH);

  const speciesCount = species.data?.count;
  const generationCount = generations.data?.count;
  const abilityCount = abilities.data?.results.filter(
    a => IdFromUrl(a.url) < SPIN_OFF_ID
  ).length;

  const sections = [
    {
      to: "/pokemon",
      title: "Pokedex",
      count: speciesCount,
      text: "every species with stats, type matchups, evolution lines and a stat calculator",
    },
    {
      to: "/moves",
      title: "Moves",
      count: moves.data?.count,
      text: "power, accuracy and effects of every move, and which pokemon learn it",
    },
    {
      to: "/abilities",
      title: "Abilities",
      count: abilityCount,
      text: "what each ability does and which pokemon can have it",
    },
    {
      to: "/play",
      title: "Play",
      count: undefined,
      text: "a game boy emulator that runs a rom you load yourself",
    },
  ];

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4 rounded-sm border border-line bg-panel p-5">
            <h1 className="text-3xl font-bold tracking-tight">pokedex</h1>
            <p className="max-w-prose text-sm leading-relaxed">
              pokemon is a series of games about catching, training and battling
              creatures, starting with red and green in 1996
              {speciesCount && generationCount
                ? ` and now spanning ${speciesCount} species across ${generationCount} generations`
                : ""}
            </p>
            <p className="max-w-prose text-sm leading-relaxed text-muted">
              this wiki pulls everything live from pokeapi: species with stats,
              type matchups and evolution lines, every move and who learns it,
              and every ability and who has it
            </p>
            <Link
              to="/pokemon"
              className="inline-block rounded-sm border border-accent px-3 py-1.5 text-sm text-accent hover:bg-accent hover:text-bg"
            >
              open the pokedex {"->"}
            </Link>
          </div>
          <FeaturedPokemon total={speciesCount} />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map(section => (
            <Link
              key={section.to}
              to={section.to}
              className="group space-y-2 rounded-sm border border-line bg-panel p-4 hover:border-limit"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs uppercase tracking-widest text-muted group-hover:text-accent">
                  {section.title}
                </span>
                {section.count !== undefined && (
                  <span className="text-xl tabular-nums">{section.count}</span>
                )}
              </div>
              <p className="text-xs leading-relaxed text-muted">
                {section.text}
              </p>
            </Link>
          ))}
        </div>

        <Section title="Browse by type">
          <div className="flex flex-wrap gap-1.5">
            {ATTACK_TYPES.map(type => (
              <Link
                key={type}
                to={`/pokemon?type=${type}`}
                className="hover:brightness-125"
              >
                <TypeBadge type={type} />
              </Link>
            ))}
          </div>
        </Section>

        <Section title="Browse by generation">
          <div className="flex flex-wrap gap-1.5">
            {(generations.data?.results ?? []).map(g => (
              <Link
                key={g.name}
                to={`/pokemon?gen=${g.name}`}
                className="rounded-sm border border-grid px-2.5 py-1 text-xs text-muted hover:border-limit hover:text-text"
              >
                {GenerationLabel(g.name)}
              </Link>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}

function FeaturedPokemon({ total }: { total?: number }) {
  const [pick, setPick] = useState(() => Math.random());
  const id = total ? Math.floor(pick * total) + 1 : null;
  const pokemon = useFetch<Pokemon>(id ? `/pokemon/${id}` : null);
  const species = useFetch<Species>(id ? `/pokemon-species/${id}` : null);
  const p = pokemon.data;
  const s = species.data;

  return (
    <div className="flex flex-col rounded-sm border border-line bg-panel p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-widest text-muted">
          Featured
        </span>
        <button
          onClick={() => setPick(Math.random())}
          className="rounded-sm border border-grid px-2 py-0.5 text-xs text-muted hover:border-limit hover:text-text"
        >
          shuffle
        </button>
      </div>
      {pokemon.error ? (
        <div className="py-8 text-center text-sm text-[#f0716b]">
          could not load the featured pokemon
        </div>
      ) : !p || !id ? (
        <div className="py-8 text-center text-sm text-muted">loading...</div>
      ) : (
        <Link to={`/pokemon/${id}`} className="group mt-2 space-y-2">
          <img
            src={ArtworkUrl(id)}
            alt={Pretty(p.name)}
            className="mx-auto h-40 w-40 object-contain"
          />
          <div className="text-xs text-muted">{DexNo(id)}</div>
          <div className="text-lg font-bold group-hover:text-accent">
            {English(s?.names)?.name ?? Pretty(p.name)}
          </div>
          <div className="flex gap-1.5">
            {p.types.map(t => (
              <TypeBadge key={t.type.name} type={t.type.name} small />
            ))}
          </div>
          {s && (
            <p className="line-clamp-3 text-xs leading-relaxed text-muted">
              {CleanText(English(s.flavor_text_entries)?.flavor_text)}
            </p>
          )}
        </Link>
      )}
    </div>
  );
}
