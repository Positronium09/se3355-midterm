import type { EvolutionDetail, NamedResource } from "../services/api";

export const TYPE_COLORS: Record<string, string> = {
  normal: "#a8a77a",
  fire: "#ee8130",
  water: "#6390f0",
  electric: "#f7d02c",
  grass: "#7ac74c",
  ice: "#96d9d6",
  fighting: "#c22e28",
  poison: "#a33ea1",
  ground: "#e2bf65",
  flying: "#a98ff3",
  psychic: "#f95587",
  bug: "#a6b91a",
  rock: "#b6a136",
  ghost: "#735797",
  dragon: "#6f35fc",
  dark: "#705746",
  steel: "#b7b7ce",
  fairy: "#d685ad",
  stellar: "#40b5a5",
};

export const DAMAGE_CLASS_COLORS: Record<string, string> = {
  physical: "#e8764a",
  special: "#6a8fe8",
  status: "#7d8aa0",
};

export const HIDDEN_TYPES = new Set(["unknown", "shadow", "stellar"]);

export const ATTACK_TYPES = Object.keys(TYPE_COLORS).filter(
  t => !HIDDEN_TYPES.has(t)
);

export const STAT_ORDER = [
  "hp",
  "attack",
  "defense",
  "special-attack",
  "special-defense",
  "speed",
];

export const NATURES: {
  name: string;
  up: string | null;
  down: string | null;
}[] = [
  ["hardy", null, null],
  ["lonely", "attack", "defense"],
  ["brave", "attack", "speed"],
  ["adamant", "attack", "special-attack"],
  ["naughty", "attack", "special-defense"],
  ["bold", "defense", "attack"],
  ["docile", null, null],
  ["relaxed", "defense", "speed"],
  ["impish", "defense", "special-attack"],
  ["lax", "defense", "special-defense"],
  ["timid", "speed", "attack"],
  ["hasty", "speed", "defense"],
  ["serious", null, null],
  ["jolly", "speed", "special-attack"],
  ["naive", "speed", "special-defense"],
  ["modest", "special-attack", "attack"],
  ["mild", "special-attack", "defense"],
  ["quiet", "special-attack", "speed"],
  ["bashful", null, null],
  ["rash", "special-attack", "special-defense"],
  ["calm", "special-defense", "attack"],
  ["gentle", "special-defense", "defense"],
  ["sassy", "special-defense", "speed"],
  ["careful", "special-defense", "special-attack"],
  ["quirky", null, null],
].map(([name, up, down]) => ({ name: name!, up, down }));

export const STAT_LABELS: Record<string, string> = {
  hp: "HP",
  attack: "Atk",
  defense: "Def",
  "special-attack": "SpA",
  "special-defense": "SpD",
  speed: "Spe",
};

export const LEARN_METHOD_ORDER = ["level-up", "machine", "egg", "tutor"];

export const INPUT_CLASS =
  "rounded-sm border border-grid bg-panel-2 px-2 py-1.5 text-sm text-text outline-none placeholder:text-muted hover:border-limit focus:border-accent";

export function Pretty(name: string | null | undefined): string {
  if (!name) return "";
  return name
    .split("-")
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function GenerationLabel(name: string): string {
  return "gen " + name.replace("generation-", "").toUpperCase();
}

export function DexNo(id: number): string {
  return "#" + String(id).padStart(4, "0");
}

export function English<T extends { language: NamedResource }>(
  entries: T[] | undefined
): T | undefined {
  return entries?.filter(e => e.language.name === "en").at(-1);
}

export function CleanText(text: string | undefined): string {
  if (!text) return "";
  return text
    .replace(/\u00ad\s*/g, "")
    .replace(
      /\[([^\]]*)\]\{[^:}]*:([^}]*)\}/g,
      (_, label: string, key: string) => label || Pretty(key)
    )
    .replace(/\s+/g, " ")
    .trim();
}

export function DescribeEvolution(d: EvolutionDetail): string {
  const parts: string[] = [];
  const trigger = d.trigger?.name;

  if (trigger === "level-up")
    parts.push(d.min_level ? `lv ${d.min_level}` : "level up");
  else if (trigger === "use-item") parts.push(`use ${Pretty(d.item?.name)}`);
  else if (trigger === "trade") parts.push("trade");
  else if (trigger) parts.push(trigger.replace(/-/g, " "));

  if (trigger !== "use-item" && d.item)
    parts.push(`with ${Pretty(d.item.name)}`);
  if (d.held_item) parts.push(`holding ${Pretty(d.held_item.name)}`);
  if (d.min_happiness) parts.push("high friendship");
  if (d.min_affection) parts.push("high affection");
  if (d.min_beauty) parts.push("high beauty");
  if (d.known_move) parts.push(`knowing ${Pretty(d.known_move.name)}`);
  if (d.known_move_type)
    parts.push(`knowing a ${Pretty(d.known_move_type.name)} move`);
  if (d.location) parts.push(`at ${Pretty(d.location.name)}`);
  if (d.party_species)
    parts.push(`with ${Pretty(d.party_species.name)} in party`);
  if (d.party_type)
    parts.push(`with a ${Pretty(d.party_type.name)} type in party`);
  if (d.trade_species) parts.push(`for ${Pretty(d.trade_species.name)}`);
  if (d.relative_physical_stats === 1) parts.push("Atk > Def");
  if (d.relative_physical_stats === 0) parts.push("Atk = Def");
  if (d.relative_physical_stats === -1) parts.push("Atk < Def");
  if (d.time_of_day) parts.push(`(${d.time_of_day})`);
  if (d.gender === 1) parts.push("(female)");
  if (d.gender === 2) parts.push("(male)");
  if (d.needs_overworld_rain) parts.push("in rain");
  if (d.used_move)
    parts.push(
      `after using ${Pretty(d.used_move.name)}${d.min_move_count ? ` x${d.min_move_count}` : ""}`
    );
  if (d.min_steps) parts.push(`after ${d.min_steps} steps`);
  if (d.min_damage_taken)
    parts.push(`after taking ${d.min_damage_taken} damage`);
  if (d.near_special_rock) parts.push("near a special rock");
  if (d.turn_upside_down) parts.push("console upside down");

  return parts.join(" ");
}

export function GenderText(rate: number): string {
  if (rate < 0) return "genderless";
  const female = (rate / 8) * 100;
  return `${100 - female}M - ${female}F`;
}
