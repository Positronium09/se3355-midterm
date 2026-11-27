import { useState } from "react";
import type { Pokemon } from "../../services/api";
import {
  INPUT_CLASS,
  NATURES,
  STAT_LABELS,
  STAT_ORDER,
} from "../../lib/format";

const MAX_IV = 31;
const MAX_EV = 252;
const MAX_EV_TOTAL = 510;
const UP_COLOR = "var(--accent)";
const DOWN_COLOR = "#f0716b";

function Clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.floor(value) || 0));
}

function Fill(value: number): Record<string, number> {
  return Object.fromEntries(STAT_ORDER.map(s => [s, value]));
}

function CalcStat(
  stat: string,
  base: number,
  iv: number,
  ev: number,
  level: number,
  naturePct: number,
  isShedinja = false
): number {
  const core = Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100);
  if (stat === "hp") return isShedinja ? 1 : core + level + 10;
  return Math.floor(((core + 5) * naturePct) / 100);
}

export function StatCalculator({ pokemon }: { pokemon: Pokemon }) {
  const [level, setLevel] = useState(50);
  const [natureName, setNatureName] = useState("hardy");
  const [ivs, setIvs] = useState(() => Fill(MAX_IV));
  const [evs, setEvs] = useState(() => Fill(0));

  const nature = NATURES.find(n => n.name === natureName) ?? NATURES[0];
  const evTotal = STAT_ORDER.reduce((sum, s) => sum + evs[s], 0);
  const base: Record<string, number> = Object.fromEntries(
    pokemon.stats.map(st => [st.stat.name, st.base_stat])
  );
  const isShedinja = pokemon.name === "shedinja";

  const setEv = (stat: string, raw: number) => {
    const others = evTotal - evs[stat];
    const value = Clamp(raw, 0, Math.min(MAX_EV, MAX_EV_TOTAL - others));
    setEvs({ ...evs, [stat]: value });
  };

  const results = STAT_ORDER.map(stat => {
    const pct = nature.up === stat ? 110 : nature.down === stat ? 90 : 100;
    return {
      stat,
      pct,
      value: CalcStat(
        stat,
        base[stat] ?? 0,
        ivs[stat],
        evs[stat],
        level,
        pct,
        isShedinja
      ),
    };
  });
  const total = results.reduce((sum, r) => sum + r.value, 0);

  return (
    <div className="space-y-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2">
          <span className="text-muted">Lv</span>
          <input
            type="number"
            min={1}
            max={100}
            value={level}
            onChange={e => setLevel(Clamp(Number(e.target.value), 1, 100))}
            className={`${INPUT_CLASS} w-16 tabular-nums`}
          />
        </label>
        <select
          value={natureName}
          onChange={e => setNatureName(e.target.value)}
          className={INPUT_CLASS}
        >
          {NATURES.map(n => (
            <option key={n.name} value={n.name}>
              {n.name}
              {n.up && n.down
                ? ` (+${STAT_LABELS[n.up]} -${STAT_LABELS[n.down]})`
                : " (neutral)"}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-[40px_40px_minmax(0,1fr)_minmax(0,1fr)_48px] items-center gap-x-3 gap-y-1.5">
        <span className="text-[11px] uppercase tracking-wider text-muted">
          stat
        </span>
        <span className="text-right text-[11px] uppercase tracking-wider text-muted">
          base
        </span>
        <span className="text-[11px] uppercase tracking-wider text-muted">
          IV
        </span>
        <span className="text-[11px] uppercase tracking-wider text-muted">
          EV
        </span>
        <span className="text-right text-[11px] uppercase tracking-wider text-muted">
          stat
        </span>

        {results.map(({ stat, pct, value }) => {
          const color =
            pct > 100 ? UP_COLOR : pct < 100 ? DOWN_COLOR : undefined;
          return (
            <div key={stat} className="contents">
              <span className="text-muted" style={{ color }}>
                {STAT_LABELS[stat]}
                {pct > 100 ? "+" : pct < 100 ? "-" : ""}
              </span>
              <span className="text-right tabular-nums text-muted">
                {base[stat] ?? 0}
              </span>
              <input
                type="number"
                min={0}
                max={MAX_IV}
                value={ivs[stat]}
                onChange={e =>
                  setIvs({
                    ...ivs,
                    [stat]: Clamp(Number(e.target.value), 0, MAX_IV),
                  })
                }
                className={`${INPUT_CLASS} w-full tabular-nums`}
              />
              <input
                type="number"
                min={0}
                max={MAX_EV}
                step={4}
                value={evs[stat]}
                onChange={e => setEv(stat, Number(e.target.value))}
                className={`${INPUT_CLASS} w-full tabular-nums`}
              />
              <span
                className="text-right text-base tabular-nums"
                style={{ color }}
              >
                {value}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3 text-xs">
        <span className="text-muted">
          EVs {evTotal}/{MAX_EV_TOTAL}
        </span>
        <span className="ml-auto text-muted">
          total <span className="text-sm text-text">{total}</span>
        </span>
      </div>
      <div className="flex flex-wrap gap-1">
        <CalcButton onClick={() => setIvs(Fill(MAX_IV))}>IV 31</CalcButton>
        <CalcButton onClick={() => setIvs(Fill(0))}>IV 0</CalcButton>
        <CalcButton onClick={() => setEvs(Fill(0))}>clear EVs</CalcButton>
        <CalcButton onClick={() => setLevel(50)}>lv 50</CalcButton>
        <CalcButton onClick={() => setLevel(100)}>lv 100</CalcButton>
      </div>
      <p className="text-xs leading-relaxed text-limit">
        stat = ⌊(⌊(2*base + IV + ⌊EV/4⌋)*level/100⌋ + 5)*nature⌋
        <br />
        HP = ⌊(2*base + IV + ⌊EV/4⌋)*level/100⌋ + level + 10
      </p>
    </div>
  );
}

function CalcButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-sm border border-grid px-2 py-1 text-xs text-muted hover:border-limit hover:text-text"
    >
      {children}
    </button>
  );
}
