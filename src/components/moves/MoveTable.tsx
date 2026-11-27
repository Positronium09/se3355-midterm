import { Link } from "react-router";
import type { ReactNode } from "react";
import type { Move } from "../../services/api";
import { Pretty } from "../../lib/format";
import { useFetch, useInView } from "../../lib/hooks";
import { DamageClass, TypeBadge } from "../common/TypeBadge";

export interface MoveTableRow {
  key: string;
  name: string;
  lead?: ReactNode;
}

const COLS = "grid-cols-[minmax(0,1fr)_72px_40px_36px_36px_28px]";
const COLS_LEAD = "grid-cols-[36px_minmax(0,1fr)_72px_40px_36px_36px_28px]";

export function MoveTable({
  rows,
  leadLabel,
  activeName,
  stickyHeader,
}: {
  rows: MoveTableRow[];
  leadLabel?: string;
  activeName?: string;
  stickyHeader?: boolean;
}) {
  const cols = leadLabel ? COLS_LEAD : COLS;
  return (
    <div className="text-sm">
      <div
        className={`grid ${cols} items-center gap-2 border-b border-grid bg-panel px-2 py-1.5 text-[11px] uppercase tracking-wider text-muted ${
          stickyHeader ? "sticky top-0 z-10" : ""
        }`}
      >
        {leadLabel && <span>{leadLabel}</span>}
        <span>move</span>
        <span>type</span>
        <span>cat</span>
        <span className="text-right">pow</span>
        <span className="text-right">acc</span>
        <span className="text-right">pp</span>
      </div>
      {rows.map(row => (
        <MoveRow
          key={row.key}
          row={row}
          cols={cols}
          hasLead={!!leadLabel}
          active={row.name === activeName}
        />
      ))}
    </div>
  );
}

function MoveRow({
  row,
  cols,
  hasLead,
  active,
}: {
  row: MoveTableRow;
  cols: string;
  hasLead: boolean;
  active: boolean;
}) {
  const [ref, inView] = useInView<HTMLAnchorElement>();
  const move = useFetch<Move>(inView ? `/move/${row.name}` : null);
  const m = move.data;
  const dash = m ? "-" : "";

  return (
    <Link
      ref={ref}
      to={`/moves/${row.name}`}
      className={`grid ${cols} min-h-9 items-center gap-2 border-b border-line px-2 py-1 hover:bg-panel-2 ${
        active ? "bg-panel-2 shadow-[inset_2px_0_0_var(--accent)]" : ""
      }`}
    >
      {hasLead && <span className="tabular-nums text-muted">{row.lead}</span>}
      <span className={`truncate ${active ? "text-accent" : ""}`}>
        {Pretty(row.name)}
      </span>
      <span>{m && <TypeBadge type={m.type.name} small />}</span>
      <span>{m && <DamageClass name={m.damage_class.name} />}</span>
      <span className="text-right tabular-nums">{m?.power ?? dash}</span>
      <span className="text-right tabular-nums">{m?.accuracy ?? dash}</span>
      <span className="text-right tabular-nums text-muted">
        {m?.pp ?? dash}
      </span>
    </Link>
  );
}
