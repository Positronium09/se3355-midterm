import { useEffect, useRef, useState, type ReactNode } from "react";

const IDLE_MS = 60000;
const MELT_MS = 10000;
const UNMELT_MS = 300;
const SLOWEST_COLUMN = 0.3;
const ACTIVITY_EVENTS = [
  "mousemove",
  "pointerdown",
  "keydown",
  "wheel",
  "touchstart",
  "scroll",
];

export function IdleMelt({
  enabled,
  className,
  children,
}: {
  enabled: boolean;
  className: string;
  children: ReactNode;
}) {
  const [melting, setMelting] = useState(false);
  const [melted, setMelted] = useState(false);
  const displaceRef = useRef<SVGFEDisplacementMapElement>(null);
  const noiseRef = useRef<SVGFETurbulenceElement>(null);

  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let lastActivity = performance.now();
    let phase: "idle" | "melting" | "unmelting" = "idle";
    let scale = 0;
    let frame = 0;

    const apply = (value: number) => {
      scale = value;
      displaceRef.current?.setAttribute("scale", String(value));
    };

    const melt = () => {
      phase = "melting";
      noiseRef.current?.setAttribute(
        "seed",
        String(Math.floor(Math.random() * 1000))
      );
      apply(0);
      setMelting(true);
      const start = performance.now();
      const end = (window.innerHeight / (0.5 * SLOWEST_COLUMN)) * 1.05;
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / MELT_MS);
        apply(t * t * end);
        if (t < 1) frame = requestAnimationFrame(step);
        else setMelted(true);
      };
      frame = requestAnimationFrame(step);
    };

    const unmelt = () => {
      phase = "unmelting";
      cancelAnimationFrame(frame);
      setMelted(false);
      const from = scale;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / UNMELT_MS);
        apply(from * (1 - t) ** 3);
        if (t < 1) {
          frame = requestAnimationFrame(step);
        } else {
          phase = "idle";
          setMelting(false);
          lastActivity = performance.now();
        }
      };
      frame = requestAnimationFrame(step);
    };

    const onActivity = () => {
      lastActivity = performance.now();
      if (phase === "melting") unmelt();
    };

    const timer = window.setInterval(() => {
      if (phase === "idle" && performance.now() - lastActivity >= IDLE_MS)
        melt();
    }, 1000);

    for (const name of ACTIVITY_EVENTS)
      window.addEventListener(name, onActivity, {
        capture: true,
        passive: true,
      });

    return () => {
      window.clearInterval(timer);
      cancelAnimationFrame(frame);
      for (const name of ACTIVITY_EVENTS)
        window.removeEventListener(name, onActivity, { capture: true });
      apply(0);
      setMelting(false);
      setMelted(false);
    };
  }, [enabled]);

  return (
    <>
      <svg aria-hidden width="0" height="0" className="absolute">
        <filter
          id="idle-melt"
          x="0"
          y="0"
          width="1"
          height="1"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            ref={noiseRef}
            type="fractalNoise"
            baseFrequency="0.012 0"
            numOctaves={2}
            seed={1}
            result="noise"
          />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 0.5  0 -0.7 0 0 0.525  0 0 0 0 0  0 0 0 0 1"
            result="map"
          />
          <feDisplacementMap
            ref={displaceRef}
            in="SourceGraphic"
            in2="map"
            scale={0}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
      <div
        className={className}
        style={melting ? { filter: "url(#idle-melt)" } : undefined}
      >
        {children}
      </div>
      {melting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <span
            className={`text-sm text-muted transition-opacity duration-1000 ${
              melted ? "opacity-100" : "opacity-0"
            }`}
          >
            move to unmelt
          </span>
        </div>
      )}
    </>
  );
}
