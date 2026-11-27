import type { CSSProperties, ReactNode } from "react";
import type { ArtworkInfo } from "../../services/artwork";

const PERSON_M = 1.7;
const PERSON_KG = 70;
const STAGE_PX = 220;

export function SizeComparison({
  name,
  heightDm,
  weightHg,
  artUrl,
  info,
}: {
  name: string;
  heightDm: number;
  weightHg: number;
  artUrl: string;
  info?: ArtworkInfo;
}) {
  const meters = heightDm / 10;
  const kg = weightHg / 10;
  const scale = STAGE_PX / Math.max(meters, PERSON_M);

  const boxH = Math.max(2, meters * scale);
  const frame = info ?? { color: "", top: 0, bottom: 1, left: 0, right: 1 };
  const fullPx = boxH / (frame.bottom - frame.top);
  const boxW = (frame.right - frame.left) * fullPx;
  const mask = `url("${artUrl}")`;
  const maskSize = `${fullPx}px ${fullPx}px`;
  const maskPosition = `${-frame.left * fullPx}px ${-frame.top * fullPx}px`;
  const silhouette: CSSProperties = {
    width: boxW,
    height: boxH,
    background: frame.color || "var(--muted)",
    maskImage: mask,
    maskSize,
    maskPosition,
    maskRepeat: "no-repeat",
    WebkitMaskImage: mask,
    WebkitMaskSize: maskSize,
    WebkitMaskPosition: maskPosition,
    WebkitMaskRepeat: "no-repeat",
  };

  const personH = PERSON_M * scale;

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <div
          className="mx-auto flex w-max min-w-full items-end justify-center gap-12 border-b border-limit px-4"
          style={{ minHeight: STAGE_PX + 40 }}
        >
          <Figure label="person" meters={PERSON_M}>
            <svg
              viewBox="0 0 40 100"
              width={personH * 0.4}
              height={personH}
              className="block fill-muted"
            >
              <circle cx="20" cy="7.5" r="7.5" />
              <rect x="11" y="17" width="18" height="34" rx="3" />
              <rect x="4" y="18" width="6" height="30" rx="3" />
              <rect x="30" y="18" width="6" height="30" rx="3" />
              <rect x="11.5" y="49" width="7.5" height="51" rx="3" />
              <rect x="21" y="49" width="7.5" height="51" rx="3" />
            </svg>
          </Figure>
          <Figure label={name} meters={meters}>
            {info ? (
              <div
                style={silhouette}
                role="img"
                aria-label={`${name} silhouette`}
              />
            ) : (
              <div style={{ width: boxH, height: boxH }} />
            )}
          </Figure>
        </div>
      </div>
      <div className="space-y-1 text-sm text-muted">
        <p>
          {Math.abs(meters - PERSON_M) < 0.05
            ? `about as tall as a ${PERSON_M} m person`
            : meters > PERSON_M
              ? `${(meters / PERSON_M).toFixed(1)}x taller than a ${PERSON_M} m person`
              : `${(PERSON_M / meters).toFixed(1)}x shorter than a ${PERSON_M} m person`}
        </p>
        <p>
          {kg >= PERSON_KG
            ? `weighs as much as ${(kg / PERSON_KG).toFixed(1)} people (${PERSON_KG} kg each)`
            : `weighs ${Math.max(1, Math.round((kg / PERSON_KG) * 100))}% of a ${PERSON_KG} kg person`}
        </p>
      </div>
    </div>
  );
}

function Figure({
  label,
  meters,
  children,
}: {
  label: string;
  meters: number;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[11px] text-muted">{meters.toFixed(1)} m</span>
      <span className="mb-1 text-xs">{label}</span>
      {children}
    </div>
  );
}
