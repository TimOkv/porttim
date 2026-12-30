import { useMotionPreference } from "./use-motion-preference";
import { useState, useEffect, type ReactNode } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  ArrowRight,
  Monitor,
  Smartphone,
  PencilLine,
  Play,
  Pause,
  Bot,
  Plane,
  Send,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  projects,
  showcase as text,
  studio,
  type Project,
} from "@/data/projects";
import { Crm } from "./crm";
import { useFlow } from "./flow";
import { Catalog } from "./catalog";
import s from "./featured.module.css";

type OpenCase = (project: Project) => void;
const featuredIds = [
  "materials-catalog",
  "etobaza",
  "1c-portal",
  "school-assistant",
];
export const archive = projects.filter((p) => !featuredIds.includes(p.id));
const [materials, baza, tria, assistant] = featuredIds.map((id) =>
  projects.find((p) => p.id === id)!,
);

function Visit({ project }: { project: Project }) {
  return (
    <a
      className={s.visit}
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      {text.visit}
      <ArrowUpRight size={20} />
    </a>
  );
}

function Quiz({
  choice,
  choose,
  save,
}: {
  choice?: number;
  choose: (n: number) => void;
  save: () => void;
}) {
  const t = text.baza;
  return (
    <div className={s.quiz}>
      <p>{t.task}</p>
      <div className={s.pie} role="img" aria-label={t.pie} />
      <div role="group" aria-label={t.choose}>
        {t.answers.map((value, i) => (
          <button
            key={value}
            data-finish={i === 1 || undefined}
            aria-pressed={choice === i}
            onClick={() => choose(i)}
          >
            {value}
          </button>
        ))}
      </div>
      <small role="status">
        {choice == null ? t.choose : choice === 1 ? t.correct : t.again}
      </small>
      {choice != null && (
        <button onClick={save}>{studio.education.save} →</button>
      )}
    </div>
  );
}

function Baza({ children }: { children: ReactNode }) {
  const [mode, show] = useState(0);
  const t = text.baza;
  const e = studio.education;
  const flow = useFlow("etobaza");
  const [choice, choose] = useState<number>();
  const [saved, save] = useState<number>();
  const [playing, play] = useState(false);
  const pictures = [
    "baza",
    "baza-mobile",
    "",
    "baza-student",
    "baza-teacher",
    "baza-plan",
    "baza-notebook",
  ];
  const modes = [...t.modes, ...e.gallery];
  useEffect(() => {
    if (!playing || flow.active) return;
    const handle = setTimeout(() => {
      if (mode === 6) play(false);
      else show(mode === 0 ? 3 : mode + 1);
    }, 3000);
    return () => clearTimeout(handle);
  }, [mode, playing, flow.active]);
  const reduced = useMotionPreference();
  return (
    <article className={s.baza} id={baza.id}>
      <div className={s.description}>
        <p className={s.label}>{e.label}</p>
        <h3>{t.title}</h3>
        <p>{t.description}</p>
        <div className={s.links}>
          <Visit project={baza} />
          {children}
          {flow.control}
        </div>
        <div
          className={s.gallery}
          aria-label={e.frameLabel}
          role="group"
          data-interactive
        >
          {e.gallery.map((name, i) => (
            <button
              key={name}
              onClick={() => {
                play(false);
                show(i + 3);
              }}
              aria-pressed={!flow.active && mode === i + 3}
              disabled={flow.active}
            >
              {name}
              <ArrowUpRight size={17} />
            </button>
          ))}
        </div>
      </div>
      {flow.diagram}
      <div className={s.bazaDemo} hidden={flow.active}>
        <div className={s.choices} data-interactive>
          {[Monitor, Smartphone, PencilLine].map((Icon, i) => (
            <button
              key={i}
              aria-pressed={mode === i}
              onClick={() => {
                play(false);
                show(i);
              }}
            >
              <Icon size={16} />
              {t.modes[i]}
            </button>
          ))}
          <button
            onClick={() => {
              if (!playing) show(0);
              play(!playing);
            }}
            aria-pressed={playing}
          >
            {playing ? <Pause size={16} /> : <Play size={16} />}
            {playing ? e.stop : e.replay}
          </button>
        </div>
        <motion.div
          className={s.deviceStage}
          initial={false}
          whileInView={reduced ? {} : { rotate: [-3, 0], y: [32, 0] }}
          viewport={{ once: true, amount: 0.24 }}
          transition={{ duration: 0.78 }}
        >
          <div key={mode} className={s.preview}>
            {mode === 2 ? (
              <Quiz
                choice={choice}
                choose={choose}
                save={() => {
                  save(choice);
                  show(6);
                }}
              />
            ) : mode === 1 ? (
              <div
                className={s.phonePreview}
                role="region"
                aria-label={t.alt[1]}
                tabIndex={0}
              >
                <Image
                  src="/portfolio/work/baza-mobile.png"
                  width={360}
                  height={1777}
                  alt={t.alt[1]}
                  unoptimized
                />
              </div>
            ) : (
              <div
                className={s.browser}
                role="region"
                aria-label={modes[mode]}
                tabIndex={0}
              >
                <div className={s.browserBar} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <span>{new URL(baza.url!).hostname}</span>
                </div>
                <Image
                  src={"/portfolio/work/" + pictures[mode] + ".png"}
                  width={1280}
                  height={948}
                  alt={mode === 0 ? t.alt[0] : t.title + " · " + modes[mode]}
                  unoptimized
                />
              </div>
            )}
          </div>
          <svg className={s.flower} viewBox="0 0 124 124" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
              <ellipse
                key={i}
                cx="62"
                cy="62"
                rx="19"
                ry="61"
                fill="#ffac70"
                transform={"rotate(" + i * 30 + " 62 62)"}
              />
            ))}
            <g fill="#241b47" transform="rotate(10 62 62)">
              <ellipse cx="50" cy="53" rx="4" ry="9" />
              <ellipse cx="72" cy="53" rx="4" ry="9" />
              <path d="M47 70 Q62 89 78 68 Q63 96 47 70Z" />
            </g>
          </svg>
        </motion.div>
        <div className={s.caption} aria-live="polite">
          {mode === 6 && saved != null && (
            <b>
              {e.saved} · {t.answers[saved]} ·{" "}
              {saved === 1 ? t.correct : t.again}
            </b>
          )}
          {mode > 2 ? (
            e.captions[mode - 3]
          ) : mode !== 2 ? (
            <button
              data-interactive
              onClick={() => {
                play(false);
                show(2);
              }}
            >
              {e.note} ↗
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function Tria() {
  const t = text.tria;
  const [view, setView] = useState(0);
  const [step, advance] = useState(0);
  const [version, select] = useState(0);
  return (
    <div className={s.triaDemo}>
      <div className={s.choices} data-interactive>
        {t.modes.map((item, i) => (
          <button
            key={item}
            aria-pressed={view === i}
            onClick={() => {
              setView(i);
              advance(0);
            }}
          >
            {item}
          </button>
        ))}
      </div>
      <div className={s.pageFrame}>
        {step === 0 ? (
          <iframe
            key={view}
            loading="lazy"
            inert
            title={t.alt + " · " + t.modes[view]}
            sandbox=""
            src={
              view ? "/portfolio/work/calc.html" : "/portfolio/work/tria.html"
            }
          />
        ) : (
          <div className={s.calc}>
            <small>{t.hint}</small>
            {step === 1 ? (
              <label>
                {t.version}
                <select
                  value={version}
                  onChange={(e) => select(Number(e.target.value))}
                >
                  {t.releases.slice(0, -1).map((v, i) => (
                    <option value={i} key={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <div role="status">
                <strong>{step === 2 ? t.plan : t.draft}</strong>
                {step === 3 && <p>{t.subject}</p>}
                <p>{t.releases.slice(version).join(" → ")}</p>
                {step === 3 && <small>{t.notice}</small>}
              </div>
            )}
            <a
              href={new URL(t.path, tria.url).href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.live} <ArrowUpRight size={16} />
            </a>
          </div>
        )}
      </div>
      <button
        data-interactive
        data-finish={step === 2 || undefined}
        className={s.calculate}
        onClick={() => {
          setView(1);
          advance(step === 3 ? 1 : step + 1);
        }}
      >
        {[t.start, t.build, t.request, t.again][step]}
        <ArrowRight size={19} />
      </button>
    </div>
  );
}

function SchoolChat() {
  const [question, ask] = useState<number>();
  const t = text.assistant;
  return (
    <div className={s.chat}>
      <svg
        className={s.trail}
        viewBox="0 0 600 400"
        fill="none"
        stroke="currentColor"
        strokeDasharray="7 7"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M-20 305C100 341 167 91 89 154S292 410 573 45" />
      </svg>
      <Plane className={s.plane} strokeWidth={1} aria-hidden="true" />
      <div className={s.phone}>
        <div className={s.chatHeader}>
          <Bot size={34} />
          <div>
            {t.name}
            <small>{t.status}</small>
          </div>
        </div>
        <div className={s.messages} aria-live="polite">
          <p>{t.hello}</p>
          {question != null && (
            <div key={question}>
              <p>{t.messages[question][0]}</p>
              <p>{t.messages[question][1]}</p>
            </div>
          )}
        </div>
        <div className={s.keyboard} data-interactive>
          {t.messages.map(([q], i) => (
            <button
              key={q}
              data-finish
              aria-pressed={i === question}
              onClick={() => ask(i)}
            >
              {q}
            </button>
          ))}
        </div>
      </div>
      <Send
        className={s.send}
        fill="white"
        strokeWidth={1.3}
        aria-hidden="true"
      />
    </div>
  );
}

function PairItem({
  project,
  children,
}: {
  project: Project;
  children: ReactNode;
}) {
  const portal = project === tria;
  const flow = useFlow(portal ? "1c-portal" : "school-assistant");
  const t = portal ? text.tria : text.assistant;
  return (
    <article id={project.id} className={portal ? s.tria : s.school}>
      <div className={s.description}>
        <p className={s.label}>{t.category}</p>
        <h3>{t.title}</h3>
        <p>{t.description}</p>
        <div className={s.links}>
          {portal && <Visit project={project} />}
          {children}
          {flow.control}
        </div>
      </div>
      {flow.diagram}
      <div className={s.pairStage} hidden={flow.active}>
        {portal ? <Tria /> : <SchoolChat />}
      </div>
    </article>
  );
}

export function Featured({ open }: { open: OpenCase }) {
  const detail = (project: Project) => (
    <button
      data-interactive
      type="button"
      className={s.detail}
      aria-label={text.detail + " · " + project.title}
      onClick={() => open(project)}
    >
      {text.detail}
      <ArrowUpRight size={18} />
    </button>
  );
  return (
    <>
      <Catalog>{detail(materials)}</Catalog>
      <Crm />
      <div className={s.pair}>
        <PairItem project={tria}>{detail(tria)}</PairItem>
        <PairItem project={assistant}>{detail(assistant)}</PairItem>
      </div>
      <Baza>{detail(baza)}</Baza>
    </>
  );
}

export function LeadDemo() {
  const [value, setValue] = useState("");
  const [saved, save] = useState("");
  const [invalid, flag] = useState(false);
  const t = text.automation;
  return (
    <form
      className={s.lead}
      onSubmit={(event) => {
        event.preventDefault();
        if (saved) {
          save("");
          setValue("");
          return;
        }
        if (value.trim().length < 3) {
          flag(true);
          return;
        }
        save(value.trim());
      }}
    >
      <strong>{t.title}</strong>
      {saved ? (
        <table aria-live="polite">
          <thead>
            <tr>
              {t.columns.map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{saved}</td>
              <td>{text.catalog.status}</td>
            </tr>
          </tbody>
        </table>
      ) : (
        <input
          value={value}
          onChange={(e) => {
            flag(false);
            setValue(e.target.value);
          }}
          maxLength={70}
          aria-label={t.placeholder}
          placeholder={t.placeholder}
          required
        />
      )}
      {invalid && <span role="alert">{t.invalid}</span>}
      <button
        type="submit"
        data-finish={saved || value.trim().length < 3 ? undefined : true}
      >
        {saved ? t.reset : t.submit}
        <ArrowRight size={16} />
      </button>
      <small>{t.safe}</small>
    </form>
  );
}
