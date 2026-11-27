import { useMemo, useState } from "react";
import {
  MOVE_LIST_PATH,
  type NamedResourceList,
  type TypeDetail,
} from "../../services/api";
import { INPUT_CLASS } from "../../lib/format";
import { useFetch, useIncrementalCount } from "../../lib/hooks";
import { ErrorNote, Loading, Sentinel, TypeSelect } from "../common/Common";
import { MoveTable } from "./MoveTable";

export function MoveList({ selected }: { selected?: string }) {
  const moves = useFetch<NamedResourceList>(MOVE_LIST_PATH);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const typeData = useFetch<TypeDetail>(type ? `/type/${type}` : null);

  const typeMoves = useMemo(
    () =>
      typeData.data ? new Set(typeData.data.moves.map(m => m.name)) : null,
    [typeData.data]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/\s+/g, "-");
    return (moves.data?.results ?? [])
      .map(m => m.name)
      .filter(
        name => (!type || typeMoves?.has(name)) && (!q || name.includes(q))
      )
      .sort();
  }, [moves.data, query, type, typeMoves]);

  const [count, more] = useIncrementalCount(`${query}|${type}`);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 space-y-2 border-b border-line p-3">
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="search moves"
          className={`${INPUT_CLASS} w-full`}
        />
        <div className="flex items-center gap-2">
          <TypeSelect value={type} onChange={setType} />
          <span className="ml-auto text-xs text-muted">
            {moves.data ? `${filtered.length} moves` : ""}
          </span>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {moves.error && <ErrorNote text="could not load moves" />}
        {(moves.loading || typeData.loading) && <Loading />}
        {moves.data && !typeData.loading && (
          <>
            <MoveTable
              stickyHeader
              activeName={selected}
              rows={filtered.slice(0, count).map(name => ({ key: name, name }))}
            />
            {count < filtered.length && (
              <Sentinel key={count} onVisible={more} />
            )}
          </>
        )}
      </div>
    </div>
  );
}
