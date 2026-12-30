import { useFlow } from "./flow";
import { useMotionPreference } from "./use-motion-preference";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Asterisk,
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  Table2,
} from "lucide-react";
import { showcase } from "@/data/projects";
import { makeRenderer } from "./terrazzo";
import styles from "./catalog.module.css";

const t = showcase.catalog;
function Samples({
  stone,
  select,
}: {
  stone: number;
  select: (index: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLCanvasElement>(null);
  const surface = useRef<HTMLButtonElement>(null);
  const [draw, setDraw] = useState<Awaited<ReturnType<typeof makeRenderer>>>();
  const reduced = useMotionPreference();
  useEffect(() => {
    const container = box.current;
    if (!container) return;
    let disposed = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          const ctx = scene.current?.getContext("2d");
          if (!ctx || disposed) return;
          const chips = container.querySelectorAll<HTMLCanvasElement>(
            "button[aria-pressed] canvas",
          );
          void makeRenderer(ctx, chips).then((render) => {
            if (!disposed) setDraw(() => render);
          });
        }
      },
      { rootMargin: "350px" },
    );
    observer.observe(container);
    return () => {
      disposed = true;
      observer.disconnect();
    };
  }, []);
  useEffect(() => {
    const target = surface.current;
    if (!draw || !target) return;
    if (reduced) {
      draw(stone);
      return;
    }
    // Hover and the material reveal share one canvas and one frame clock.
    let frame: number | null = null;
    let pointerX: number | null = null;
    const start = performance.now();
    const tick = (now: number) => {
      frame = null;
      const t = Math.min(1, Math.max(0, (now - start) / 650));
      let hover = 0;
      if (pointerX !== null) {
        const rect = target.getBoundingClientRect();
        if (rect.width) hover = (2 * (pointerX - rect.left)) / rect.width - 1;
      }
      draw(stone, t, hover);
      if (t < 1) schedule();
    };
    function schedule() {
      frame ??= requestAnimationFrame(tick);
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      pointerX = event.clientX;
      schedule();
    }
    function reset() {
      if (pointerX === null) return;
      pointerX = null;
      schedule();
    }
    schedule();
    target.addEventListener("pointermove", move, { passive: true });
    target.addEventListener("pointerleave", reset);
    target.addEventListener("pointercancel", reset);
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerleave", reset);
      target.removeEventListener("pointercancel", reset);
    };
  }, [draw, stone, reduced]);
  return (
    <div ref={box} data-interactive>
      <button
        ref={surface}
        className={styles.scene}
        aria-label={t.next}
        onClick={() => select((stone + 1) % 3)}
      >
        <canvas width="1120" height="760" ref={scene} aria-hidden="true" />
      </button>
      <div className={styles.swatches} role="group" aria-label={t.swatch}>
        {t.colors.map((name, i) => (
          <button
            key={name}
            className={styles.chip}
            aria-pressed={i === stone}
            onClick={() => select(i)}
          >
            <canvas width="90" height="90" aria-hidden="true" />
            <span>{name}</span>
          </button>
        ))}
      </div>
      <div className={styles.mark} aria-hidden="true">
        <svg
          viewBox="0 0 84 39"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M81 36C74 11 46 3 4 8M14 2 3 8l13 6" />
        </svg>
        {t.size}
      </div>
    </div>
  );
}

export function Catalog({ children }: { children: ReactNode }) {
  const flow = useFlow("materials-catalog");
  const [area, setArea] = useState(12);
  const [stone, setStone] = useState(0);
  const [order, setOrder] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const reduced = useMotionPreference();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start start"],
  });
  const x = useTransform(scrollYProgress, [0, 0.78], ["-20%", "0%"]);
  const areaText = area + " " + t.unit;
  const count = Math.ceil((area * 100) / 36) + " " + t.pieces;
  const title = order ? t.order : t.title;
  return (
    <article
      className={styles.catalog}
      ref={ref}
      id="materials-catalog"
      aria-label={t.label}
    >
      <div className={styles.board}>
        <div className={styles.meta}>
          <div className={styles.micro}>
            <Asterisk size={28} />
            {t.label} · {showcase.demo}
          </div>
          <div className={styles.actions}>
            {flow.control}
            {children}
          </div>
        </div>
        {flow.diagram}
        <div hidden={flow.active}>
          <div className={styles.stage}>
            <motion.div data-reveal style={{ x: reduced ? 0 : x }}>
              <h3 key={title} className={styles.word} aria-label={title}>
                <svg viewBox="0 0 800 181" aria-hidden="true">
                  <text
                    x="0"
                    y="165"
                    textLength="790"
                    lengthAdjust="spacingAndGlyphs"
                  >
                    {title.toUpperCase()}
                  </text>
                </svg>
              </h3>
            </motion.div>
            <div hidden={order}>
              <Samples stone={stone} select={setStone} />
            </div>
            {order && (
              <div className={styles.receipt} role="status">
                <div className={styles.sheethead}>
                  <Table2 />
                  {t.sheet}
                  <small>{showcase.demo}</small>
                </div>
                <div className={styles.line + " " + styles.cap}>
                  {t.columns.map((column) => (
                    <span key={column}>{column}</span>
                  ))}
                </div>
                <div className={styles.line + " " + styles.values}>
                  <span>{t.colors[stone]}</span>
                  <span>{areaText}</span>
                  <span>{count}</span>
                  <span>{t.status}</span>
                </div>
                <div className={styles.tail} />
              </div>
            )}
          </div>
          <div
            className={styles.control + " " + (order ? styles.back : "")}
            data-interactive
          >
            {order ? (
              <p>{t.explanation}</p>
            ) : (
              <>
                <div>
                  <span className={styles.micro}>{t.area}</span>
                  <div className={styles.counter}>
                    <button
                      aria-label={t.controls[0]}
                      disabled={area <= 1}
                      onClick={() => setArea(area - 1)}
                    >
                      <Minus strokeWidth={1.4} />
                    </button>
                    <strong>{areaText}</strong>
                    <button
                      aria-label={t.controls[1]}
                      disabled={area >= 99}
                      onClick={() => setArea(area + 1)}
                    >
                      <Plus strokeWidth={1.4} />
                    </button>
                  </div>
                </div>
                <div className={styles.total}>
                  <span className={styles.micro}>
                    {t.tile} {t.size}
                  </span>
                  <div className={styles.count} aria-live="polite">
                    {count}
                  </div>
                </div>
              </>
            )}
            <button
              className={styles.next}
              data-finish={!order || undefined}
              onClick={() => setOrder(!order)}
            >
              {order ? (
                <>
                  <ArrowLeft />
                  {t.back}
                </>
              ) : (
                <>
                  {t.action}
                  <ArrowRight />
                </>
              )}
            </button>
          </div>
        </div>
        <noscript>
          <p>{t.explanation}</p>
        </noscript>
      </div>
    </article>
  );
}
