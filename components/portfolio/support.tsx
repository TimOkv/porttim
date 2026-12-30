import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChartNoAxesColumn,
  Inbox,
  RotateCcw,
} from "lucide-react";
import { briefLink, useBriefActions } from "./brief-actions";
import { studio } from "@/data/projects";
import { useFlow } from "./flow";
import s from "./support.module.css";

const t = studio.desk;
const groups = t.tickets;
function classify(text: string) {
  return groups.findIndex((group) =>
    group.tags.some((key) => text.toLowerCase().includes(key)),
  );
}
const messages = [
  ...t.tickets.map(({ text, message, context }) => ({
    text,
    message,
    context,
    group: classify(text + " " + message),
    past: false,
  })),
  ...t.pastSubjects.map((text, i) => ({
    text,
    message: text,
    context: t.past,
    group: i % 3,
    past: true,
  })),
];
const initial = [0, 0, 0, 2, 1, 2, 2, 1].map((n) =>
  n === 2 ? [0, 1, 2] : n === 1 ? [0, 1] : [0],
);

export function Support({
  mode,
  select,
}: {
  mode: number;
  select: (i: number) => void;
}) {
  const [logs, update] = useState(initial);
  const [ticket, open] = useState(0);
  const [period, range] = useState(0);
  const [filter, show] = useState(0);
  const flow = useFlow("support");
  const selected = messages[ticket];
  const kind = groups[selected.group];
  const status = (i: number) => logs[i].at(-1)!;
  const stage = status(ticket);
  const all = messages.map((row, id) => ({ ...row, id, stage: status(id) }));
  const list = all.filter(
    (m) => (period === 1 || !m.past) && (!filter || m.stage === filter - 1),
  );
  const brief = useBriefActions("support");
  const link = briefLink(mode ? 4 : 2);
  const solved = list.filter((r) => r.stage === 2).length;
  const totals = [list.length, list.length - solved, solved];
  function change() {
    update((current) =>
      current.map((row, index) =>
        index === ticket ? [...row, stage === 1 ? 2 : 1] : row,
      ),
    );
  }
  function reset() {
    update(initial);
    open(0);
    range(0);
    show(0);
    select(0);
  }
  return (
    <article id="support" className={s.support}>
      <div className={s.header}>
        <div>
          <p>{t.label}</p>
          <h3>{t.title}</h3>
        </div>
        <div>
          <p>{t.description}</p>
          {flow.control}
        </div>
      </div>
      {flow.diagram}
      <div className={s.screen} data-interactive hidden={flow.active}>
        <div className={s.bar}>
          {t.modes.map((item, i) => (
            <button key={i} aria-pressed={mode === i} onClick={() => select(i)}>
              {i ? <ChartNoAxesColumn size={18} /> : <Inbox size={18} />}
              {item}
            </button>
          ))}
          <button
            className={s.clear}
            title={t.reset}
            aria-label={t.reset}
            onClick={reset}
          >
            <RotateCcw size={18} />
          </button>
        </div>
        {mode === 0 ? (
          <div className={s.inbox}>
            <div className={s.list}>
              {all
                .filter((r) => !r.past || ticket === r.id)
                .map((r) => (
                  <button
                    type="button"
                    key={r.id}
                    aria-pressed={ticket === r.id}
                    onClick={() => open(r.id)}
                  >
                    <span data-stage={r.stage}>{t.states[r.stage]}</span>
                    {r.text}
                  </button>
                ))}
            </div>
            <div className={s.ticket} key={ticket}>
              <div role="status">
                <span data-stage={stage}>{t.states[stage]}</span>
              </div>
              <h4>{selected.message}</h4>
              <dl>
                <div>
                  <dt>{t.category}</dt>
                  <dd>{kind.category}</dd>
                </div>
                <div>
                  <dt>{t.detail}</dt>
                  <dd>{selected.context}</dd>
                </div>
                <div>
                  <dt>{t.group}</dt>
                  <dd>{kind.team}</dd>
                </div>
              </dl>
              <div className={s.history} aria-label={t.history}>
                {logs[ticket].map((n, i) => (
                  <span key={i}>
                    {i > 0 && <ArrowRight size={14} />}
                    {i === 0 ? t.received : t.states[n]}
                  </span>
                ))}
              </div>
              <div className={s.do}>
                <button
                  className={s.move}
                  data-finish={stage === 1 || undefined}
                  onClick={change}
                >
                  {t.commands[stage]}
                  {stage === 1 ? <Check size={18} /> : <ArrowRight size={18} />}
                </button>
                <button onClick={() => select(1)}>
                  {t.modes[1]}
                  <ArrowUpRight size={18} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className={s.dashboard}>
            <div className={s.filters}>
              <label>
                {t.period}
                <select value={period} onChange={(e) => range(+e.target.value)}>
                  {t.days.map((d, i) => (
                    <option key={i} value={i}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t.filter}
                <select value={filter} onChange={(e) => show(+e.target.value)}>
                  {t.filters.map((d, i) => (
                    <option key={i} value={i}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className={s.totals} role="status">
              {t.totals.map((label, i) => (
                <div key={i}>
                  {label}
                  <strong>{totals[i]}</strong>
                </div>
              ))}
            </div>
            <div className={s.columns}>
              <div className={s.chart}>
                <h4>{t.graph}</h4>
                {groups.map((g, i) => {
                  const group = list.filter((r) => r.group === i);
                  const count = group.length;
                  const closed = group.filter((r) => r.stage === 2).length;
                  return (
                    <div key={i}>
                      <div>
                        {g.category}
                        <b>
                          {closed} / {count}
                        </b>
                      </div>
                      <div className={s.track}>
                        <i
                          style={{
                            width: (100 * closed) / (count || 1) + "%",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className={s.rows}>
                <h4>{t.records}</h4>
                {list.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      open(r.id);
                      select(0);
                    }}
                  >
                    {r.text}
                    <span data-stage={r.stage}>{t.states[r.stage]}</span>
                    <ArrowUpRight size={16} />
                  </button>
                ))}
                {!list.length && <p>{t.empty}</p>}
              </div>
            </div>
          </div>
        )}
      </div>
      <div className={s.under}>
        {link && !brief && (
          <a href={link} target="_blank" rel="noopener noreferrer">
            {t.discuss}
            <ArrowUpRight size={17} />
          </a>
        )}
        {!flow.active && (
          <p className={s.note} data-interactive>
            {mode
              ? t.chartHint
              : logs[0].length + logs[1].length + logs[2].length === 3
                ? t.note
                : t.updated}
          </p>
        )}
      </div>
      {brief}
    </article>
  );
}
