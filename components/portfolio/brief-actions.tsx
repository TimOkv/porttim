import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { ArrowUpRight, Undo2 } from "lucide-react";
import { studio } from "@/data/projects";
import { buildTelegramLink } from "@/lib/telegram";
import s from "./brief-actions.module.css";

const t = studio.picker;
const ActiveBrief = createContext<number | null>(null);
const Visit = createContext<(choice: number | null) => void>(() => {});

export function BriefProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<number | null>(null);
  useEffect(() => {
    if (active === null) return;
    const target = "#" + t.needs[active][3];
    function clearOnExit() {
      if (location.hash !== target) setActive(null);
    }
    window.addEventListener("hashchange", clearOnExit);
    return () => window.removeEventListener("hashchange", clearOnExit);
  }, [active]);
  return (
    <Visit.Provider value={setActive}>
      <ActiveBrief.Provider value={active}>{children}</ActiveBrief.Provider>
    </Visit.Provider>
  );
}

export function useVisitBrief() {
  return useContext(Visit);
}

export function briefLink(choice: number) {
  return buildTelegramLink("Здравствуйте! " + t.needs[choice][4]);
}

export function useBriefActions(
  target: "1c-portal" | "bot-crm" | "support" | "lab",
) {
  const active = useContext(ActiveBrief);
  const visit = useVisitBrief();
  if (active === null || t.needs[active][3] !== target) return null;
  const url = briefLink(active);
  return (
    <aside
      className={s.return}
      data-brief-return
      data-interactive
      aria-label={t.chosen}
    >
      <div>
        <span>{t.chosen}</span>
        <strong>{t.needs[active][0]}</strong>
      </div>
      <a
        href="#brief"
        onClick={() => {
          visit(null);
          requestAnimationFrame(() =>
            document
              .querySelector<HTMLButtonElement>(
                '#brief button[aria-pressed="true"]',
              )
              ?.focus({ preventScroll: true }),
          );
        }}
      >
        <Undo2 size={17} />
        {t.back}
      </a>
      {url && (
        <a href={url} data-finish target="_blank" rel="noopener noreferrer">
          {t.chat}
          <ArrowUpRight size={19} />
        </a>
      )}
    </aside>
  );
}
