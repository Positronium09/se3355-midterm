export const API_BASE: string = "https://pokeapi.co/api/v2";
const POKEMON_LIST_API_URL: string = API_BASE + "/pokemon";
export const SPECIES_LIST_PATH: string = "/pokemon-species?limit=2000";
export const MOVE_LIST_PATH: string = "/move?limit=2000";
export const ABILITY_LIST_PATH: string = "/ability?limit=1000";
export const GENERATION_LIST_PATH: string = "/generation";
const SPRITE_BASE: string =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";

export interface NamedResource {
  name: string;
  url: string;
}

export interface NamedResourceList {
  count: number;
  next: string | null;
  previous: string | null;
  results: NamedResource[];
}

interface LocalizedName {
  name: string;
  language: NamedResource;
}

export interface PokemonListResultEntry {
  name: string;
  url: string;
}

export interface PokemonListResult {
  count: number;
  next: string | undefined;
  prev: string | undefined;
  results: PokemonListResultEntry[];
}

export interface PokemonMoveVersion {
  level_learned_at: number;
  move_learn_method: NamedResource;
  version_group: NamedResource;
}

export interface Pokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number | null;
  species: NamedResource;
  types: { slot: number; type: NamedResource }[];
  stats: { base_stat: number; effort: number; stat: NamedResource }[];
  abilities: { ability: NamedResource; is_hidden: boolean; slot: number }[];
  moves: { move: NamedResource; version_group_details: PokemonMoveVersion[] }[];
  sprites: {
    front_default: string | null;
    front_shiny: string | null;
    other?: {
      "official-artwork"?: {
        front_default: string | null;
        front_shiny: string | null;
      };
    };
  };
  cries?: { latest: string | null; legacy: string | null };
}

export interface Species {
  id: number;
  name: string;
  names: LocalizedName[];
  genera: { genus: string; language: NamedResource }[];
  flavor_text_entries: {
    flavor_text: string;
    language: NamedResource;
    version: NamedResource;
  }[];
  evolution_chain: { url: string } | null;
  varieties: { is_default: boolean; pokemon: NamedResource }[];
  is_legendary: boolean;
  is_mythical: boolean;
  is_baby: boolean;
  capture_rate: number;
  base_happiness: number | null;
  gender_rate: number;
  egg_groups: NamedResource[];
  growth_rate: NamedResource;
  habitat: NamedResource | null;
  generation: NamedResource;
}

export interface EvolutionDetail {
  trigger: NamedResource | null;
  min_level: number | null;
  item: NamedResource | null;
  held_item: NamedResource | null;
  known_move: NamedResource | null;
  known_move_type: NamedResource | null;
  location: NamedResource | null;
  party_species: NamedResource | null;
  party_type: NamedResource | null;
  trade_species: NamedResource | null;
  min_happiness: number | null;
  min_affection: number | null;
  min_beauty: number | null;
  gender: number | null;
  relative_physical_stats: number | null;
  time_of_day: string;
  needs_overworld_rain: boolean;
  turn_upside_down: boolean;
  used_move?: NamedResource | null;
  min_move_count?: number | null;
  min_steps?: number | null;
  min_damage_taken?: number | null;
  near_special_rock?: boolean;
}

export interface ChainLink {
  is_baby: boolean;
  species: NamedResource;
  evolution_details: EvolutionDetail[];
  evolves_to: ChainLink[];
}

export interface EvolutionChain {
  id: number;
  chain: ChainLink;
}

export interface Move {
  id: number;
  name: string;
  names: LocalizedName[];
  accuracy: number | null;
  power: number | null;
  pp: number | null;
  priority: number;
  effect_chance: number | null;
  type: NamedResource;
  damage_class: NamedResource;
  target: NamedResource;
  generation: NamedResource;
  effect_entries: {
    effect: string;
    short_effect: string;
    language: NamedResource;
  }[];
  flavor_text_entries: {
    flavor_text: string;
    language: NamedResource;
    version_group: NamedResource;
  }[];
  learned_by_pokemon: NamedResource[];
}

export interface Ability {
  id: number;
  name: string;
  names: LocalizedName[];
  is_main_series: boolean;
  generation: NamedResource;
  effect_entries: {
    effect: string;
    short_effect: string;
    language: NamedResource;
  }[];
  flavor_text_entries: {
    flavor_text: string;
    language: NamedResource;
    version_group: NamedResource;
  }[];
  pokemon: { is_hidden: boolean; slot: number; pokemon: NamedResource }[];
}

export interface GenerationDetail {
  id: number;
  name: string;
  abilities: NamedResource[];
  moves: NamedResource[];
  pokemon_species: NamedResource[];
}

export interface TypeDetail {
  id: number;
  name: string;
  pokemon: { slot: number; pokemon: NamedResource }[];
  moves: NamedResource[];
  damage_relations: {
    double_damage_from: NamedResource[];
    half_damage_from: NamedResource[];
    no_damage_from: NamedResource[];
    double_damage_to: NamedResource[];
    half_damage_to: NamedResource[];
    no_damage_to: NamedResource[];
  };
}

const MAX_CONCURRENT = 8;
const cache = new Map<string, Promise<unknown>>();
const waiting: (() => void)[] = [];
let active = 0;

async function Limited<T>(task: () => Promise<T>): Promise<T> {
  if (active >= MAX_CONCURRENT) {
    await new Promise<void>(resolve => waiting.push(resolve));
  }
  active++;
  try {
    return await task();
  } finally {
    active--;
    waiting.shift()?.();
  }
}

export function FetchJson<T>(pathOrUrl: string): Promise<T> {
  const url = pathOrUrl.startsWith("http") ? pathOrUrl : API_BASE + pathOrUrl;
  let promise = cache.get(url);
  if (!promise) {
    promise = Limited(async () => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      return response.json();
    });
    promise.catch(() => cache.delete(url));
    cache.set(url, promise);
  }
  return promise as Promise<T>;
}

export async function FetchPokemonList(
  limit: number,
  offset: number = 0
): Promise<PokemonListResult | undefined> {
  try {
    return await FetchJson<PokemonListResult>(
      POKEMON_LIST_API_URL +
        "?" +
        new URLSearchParams({
          limit: limit.toString(),
          offset: offset.toString(),
        })
    );
  } catch (error) {
    console.log(error);
    return undefined;
  }
}

export function IdFromUrl(url: string): number {
  const match = url.match(/\/(\d+)\/?$/);
  return match ? Number(match[1]) : 0;
}

export function SpriteUrl(id: number): string {
  return `${SPRITE_BASE}/${id}.png`;
}

export function ArtworkUrl(id: number, shiny = false): string {
  return `${SPRITE_BASE}/other/official-artwork/${shiny ? "shiny/" : ""}${id}.png`;
}
