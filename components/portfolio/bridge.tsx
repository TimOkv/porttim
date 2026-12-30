import { memo, useEffect, useRef, type CSSProperties } from "react";
import { studio } from "@/data/projects";
import s from "./bridge.module.css";

const letters = [...studio.city.toUpperCase()];
const lamps = Array.from({ length: 18 }, (_, i) => 48 + i * 65);
const cables = Array.from({ length: 12 }, (_, i) => (i + 1) / 12);
const water = Array.from({ length: 60 }, (_, i) => {
  const x = (i * 853 + i * i * 19) % 1139;
  return `M${x} ${565 + ((i * 29) % 104)}h${14 + ((i * 37) % 47)}`;
}).join(" ");

// Distances from the left bank in the SVG coordinate system.
function delay(x: number) {
  return { "--delay": x * 2 + "ms" } as CSSProperties;
}

export const Bridge = memo(function Bridge({ night }: { night: boolean }) {
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = scene.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || !("IntersectionObserver" in window)) return;
    node.dataset.wave = "waiting";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.3) return;
        observer.disconnect();
        // A direct link to the footer may still be under the opening curtain.
        const intro =
          document.querySelector("[data-intro]")?.getAnimations() ?? [];
        Promise.allSettled(intro.map((a) => a.finished)).then(() => {
          if (node.dataset.wave === "waiting") node.dataset.wave = "running";
        });
      },
      { threshold: 0.3 },
    );
    const finish = () => {
      observer.disconnect();
      node.dataset.wave = "lit";
    };
    reduced.addEventListener("change", finish);
    observer.observe(node);
    return () => {
      reduced.removeEventListener("change", finish);
      observer.disconnect();
      delete node.dataset.wave;
    };
  }, []);

  return (
    <div className={s.scene} data-night={night} ref={scene} aria-hidden="true">
      <div className={s.city}>
        {letters.map((letter, i) => (
          <span key={i} style={delay(145 + i * 130)}>
            {letter}
            {[0, 1, 2, 3].map((slice) => (
              <i key={slice} data-letter={letter} />
            ))}
          </span>
        ))}
      </div>
      <svg
        viewBox="0 0 1200 700"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
      >
        <defs>
          <linearGradient
            id="river-light"
            gradientUnits="userSpaceOnUse"
            x1="-235"
            x2="0"
          >
            <stop stopColor="var(--trail)" stopOpacity="0" />
            <stop offset="1" stopColor="var(--trail)" />
          </linearGradient>
          <radialGradient id="lamp-halo">
            <stop stopColor="var(--bulb)" stopOpacity=".78" />
            <stop offset="1" stopColor="var(--bulb)" stopOpacity="0" />
          </radialGradient>
          <pattern
            id="stars"
            width="207"
            height="153"
            patternUnits="userSpaceOnUse"
          >
            <path d="M22 18h.5m127 87h.6m-68-47h1m33 78h.5" strokeWidth="3" />
          </pattern>
        </defs>
        {night && (
          <path
            d="M0 0H1200V435H0Z"
            fill="url(#stars)"
            stroke="none"
            opacity=".35"
          />
        )}
        <g stroke="none">
          {night ? (
            <path
              fill="#c5ff87"
              d="M609 292a43 43 0 1 0 33 67 43 43 0 0 1-33-67"
            />
          ) : (
            <circle fill="#ee6635" cx="600" cy="334" r="44" />
          )}
        </g>
        <g strokeWidth="2.4">
          {[235, 965].map((x) => (
            <g key={x}>
              <path d={`M${x} 296V580m-47 0h94`} strokeWidth="6" />
              {cables.map((q) => (
                <path
                  key={q}
                  d={`M${x - 226 * q} 480L${x} ${420 - q * 118} ${x + 226 * q} 480`}
                />
              ))}
              <circle
                className={s.bulb}
                style={delay(x)}
                cx={x}
                cy="294"
                r="6"
                fill="#ff8758"
                stroke="none"
              />
            </g>
          ))}
          <path d="M6 480H1194M6 496H1194" strokeWidth="4" />
          {lamps.map((x) => (
            <g key={x}>
              <path d={`M${x} 453v43m21-16v16m21-16v16`} />
              <g className={s.bulb} style={delay(x)}>
                <circle
                  cx={x}
                  cy="453"
                  r="26"
                  fill="url(#lamp-halo)"
                  stroke="none"
                />
                <circle cx={x} cy="453" r="5" fill="currentColor" />
                <path d={`M${x - 7} 554h14m-19 18h25m-19 24h9`} opacity=".55" />
              </g>
            </g>
          ))}
          <path d={water} opacity=".42" />
        </g>
        <g
          className={s.beam}
          onAnimationEnd={() => {
            if (scene.current) scene.current.dataset.wave = "lit";
          }}
        >
          <rect
            x="-235"
            y="476"
            width="235"
            height="8"
            stroke="none"
            fill="url(#river-light)"
          />
          <circle cy="480" r="10" fill="currentColor" stroke="none" />
        </g>
      </svg>
    </div>
  );
});
