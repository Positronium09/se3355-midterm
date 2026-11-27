import type { ReactNode } from "react";
import type { Move } from "../../services/api";
import { CleanText, English, GenerationLabel, Pretty } from "../../lib/format";
import { useFetch } from "../../lib/hooks";
import {
  BackLink,
  ErrorNote,
  Loading,
  PokemonGridSection,
  Section,
} from "../common/Common";
import { DamageClass, TypeBadge } from "../common/TypeBadge";

export function MoveDetail({ name }: { name: string }) {
  const move = useFetch<Move>(`/move/${name}`);

  if (move.error) return <ErrorNote text={`no move called "${name}"`} />;
  if (!move.data) return <Loading />;

  const m = move.data;
  const effectEntry = English(m.effect_entries);
  const chance = String(m.effect_chance ?? "");
  const effect = CleanText(
    effectEntry?.effect.replaceAll("$effect_chance", chance)
  );
  const flavor = CleanText(English(m.flavor_text_entries)?.flavor_text);

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4">
      <BackLink to="/moves" label="moves" />

      <div className="space-y-3 rounded-sm border border-line bg-panel p-4">
        <div className="text-sm text-muted">
          move #{m.id} - {GenerationLabel(m.generation.name)}
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          {English(m.names)?.name ?? Pretty(m.name)}
        </h1>
        <div className="flex items-center gap-3">
          <TypeBadge type={m.type.name} />
          <DamageClass name={m.damage_class.name} long />
        </div>
        {flavor && (
          <p className="max-w-prose text-sm leading-relaxed">{flavor}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
        <Stat label="Power" value={m.power ?? "-"} />
        <Stat
          label="Accuracy"
          value={m.accuracy != null ? `${m.accuracy}%` : "-"}
        />
        <Stat label="PP" value={m.pp ?? "-"} />
        <Stat
          label="Priority"
          value={m.priority > 0 ? `+${m.priority}` : m.priority}
        />
        <Stat
          label="Effect %"
          value={m.effect_chance != null ? `${m.effect_chance}%` : "-"}
        />
        <Stat label="Target" value={Pretty(m.target.name)} small />
      </div>

      {effect && (
        <Section title="Effect">
          <p className="max-w-prose text-sm leading-relaxed">{effect}</p>
        </Section>
      )}

      <PokemonGridSection title="Learned by" entries={m.learned_by_pokemon} />
    </div>
  );
}

function Stat({
  label,
  value,
  small,
}: {
  label: string;
  value: ReactNode;
  small?: boolean;
}) {
  return (
    <div className="rounded-sm border border-line bg-panel px-3 py-2">
      <div className="text-[11px] uppercase tracking-wider text-muted">
        {label}
      </div>
      <div
        className={
          small ? "truncate text-sm leading-7" : "text-xl tabular-nums"
        }
      >
        {value}
      </div>
    </div>
  );
}
