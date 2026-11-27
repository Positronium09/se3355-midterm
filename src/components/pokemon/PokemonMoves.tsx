import { useMemo, useState } from "react";
import { IdFromUrl, type Pokemon } from "../../services/api";
import { INPUT_CLASS, LEARN_METHOD_ORDER, Pretty } from "../../lib/format";
import { Section } from "../common/Common";
import { MoveTable } from "../moves/MoveTable";

function MethodRank(method: string): number {
  const i = LEARN_METHOD_ORDER.indexOf(method);
  return i < 0 ? LEARN_METHOD_ORDER.length : i;
}

export function PokemonMoves({ pokemon }: { pokemon: Pokemon }) {
  const versionGroups = useMemo(() => {
    const ids = new Map<string, number>();
    for (const m of pokemon.moves)
      for (const d of m.version_group_details)
        ids.set(d.version_group.name, IdFromUrl(d.version_group.url));
    return [...ids.entries()].sort((a, b) => a[1] - b[1]).map(([name]) => name);
  }, [pokemon]);

  const [vgPick, setVgPick] = useState("");
  const vg = versionGroups.includes(vgPick)
    ? vgPick
    : (versionGroups.at(-1) ?? "");

  const byMethod = useMemo(() => {
    const out = new Map<string, { name: string; level: number }[]>();
    for (const m of pokemon.moves) {
      for (const d of m.version_group_details) {
        if (d.version_group.name !== vg) continue;
        const method = d.move_learn_method.name;
        if (!out.has(method)) out.set(method, []);
        out.get(method)!.push({ name: m.move.name, level: d.level_learned_at });
      }
    }
    for (const list of out.values())
      list.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
    return out;
  }, [pokemon, vg]);

  const methods = [...byMethod.keys()].sort(
    (a, b) => MethodRank(a) - MethodRank(b)
  );
  const [methodPick, setMethodPick] = useState("level-up");
  const method = methods.includes(methodPick) ? methodPick : (methods[0] ?? "");
  const rows = byMethod.get(method) ?? [];
  const isLevelUp = method === "level-up";

  if (versionGroups.length === 0) {
    return (
      <Section title="Moves">
        <div className="text-sm text-muted">no move data for this pokemon</div>
      </Section>
    );
  }

  return (
    <Section
      title="Moves"
      right={
        <select
          value={vg}
          onChange={e => setVgPick(e.target.value)}
          className={INPUT_CLASS}
        >
          {[...versionGroups].reverse().map(name => (
            <option key={name} value={name}>
              {Pretty(name)}
            </option>
          ))}
        </select>
      }
    >
      <div className="mb-3 flex flex-wrap gap-1">
        {methods.map(name => (
          <button
            key={name}
            onClick={() => setMethodPick(name)}
            className={`rounded-sm border px-2.5 py-1 text-xs ${
              name === method
                ? "border-accent bg-panel-2 text-accent"
                : "border-grid text-muted hover:border-limit hover:text-text"
            }`}
          >
            {Pretty(name)}{" "}
            <span className="text-limit">{byMethod.get(name)!.length}</span>
          </button>
        ))}
      </div>
      <MoveTable
        leadLabel={isLevelUp ? "lv" : undefined}
        rows={rows.map(r => ({
          key: `${r.name}-${r.level}`,
          name: r.name,
          lead: isLevelUp ? (r.level === 0 ? "evo" : r.level) : undefined,
        }))}
      />
    </Section>
  );
}
