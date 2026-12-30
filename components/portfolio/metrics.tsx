import { useEffect, useState } from "react";
import { Plus, Minus } from "lucide-react";
import { studio } from "@/data/projects";
import s from "./metrics.module.css";
const t = studio.analytics;
const names = Object.entries(t.names);
const storageKey = "porttim.preview.counts.v1";
type Counters = Record<string, number[]>;

function read(): Counters | null {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    return Object.fromEntries(
      names.map(([id]) => [
        id,
        Array.from({ length: 5 }, (_, i) => {
          const value = raw?.[id]?.[i];
          return Number.isSafeInteger(value) && value >= 0 ? value : 0;
        }),
      ]),
    );
  } catch {
    return null;
  }
}

function count(id: string, column: number, delta = 1) {
  const store = read();
  if (!store?.[id]) return null;
  const row = store[id];
  row[column] = Math.max(0, row[column] + delta);
  try {
    localStorage.setItem(storageKey, JSON.stringify(store));
    return store;
  } catch {
    return null;
  }
}

// Only fixed section ids and integer counts. Each step is counted once per page load.
export function LocalMetrics() {
  const [visible, show] = useState(false);
  const [data, refresh] = useState<Counters | null>(null);
  useEffect(() => {
    if (!["localhost", "127.0.0.1", "[::1]"].includes(location.hostname))
      return;
    const seen = new Set<string>();
    const record = (id: string, column: number) => {
      const key = id + ":" + column;
      if (!seen.has(key)) {
        seen.add(key);
        count(id, column);
      }
    };
    const pending = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          window.clearTimeout(pending.get(id));
          if (entry.isIntersecting && location.hash !== "#stats") {
            // Don't credit every section passed during a jump to a deep link.
            pending.set(
              id,
              window.setTimeout(() => {
                if (!document.hidden && location.hash !== "#stats")
                  record(id, 0);
              }, 900),
            );
          }
        }
      },
      { rootMargin: "-60px 0px" },
    );
    const sections = new Map<Element, string>();
    for (const [id] of names) {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el);
        sections.set(el, id);
      }
    }
    function track(event: Event) {
      if (!(event.target instanceof Element) || location.hash === "#stats")
        return;
      const control = event.target.closest(
        "button,a,summary,input,select,textarea",
      );
      if (!control || control.matches(":disabled")) return;
      const path = event.composedPath();
      const section = path.find(
        (el) => el instanceof Element && sections.has(el),
      ) as Element | undefined;
      const id =
        control.closest<HTMLElement>("[data-origin]")?.dataset.origin ||
        (section && sections.get(section));
      if (!id) return;
      record(id, 0);
      if (
        control.matches('a[href^="https://t.me/"],a[href^="https://max.ru/"]')
      ) {
        record(id, 3);
        return;
      }
      record(id, 1);
      if (control.hasAttribute("data-finish")) record(id, 2);
    }
    function sync() {
      const active = location.hash === "#stats";
      show(active);
      if (active) refresh(read());
    }
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("storage", sync);
    document.addEventListener("click", track, true);
    return () => {
      observer.disconnect();
      pending.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("storage", sync);
      document.removeEventListener("click", track, true);
    };
  }, []);
  if (!visible) return null;
  return (
    <aside id="stats" className={s.stats} aria-label={t.title}>
      <div>
        <a href="#projects">{t.close} ↗</a>
        <h2>{t.title}</h2>
        <p>{data ? t.hint : t.unavailable}</p>
        {data && (
          <div
            className={s.sheet}
            tabIndex={0}
            role="region"
            aria-label={t.title}
          >
            <table>
              <thead>
                <tr>
                  {t.columns.map((x) => (
                    <th key={x}>{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {names.map(([id, label]) => (
                  <tr key={id}>
                    <th scope="row">{label}</th>
                    {data[id].slice(0, 4).map((v, i) => (
                      <td key={i}>{v}</td>
                    ))}
                    <td>
                      <div>
                        <button
                          aria-label={t.decrease + " · " + label}
                          disabled={!data[id][4]}
                          onClick={() => refresh(count(id, 4, -1))}
                        >
                          <Minus size={16} />
                        </button>
                        {data[id][4]}
                        <button
                          aria-label={t.increase + " · " + label}
                          onClick={() => refresh(count(id, 4))}
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </aside>
  );
}
