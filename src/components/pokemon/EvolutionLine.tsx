import { Link } from "react-router";
import {
  IdFromUrl,
  SpriteUrl,
  type ChainLink,
  type EvolutionChain,
  type EvolutionDetail,
} from "../../services/api";
import { DescribeEvolution, DexNo, Pretty } from "../../lib/format";
import { useFetch } from "../../lib/hooks";
import { ErrorNote, Loading } from "../common/Common";

export function EvolutionLine({
  url,
  currentSpecies,
}: {
  url: string;
  currentSpecies: string;
}) {
  const chain = useFetch<EvolutionChain>(url);

  if (chain.error)
    return <ErrorNote text="could not load the evolution chain" />;
  if (!chain.data) return <Loading />;

  const root = chain.data.chain;
  return (
    <div className="overflow-x-auto">
      <div className="w-max">
        <EvoTree link={root} current={currentSpecies} />
      </div>
      {root.evolves_to.length === 0 && (
        <div className="mt-2 text-xs text-muted">
          this pokemon does not evolve
        </div>
      )}
    </div>
  );
}

function EvoTree({ link, current }: { link: ChainLink; current: string }) {
  return (
    <div className="flex items-center">
      <EvoStage link={link} active={link.species.name === current} />
      {link.evolves_to.length > 0 && (
        <div className="flex flex-col gap-2">
          {link.evolves_to.map(child => (
            <div key={child.species.name} className="flex items-center">
              <EvoArrow details={child.evolution_details} />
              <EvoTree link={child} current={current} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EvoStage({ link, active }: { link: ChainLink; active: boolean }) {
  const id = IdFromUrl(link.species.url);
  return (
    <Link
      to={`/pokemon/${id}`}
      className={`flex w-28 shrink-0 flex-col items-center rounded-sm border px-2 py-2 hover:border-limit ${
        active ? "border-accent bg-panel-2" : "border-grid bg-bg"
      }`}
    >
      <img
        src={SpriteUrl(id)}
        alt=""
        loading="lazy"
        width={72}
        height={72}
        className="pixelated h-[72px] w-[72px]"
      />
      <span className="text-[11px] text-muted">{DexNo(id)}</span>
      <span
        className={`max-w-full truncate text-sm ${active ? "text-accent" : ""}`}
      >
        {Pretty(link.species.name)}
      </span>
      {link.is_baby && (
        <span className="text-[10px] uppercase text-muted">baby</span>
      )}
    </Link>
  );
}

function EvoArrow({ details }: { details: EvolutionDetail[] }) {
  const sorted = [...details].sort(
    (a, b) => Number(!!a.location) - Number(!!b.location)
  );
  const all = [...new Set(sorted.map(DescribeEvolution).filter(Boolean))];
  const shown = all.slice(0, 2);
  const extra = all.length - shown.length;

  return (
    <div
      className="flex w-36 shrink-0 flex-col items-center px-2"
      title={all.join("\n")}
    >
      <div className="text-center text-[11px] leading-tight text-muted">
        {shown.map(text => (
          <div key={text}>{text}</div>
        ))}
        {extra > 0 && <div className="text-limit">+{extra} more</div>}
      </div>
      <div className="flex w-full items-center text-limit">
        <div className="h-px flex-1 bg-limit" />
      </div>
    </div>
  );
}
