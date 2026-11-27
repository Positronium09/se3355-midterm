import type { TypeDetail } from "../../services/api";
import { ATTACK_TYPES } from "../../lib/format";
import { useFetch } from "../../lib/hooks";
import { ErrorNote, Loading } from "../common/Common";
import { TypeBadge } from "../common/TypeBadge";

const GROUPS: { mult: number; label: string; text: string; color: string }[] = [
  { mult: 4, label: "4x", text: "weak", color: "#f0716b" },
  { mult: 2, label: "2x", text: "weak", color: "#e8a06b" },
  { mult: 0.5, label: "x/2", text: "resists", color: "#7ac74c" },
  { mult: 0.25, label: "x/4", text: "resists", color: "#4fbf8f" },
  { mult: 0, label: "0x", text: "immune", color: "var(--accent)" },
];

export function TypeMatchups({ types }: { types: string[] }) {
  const first = useFetch<TypeDetail>(types[0] ? `/type/${types[0]}` : null);
  const second = useFetch<TypeDetail>(types[1] ? `/type/${types[1]}` : null);

  if (first.error || second.error)
    return <ErrorNote text="could not load type data" />;
  if (first.loading || second.loading || !first.data) return <Loading />;

  const mult: Record<string, number> = {};
  for (const t of ATTACK_TYPES) mult[t] = 1;
  for (const def of [first.data, second.data]) {
    if (!def) continue;
    const r = def.damage_relations;
    for (const t of r.double_damage_from) if (t.name in mult) mult[t.name] *= 2;
    for (const t of r.half_damage_from) if (t.name in mult) mult[t.name] *= 0.5;
    for (const t of r.no_damage_from) if (t.name in mult) mult[t.name] = 0;
  }

  const neutral = ATTACK_TYPES.filter(t => mult[t] === 1);

  return (
    <div className="space-y-2 text-sm">
      {GROUPS.map(group => {
        const hits = ATTACK_TYPES.filter(t => mult[t] === group.mult);
        if (hits.length === 0) return null;
        return (
          <div
            key={group.label}
            className="grid grid-cols-[88px_1fr] items-start gap-3"
          >
            <span className="pt-px" style={{ color: group.color }}>
              {group.label}{" "}
              <span className="text-xs text-muted">{group.text}</span>
            </span>
            <div className="flex flex-wrap gap-1">
              {hits.map(t => (
                <TypeBadge key={t} type={t} small />
              ))}
            </div>
          </div>
        );
      })}
      <div className="grid grid-cols-[88px_1fr] items-start gap-3">
        <span className="pt-px text-muted">
          1x <span className="text-xs">normal</span>
        </span>
        <div className="flex flex-wrap gap-1 opacity-60">
          {neutral.map(t => (
            <TypeBadge key={t} type={t} small />
          ))}
        </div>
      </div>
      <p className="pt-1 text-xs text-limit">
        damage taken from each attacking type, abilities such as levitate are
        not included
      </p>
    </div>
  );
}
