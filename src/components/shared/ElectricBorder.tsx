"use client";

import {
  type CSSProperties,
  type PropsWithChildren,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

const RADIUS = 16;

/** Four drifting noise layers: two vertical (seed 1) and two horizontal (seed 2). */
const noiseLayers = [
  { axis: "dy", seed: 1, reverse: false },
  { axis: "dy", seed: 1, reverse: true },
  { axis: "dx", seed: 2, reverse: false },
  { axis: "dx", seed: 2, reverse: true },
] as const;

/** Card frame whose border crackles like electricity. `color` is a 6-digit hex. */
export default function ElectricBorder({
  children,
  color,
}: PropsWithChildren<{ color: string }>) {
  const filterId = `electric-${useId().replace(/\W/g, "")}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ dx: 490, dy: 700 });

  // The noise travels exactly one card length per loop, so track the card size.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new ResizeObserver(() =>
      setSize({ dx: root.clientWidth || 1, dy: root.clientHeight || 1 }),
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  // Restart all layers together, otherwise a resize leaves them out of phase.
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-run when the size changes
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      for (const animation of svgRef.current?.querySelectorAll("animate") ??
        []) {
        (animation as SVGAnimateElement).beginElement();
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [size]);

  // The filter is expensive to repaint: only animate it while it is on screen,
  // and never for visitors who asked for reduced motion.
  useEffect(() => {
    const root = rootRef.current;
    const svg = svgRef.current;
    if (!root || !svg) return;
    svg.pauseAnimations();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) svg.unpauseAnimations();
      else svg.pauseAnimations();
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const border: CSSProperties = {
    borderRadius: RADIUS,
    border: `2px solid ${color}`,
  };

  return (
    <div
      ref={rootRef}
      className="relative isolate h-full"
      style={{ borderRadius: RADIUS }}
    >
      <svg
        ref={svgRef}
        className="fixed -left-[10000px] -top-[10000px] w-[10px] h-[10px] opacity-[0.001] pointer-events-none"
        aria-hidden="true"
        focusable="false"
      >
        <filter
          id={filterId}
          colorInterpolationFilters="sRGB"
          x="-200%"
          y="-200%"
          width="500%"
          height="500%"
        >
          {noiseLayers.map(({ axis, seed, reverse }, i) => (
            <NoiseLayer
              key={`${axis}-${reverse}`}
              axis={axis}
              seed={seed}
              values={reverse ? `0; -${size[axis]}` : `${size[axis]}; 0`}
              result={`noise${i}`}
            />
          ))}
          <feComposite in="noise0" in2="noise1" result="vertical" />
          <feComposite in="noise2" in2="noise3" result="horizontal" />
          <feBlend
            in="vertical"
            in2="horizontal"
            mode="color-dodge"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="15"
            xChannelSelector="R"
            yChannelSelector="B"
          />
        </filter>
      </svg>

      <div
        className="absolute inset-0 pointer-events-none -z-10 scale-[1.08] blur-[32px] opacity-30"
        style={{
          borderRadius: RADIUS,
          background: `linear-gradient(-30deg, ${color}cc, transparent, ${color})`,
        }}
      />

      <div className="relative h-full">{children}</div>

      <div className="absolute inset-0 pointer-events-none z-10">
        <div
          className="absolute inset-0"
          style={{ ...border, filter: `url(#${filterId})` }}
        />
        <div
          className="absolute inset-0 blur-[1px] opacity-15"
          style={{ ...border, borderColor: `${color}99` }}
        />
        <div className="absolute inset-0 blur-[3px] opacity-20" style={border} />
      </div>
    </div>
  );
}

function NoiseLayer({
  axis,
  seed,
  values,
  result,
}: {
  axis: "dx" | "dy";
  seed: number;
  values: string;
  result: string;
}) {
  return (
    <>
      <feTurbulence
        type="turbulence"
        baseFrequency="0.02"
        numOctaves="10"
        seed={seed}
        result={`${result}-source`}
      />
      <feOffset in={`${result}-source`} dx="0" dy="0" result={result}>
        <animate
          attributeName={axis}
          values={values}
          dur="6s"
          repeatCount="indefinite"
          calcMode="linear"
        />
      </feOffset>
    </>
  );
}
