import type { Ability } from "../../services/api";
import { CleanText, English, GenerationLabel, Pretty } from "../../lib/format";
import { useFetch } from "../../lib/hooks";
import {
  BackLink,
  ErrorNote,
  Loading,
  PokemonGridSection,
  Section,
} from "../common/Common";

export function AbilityDetail({ name }: { name: string }) {
  const ability = useFetch<Ability>(`/ability/${name}`);

  if (ability.error) return <ErrorNote text={`no ability called "${name}"`} />;
  if (!ability.data) return <Loading />;

  const a = ability.data;
  const effect = CleanText(English(a.effect_entries)?.effect);
  const flavor = CleanText(English(a.flavor_text_entries)?.flavor_text);
  const holders = a.pokemon.map(p => ({
    ...p.pokemon,
    note: p.is_hidden ? "hidden" : undefined,
  }));
  const hiddenCount = a.pokemon.filter(p => p.is_hidden).length;

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4">
      <BackLink to="/abilities" label="abilities" />

      <div className="space-y-3 rounded-sm border border-line bg-panel p-4">
        <div className="text-sm text-muted">
          ability #{a.id} - {GenerationLabel(a.generation.name)}
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          {English(a.names)?.name ?? Pretty(a.name)}
        </h1>
        {flavor && (
          <p className="max-w-prose text-sm leading-relaxed">{flavor}</p>
        )}
        <div className="text-xs text-muted">
          {a.pokemon.length} pokemon - {hiddenCount} as a hidden ability
        </div>
      </div>

      {effect && (
        <Section title="Effect">
          <p className="max-w-prose text-sm leading-relaxed">{effect}</p>
        </Section>
      )}

      <PokemonGridSection title="Pokemon with this ability" entries={holders} />
    </div>
  );
}
