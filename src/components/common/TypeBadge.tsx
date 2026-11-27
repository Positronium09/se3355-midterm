import { DAMAGE_CLASS_COLORS, TYPE_COLORS } from "../../lib/format";

export function TypeBadge({ type, small }: { type: string; small?: boolean }) {
  const color = TYPE_COLORS[type] ?? "#7d8aa0";
  return (
    <span
      className={`inline-block rounded-sm border text-center uppercase tracking-wider ${
        small ? "w-[68px] py-px text-[10px]" : "px-2 py-0.5 text-xs"
      }`}
      style={{
        color: `color-mix(in srgb, ${color} 75%, white)`,
        background: `color-mix(in srgb, ${color} 16%, transparent)`,
        borderColor: `color-mix(in srgb, ${color} 45%, transparent)`,
      }}
    >
      {type}
    </span>
  );
}

const DAMAGE_CLASS_SHORT: Record<string, string> = {
  physical: "phys",
  special: "spec",
  status: "stat",
};

export function DamageClass({ name, long }: { name: string; long?: boolean }) {
  return (
    <span
      className="text-xs uppercase tracking-wider"
      style={{ color: DAMAGE_CLASS_COLORS[name] }}
      title={name}
    >
      {long ? name : (DAMAGE_CLASS_SHORT[name] ?? name)}
    </span>
  );
}
