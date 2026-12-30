import { useReducer, useState } from "react";
import { RotateCcw, Send, Check, MessageSquareMore } from "lucide-react";
import { briefLink, useBriefActions } from "./brief-actions";
import { studio } from "@/data/projects";
import { useFlow } from "./flow";
import { useMotionPreference } from "./use-motion-preference";
import s from "./crm.module.css";

const t = studio.crm;
type State = {
  online: boolean;
  sent: number;
  topic: number;
  phase: "empty" | "pending" | "created" | "confirmed";
};
const initial: State = { online: true, sent: 0, topic: 0, phase: "empty" };
// One submission has one identity, even after several attempts or an outage.
export function processMessage(
  state: State,
  action: "send" | "connect" | "confirm" | "reset" | number,
): State {
  if (typeof action === "number")
    return state.sent ? state : { ...state, topic: action };
  switch (action) {
    case "reset":
      return initial;
    case "connect":
      return {
        ...state,
        online: !state.online,
        phase: state.phase === "pending" ? "created" : state.phase,
      };
    case "send":
      return {
        ...state,
        sent: state.sent + 1,
        phase:
          state.phase === "empty"
            ? state.online
              ? "created"
              : "pending"
            : state.phase,
      };
    case "confirm":
      return state.online && state.phase === "created"
        ? { ...state, phase: "confirmed" }
        : state;
  }
}

// The receipt remains the accessible source of truth throughout the animation.
function DealMerge({ sent }: { sent: number }) {
  const [finished, finish] = useState(false);
  const reduced = useMotionPreference();
  if (finished || reduced) return null;
  return (
    <div
      className={s.merge}
      aria-hidden="true"
      data-deal-merge
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) finish(true);
      }}
    >
      <div className={s.messages}>
        {[t.merge.first, t.merge.retry].map((label) => (
          <div className={s.bubble} key={label}>
            <MessageSquareMore />
            <span>{label}</span>
          </div>
        ))}
        <span className={s.plus}>+</span>
        <svg className={s.join} viewBox="0 0 160 100" fill="currentColor">
          <path d="M0 0Q80 82 160 0V100Q80 18 0 100Z" />
        </svg>
      </div>
      <div className={s.dealCard}>
        <small>{t.ticket}</small>
        <strong>{t.merge.result}</strong>
        <div>
          {t.fields[0]} · {sent}
          <b>{t.stamp[3]}</b>
        </div>
      </div>
    </div>
  );
}

export function Crm() {
  const [state, dispatch] = useReducer(processMessage, initial);
  const { phase, sent, topic, online } = state;
  const pending = phase === "pending";
  const confirmed = phase === "confirmed";
  const deal = phase === "created" || confirmed;
  const flow = useFlow("bot-crm");
  const brief = useBriefActions("bot-crm");
  const link = briefLink(1);
  const message = pending
    ? t.queue
    : !online && !deal
      ? t.off
      : confirmed
        ? t.done
        : !online
          ? t.waiting
          : sent > 1
            ? t.duplicate
            : sent
              ? t.success
              : t.draft;
  return (
    <article
      id="bot-crm"
      className={s.crm}
      data-online={online}
      data-sent={sent > 0}
    >
      <div className={s.wrap}>
        <div className={s.head}>
          <h3>
            {t.label} <small>{t.demo}</small>
          </h3>
          {flow.control}
        </div>
        {flow.diagram}
        <div hidden={flow.active}>
          <div className={s.stage}>
            <div className={s.chat}>
              <p className={s.title}>
                {t.heading[0]}{" "}
                <span>
                  {t.heading[1]}
                  <svg
                    viewBox="0 0 280 105"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M253 19C194 -7 33 -2 9 44C-19 97 120 111 214 96C300 83 293 24 226 13C189 7 162 9 132 10"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.7"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </p>
              <div className={s.balloon}>{t.prompt}</div>
              <div
                className={s.topics}
                role="group"
                aria-label={t.topic}
                data-interactive
              >
                {t.topics.map((v, i) => (
                  <button
                    type="button"
                    key={v}
                    disabled={sent > 0}
                    aria-pressed={topic === i}
                    onClick={() => dispatch(i)}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <button
                className={s.hit}
                data-interactive
                data-finish={sent > 0 || undefined}
                onClick={() => dispatch("send")}
              >
                {sent ? t.repeat : t.initial}
                <Send size={23} />
              </button>
              {confirmed && (
                <div className={s.reply} role="status">
                  <Check size={18} />
                  {t.confirm}
                </div>
              )}
            </div>
            <div className={s.till}>
              {deal && sent > 1 && <DealMerge key={sent} sent={sent} />}
              <div className={s.device} aria-hidden="true">
                <i />
                <span />
              </div>
              <div className={s.sheet}>
                <div className={s.slip} key={sent + "/" + phase}>
                  <div className={s.titleSlip}>{t.ticket}</div>
                  <div className={s.lines}>
                    {t.fields.map((field, i) => (
                      <span key={field}>
                        {field}{" "}
                        <b>{[sent, Number(pending), Number(deal)][i]}</b>
                      </span>
                    ))}
                  </div>
                  {deal && (
                    <div className={s.lines}>
                      <span>
                        {t.topic} <b>{t.topics[topic]}</b>
                      </span>
                      <span>
                        {t.channel} <b>Telegram</b>
                      </span>
                      <span>
                        {t.owner} <b>{t.people[topic]}</b>
                      </span>
                      <span>
                        {t.state} <b>{t.statuses[Number(confirmed)]}</b>
                      </span>
                    </div>
                  )}
                  <div className={s.stamp}>
                    {t.stamp[!sent ? 0 : pending ? 1 : sent === 1 ? 2 : 3]}
                  </div>
                  <div className={s.bar} />
                </div>
              </div>
            </div>
          </div>
          <div className={s.actions} data-interactive>
            <div className={s.info}>
              <span className={s.note}>{t.note}</span>
              <button
                role="switch"
                aria-checked={online}
                aria-label={t.switch}
                onClick={() => dispatch("connect")}
                className={s.switch}
              >
                <i />
                {online ? t.connected : t.disconnected}
              </button>
            </div>
            <p role="status">{message}</p>
            {deal && !confirmed && (
              <button
                disabled={!online}
                data-finish
                onClick={() => dispatch("confirm")}
                className={s.confirm}
              >
                {t.accept}
                <Check size={18} />
              </button>
            )}
            {confirmed && link && !brief && (
              <a
                href={link}
                className={s.confirm}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.discuss} ↗
              </a>
            )}
            <button
              className={s.reset}
              aria-label={t.reset}
              title={t.reset}
              onClick={() => dispatch("reset")}
            >
              <RotateCcw size={20} />
            </button>
          </div>
          <noscript>
            <p>{t.safe}</p>
          </noscript>
        </div>
        {brief}
      </div>
    </article>
  );
}
