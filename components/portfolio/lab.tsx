import { useMotionPreference } from "./use-motion-preference";
import Image from "next/image";
import { useEffect, useState, useRef, type CSSProperties } from "react";
import {
  ArrowRight,
  Layers,
  Download,
  Pause,
  Play,
  ArrowUpRight,
} from "lucide-react";
import {
  profile,
  showcase,
  copy,
  portfolioCopy,
  studio,
} from "@/data/projects";
import { savePoster } from "./poster";
import { useBriefActions } from "./brief-actions";
import s from "./lab.module.css";

const t = showcase.lab;

export function Cover() {
  return (
    <div className={s.stack} aria-hidden="true">
      <div className={s.ground} />
      <div className={s.letters}>
        <span>
          {profile.name} {profile.name}{" "}
        </span>
      </div>
      <div className={s.person}>
        <Image
          src={profile.portrait}
          unoptimized={profile.portrait.endsWith(".webp")}
          alt=""
          fill
          sizes="(max-width:760px) 75vw, 42vw"
        />
      </div>
      <div className={s.miniMenu}>
        <div>
          <Image src="/portfolio/okunev-ai.svg" width={76} height={20} alt="" />
          <span>{copy.nav.map((item) => item.label).join("　")}</span>
          <b>{portfolioCopy.contactShort} ↗</b>
        </div>
      </div>
    </div>
  );
}

function LayersDemo() {
  const [amount, spread] = useState(0);
  return (
    <div className={s.experiment}>
      <div
        className={s.canvas}
        style={{ "--spread": amount / 100 } as CSSProperties}
      >
        <Cover />
      </div>
      <div className={s.tools}>
        <h3>{t.parts}</h3>
        <div className={s.legend}>
          {t.layers.map((item, i) => (
            <span key={item}>
              <i style={{ opacity: (i + 1) / 4 }} />
              {item}
            </span>
          ))}
        </div>
        <button
          className={s.run}
          data-finish
          onClick={() => spread(amount > 0 ? 0 : 100)}
        >
          {amount > 0 ? t.assemble : t.spread}
          <Layers size={19} />
        </button>
        <label>
          {t.spreadLabel}
          <input
            type="range"
            min="0"
            max="100"
            value={amount}
            onChange={(event) => spread(event.target.valueAsNumber)}
          />
        </label>
      </div>
    </div>
  );
}

function TypeDemo() {
  const line = useRef<HTMLDivElement>(null);
  const [result, display] = useState("");
  const poster = studio.poster;
  async function download() {
    if (!line.current) return;
    try {
      await savePoster(line.current);
      display(poster.success);
    } catch {
      display(poster.error);
    }
  }
  const [word, type] = useState(t.defaultWord);
  const [effect, setEffect] = useState(0);
  const [speed, change] = useState(2);
  const [paused, pause] = useState(false);
  const reduced = useMotionPreference();
  const chars = Array.from(word.trim() || t.defaultWord);
  useEffect(() => {
    const text = line.current;
    const area = text?.parentElement;
    if (!text || !area || reduced || paused) return;
    const cells = Array.from(text.querySelectorAll("span"));
    let frame: number | null = null;
    let x = 0;
    function lift() {
      frame = null;
      // Measure the glyph cells together, before changing any transforms.
      const bounds = cells.map((cell) => cell.getBoundingClientRect());
      bounds.forEach(({ left, width }, i) => {
        const distance = (x - left) / Math.max(width, 1) - 0.5;
        const amount = -0.38 * Math.exp(-(distance ** 2));
        cells[i].style.translate =
          Math.abs(distance) < 3 ? `0 ${amount}em` : "";
      });
    }
    function move(event: PointerEvent) {
      x = event.clientX;
      frame ??= requestAnimationFrame(lift);
    }
    function clear() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      for (const cell of cells) cell.style.removeProperty("translate");
    }
    area.addEventListener("pointermove", move, { passive: true });
    area.addEventListener("pointerleave", clear);
    area.addEventListener("pointercancel", clear);
    return () => {
      clear();
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", clear);
      area.removeEventListener("pointercancel", clear);
    };
  }, [word, reduced, paused]);
  return (
    <div className={s.experiment}>
      <div className={s.typography}>
        <div
          className={s.typeLine}
          ref={line}
          style={{
            fontSize: Math.min(24, 85 / chars.length) + "cqw",
            animationPlayState: paused ? "paused" : "running",
          }}
        >
          {chars.map((char, i) => (
            <span key={i}>
              <b
                className={[s.wave, s.bounce, s.slant][effect]}
                style={{
                  animationDuration: 4 / speed + "s",
                  animationDelay: (-i * 0.4) / speed + "s",
                }}
              >
                {char}
              </b>
            </span>
          ))}
        </div>
      </div>
      <div className={s.tools}>
        <h3>{t.type}</h3>
        <input
          type="text"
          maxLength={14}
          value={word}
          placeholder={t.defaultWord}
          aria-label={t.word}
          onChange={(event) => {
            display("");
            type(event.target.value);
          }}
        />
        <div className={s.options}>
          {t.effects.map((name, i) => (
            <button
              key={i}
              aria-pressed={i === effect}
              onClick={() => setEffect(i)}
            >
              {name}
            </button>
          ))}
        </div>
        {!reduced && (
          <>
            <label>
              {t.speed}
              <input
                type="range"
                min="1"
                max="5"
                step=".5"
                value={speed}
                onChange={(event) => change(event.target.valueAsNumber)}
              />
            </label>
            <button className={s.run} onClick={() => pause(!paused)}>
              {paused ? t.paused : t.playing}
              {paused ? <Play size={18} /> : <Pause size={18} />}
            </button>
          </>
        )}
        <button className={s.download} onClick={download} data-finish>
          {poster.download}
          <Download size={18} />
        </button>
        {result && <p role="status">{result}</p>}
      </div>
    </div>
  );
}

function Builder() {
  const [color, setColor] = useState(0);
  const [alignment, align] = useState(0);
  const [radius, round] = useState(12);
  const [title, type] = useState(t.builderTitle);
  return (
    <div className={s.experiment}>
      <div className={s.canvas}>
        <div
          className={s.mock}
          style={{
            background: ["#c5ff87", "#ffaf78", "#c6b7ff"][color],
            alignItems: ["flex-start", "center", "flex-end"][alignment],
            borderRadius: radius,
          }}
        >
          <span>{t.builderFoot}</span>
          <strong>{title.trim() || t.builderTitle}</strong>
          <a href="#projects" style={{ borderRadius: radius }}>
            {t.builderCTA}
            <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
      <div className={s.tools}>
        <h3>{t.build}</h3>
        <input
          type="text"
          aria-label={t.word}
          value={title}
          placeholder={t.builderTitle}
          maxLength={10}
          onChange={(event) => type(event.target.value)}
        />
        <div className={s.options}>
          {t.layouts.map((name, i) => (
            <button
              key={i}
              aria-pressed={i === alignment}
              onClick={() => align(i)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className={s.options} role="group" aria-label={t.theme}>
          {t.themes.map((name, i) => (
            <button
              key={i}
              aria-pressed={i === color}
              onClick={() => setColor(i)}
            >
              {name}
            </button>
          ))}
        </div>
        <label>
          {t.radius}
          <input
            type="range"
            min="0"
            max="44"
            value={radius}
            onChange={(event) => round(event.target.valueAsNumber)}
          />
        </label>
      </div>
    </div>
  );
}

function AgentDemo() {
  const a = studio.agent;
  const [topic, select] = useState(0);
  const [side, turn] = useState<"source" | "edit" | "student" | "answer">(
    "source",
  );
  const fact = t.facts[topic];
  const [question, edit] = useState(fact.question);
  const [answer, revise] = useState(fact.answer);
  const valid = question.trim() && answer.trim();
  const reviewing = side === "edit";
  const student = side === "student" || side === "answer";
  return (
    <div className={s.experiment}>
      <div className={s.canvas + " " + s.cardStage}>
        {reviewing ? (
          <div className={s.editor}>
            <label>
              {a.edit}
              <textarea
                rows={3}
                maxLength={135}
                value={question}
                onChange={(event) => edit(event.target.value)}
              />
            </label>
            <label>
              {a.answer}
              <textarea
                rows={3}
                maxLength={130}
                value={answer}
                onChange={(event) => revise(event.target.value)}
              />
            </label>
            {!valid && <p role="alert">{a.empty}</p>}
          </div>
        ) : (
          <div key={side + "/" + topic} className={s.flashcard} role="status">
            <small>
              {fact.topic} · {student ? a.student : a.source}
            </small>
            <p>
              {side === "source"
                ? fact.source
                : side === "student"
                  ? question
                  : answer}
            </p>
          </div>
        )}
      </div>
      <div className={s.tools}>
        <h3>{t.agent}</h3>
        <div className={s.options}>
          {t.facts.map((f, i) => (
            <button
              key={i}
              aria-pressed={topic === i}
              onClick={() => {
                select(i);
                turn("source");
                edit(f.question);
                revise(f.answer);
              }}
            >
              {f.topic}
            </button>
          ))}
        </div>
        {side !== "source" && (
          <div className={s.options}>
            <button aria-pressed={!student} onClick={() => turn("edit")}>
              {a.teacher}
            </button>
            <button
              aria-pressed={student}
              disabled={!valid}
              onClick={() => turn("student")}
            >
              {a.student}
            </button>
          </div>
        )}
        <button
          className={s.run}
          disabled={reviewing && !valid}
          data-finish={side === "student" || undefined}
          onClick={() =>
            turn(
              side === "source"
                ? "edit"
                : reviewing
                  ? "student"
                  : side === "student"
                    ? "answer"
                    : "source",
            )
          }
        >
          {side === "source"
            ? t.generate
            : reviewing
              ? a.review
              : side === "student"
                ? t.reveal
                : t.source}
          <ArrowRight size={18} />
        </button>
        <p>{t.sample}</p>
      </div>
    </div>
  );
}

const experiments = [LayersDemo, TypeDemo, Builder, AgentDemo];
export function Laboratory({
  mode,
  select,
}: {
  mode: number;
  select: (index: number) => void;
}) {
  const brief = useBriefActions("lab");
  return (
    <section className={s.lab} id="lab" data-interactive>
      <div className={s.top}>
        <h2>{t.title}</h2>
        <div className={s.tabs}>
          {t.tabs.map((name, i) => (
            <button key={i} aria-pressed={mode === i} onClick={() => select(i)}>
              {name}
            </button>
          ))}
        </div>
      </div>
      {experiments.map((Demo, i) => (
        <div hidden={mode !== i} key={i}>
          <Demo />
        </div>
      ))}
      {brief}
    </section>
  );
}
