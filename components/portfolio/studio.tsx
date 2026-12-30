import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowUp,
  ArrowDown,
  Play,
  Pause,
  Sun,
  Moon,
} from "lucide-react";
import {
  profile,
  studio,
  showcase,
  copy,
  portfolioCopy,
} from "@/data/projects";
import { buildTelegramLink, getContactLink } from "@/lib/telegram";
import { Cover } from "./lab";
import s from "./studio.module.css";
import layout from "./portfolio.module.css";

export function Intro() {
  return (
    <div className={s.intro}>
      <p>{studio.intro}</p>
      <div data-interactive>
        <a href="#lab">
          {studio.studioLink}
          <ArrowDown size={16} />
        </a>
        <a href="#brief">
          {studio.choose}
          <ArrowDown size={16} />
        </a>
      </div>
    </div>
  );
}

export function Photo() {
  const [raw, show] = useState(false);
  const t = studio.backstage;
  return (
    <div className={layout.photo}>
      <button
        className={s.photo}
        aria-label={t.flip}
        aria-pressed={raw}
        onClick={() => show(!raw)}
      >
        <Image
          src="/portfolio/work/portrait.webp"
          width={1920}
          height={2880}
          unoptimized
          alt={showcase.about.photo}
        />
        <span className={s.cut} data-reveal-photo>
          <Image
            src={profile.portrait}
            unoptimized={profile.portrait.endsWith(".webp")}
            alt=""
            fill
            sizes="(max-width:760px) 72vw,32vw"
          />
        </span>
        <span className={s.rawLabel} data-interactive>
          {raw ? t.edited : t.photo} ↗
        </span>
      </button>
      <p>{showcase.about.caption}</p>
    </div>
  );
}

export function BehindScenes() {
  const t = studio.backstage;
  const [view, setView] = useState(0);
  const [playing, play] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!playing || view === 3) return;
    const id = setTimeout(() => setView(view + 1), 3500);
    return () => clearTimeout(id);
  }, [view, playing]);
  return (
    <section id="backstage" className={s.backstage}>
      <div className={s.copy}>
        <p>{t.label}</p>
        <h2>{t.headline}</h2>
        <div className={s.options} data-interactive>
          {t.modes.map((m, i) => (
            <button
              key={i}
              aria-pressed={i === view}
              onClick={() => {
                play(false);
                setView(i);
              }}
            >
              {m}
            </button>
          ))}
        </div>
        <p aria-live="polite">{t.captions[view]}</p>
        <button
          className={s.play}
          data-interactive
          onClick={() => {
            if (!playing) setView(0);
            else video.current?.pause();
            play(!playing);
          }}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
          {playing ? t.stop : t.tour}
        </button>
      </div>
      <div className={s.stage}>
        <div className={s.art} key={view} data-view={view}>
          {view === 3 ? (
            <video
              ref={video}
              src="/portfolio/work/terrazzo.webm"
              aria-label={t.video}
              muted
              autoPlay
              controls
              playsInline
              onEnded={() => play(false)}
              onPause={() => play(false)}
              onError={() => play(false)}
            />
          ) : view === 2 ? (
            <Cover />
          ) : (
            <Image
              alt={t.modes[view]}
              src={
                view === 0
                  ? "/portfolio/work/early.webp"
                  : "/portfolio/work/logos.webp"
              }
              width={view === 0 ? 1440 : 1000}
              height={view === 0 ? 4077 : 1040}
              unoptimized
            />
          )}
        </div>
        {view === 0 && (
          <div className={s.pencil}>
            {t.note}
            <svg
              viewBox="0 0 90 44"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M88 42Q81 8 3 12M14 4 3 12 16 22" />
            </svg>
          </div>
        )}
      </div>
    </section>
  );
}

export function Picker({ prepare }: { prepare: (index: number) => void }) {
  const t = studio.picker;
  const [pick, set] = useState(0);
  const [, name, plan, target, draft] = t.needs[pick];
  const url = buildTelegramLink("Здравствуйте! " + draft);
  return (
    <section id="brief" className={s.brief} data-interactive>
      <h2>{t.title}</h2>
      <div className={s.pickerBody}>
        <div className={s.needs} role="group" aria-label={t.title}>
          {t.needs.map(([label], i) => (
            <button key={i} aria-pressed={pick === i} onClick={() => set(i)}>
              {label}
              <ArrowRight size={22} />
            </button>
          ))}
        </div>
        <div key={pick} className={s.solution}>
          <div aria-live="polite">
            <h3>{name}</h3>
            <p>{plan}</p>
          </div>
          <a
            href={"#" + target}
            onClick={() => {
              prepare(pick);
              document
                .getElementById(target)
                ?.dispatchEvent(new Event("portfolio-preview"));
            }}
            data-finish
          >
            {t.link}
            <ArrowUpRight size={19} />
          </a>
          {url && (
            <a href={url} target="_blank" rel="noopener noreferrer" data-finish>
              {t.chat}
              <ArrowUpRight size={21} />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

function Bridge({ night }: { night: boolean }) {
  return (
    <svg
      viewBox="0 0 1200 140"
      aria-hidden="true"
      className={s.bridge}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g strokeWidth="1.5">
        <path d="M0 104H1200M0 109H1200M24 96H1176M106 113V99m967 0v14" />
        <path d="M240 132V13h6v119m705 0V13h6v119" strokeWidth="3" />
        <path
          d="M3 104 243 19 473 103M721 103 954 19 1196 104"
          strokeWidth="2"
        />
        {[243, 954].map((x, i) => (
          <g key={x}>
            {Array.from({ length: 10 }, (_, k) => (
              <path
                key={k}
                d={
                  "M" +
                  (x - 226 + k * 21) +
                  " 103 L" +
                  x +
                  " " +
                  (22 + 5 * k) +
                  " L" +
                  (x + 226 - 21 * k) +
                  " 103"
                }
              />
            ))}
            <path d={"M" + (x - 6) + " 127h12v10h-12z"} fill="currentColor" />
            <circle
              cx={x}
              cy={8}
              r={2.6}
              fill={i ? "#f67455" : "currentColor"}
              stroke="none"
            />
          </g>
        ))}
        <path
          d="M11 132h180m74 1h151m6-4h110m52 4h179m10-4h104m130 4h186M281 119h44m93 1h178m25 0h98M810 122h58m-541 14h37m166 0h15m131-10h64m86 9h43M457 105v20m286-20v20"
          opacity=".58"
        />
        <path d="M243 96H5m490 0h201m278 0h206" strokeWidth="2" />
        {Array.from({ length: 46 }, (_, i) => (
          <path key={i} d={"M" + (38 + 25 * i) + " 96v8"} />
        ))}
      </g>
      <g className={s.sky} fill={night ? "#c5ff87" : "#ef6734"} stroke="none">
        {night ? (
          <path d="M606 13a34 34 0 1 0 27 50 36 36 0 0 1-27-50" />
        ) : (
          <circle cx="600" cy="51" r="31" />
        )}
      </g>
      {night && (
        <path
          d="M527 33h12m-6-6v12m125-16h10m-5-5v10m8 42h6m-3-3v6M498 65h6m-3-3v6"
          strokeWidth="2"
        />
      )}
      <path
        className={s.light}
        d="M4 100h1192"
        strokeWidth="4"
        strokeDasharray="12 1200"
        stroke={night ? "#ffd789" : "#ed642f"}
      />
    </svg>
  );
}

export function Contact() {
  const [time, set] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("ru-RU", {
      timeZone: "Asia/Yekaterinburg",
      hourCycle: "h23",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const tick = () => set(format.format(new Date()));
    tick();
    const handle = setInterval(tick, 1000);
    return () => clearInterval(handle);
  }, []);
  const hour = Number(time.slice(0, 2));
  const night = !!time && (hour < 7 || hour >= 20);
  const tg = getContactLink("footer");
  return (
    <footer
      className={layout.contact + " " + s.landscape}
      data-night={night}
      id="contact"
    >
      <div className={layout.footerMeta}>
        <span>{profile.name}</span>
        <span className={layout.time}>
          {night ? <Moon size={16} /> : <Sun size={16} />} {studio.city}{" "}
          {time && <time>{time}</time>} <small>{studio.zone}</small>
        </span>
        <a href="#top">
          {copy.footer.toTop}
          <ArrowUp size={18} />
        </a>
      </div>
      <h2>
        {showcase.contact[0]}
        <br />
        {showcase.contact[1]}
      </h2>
      <Bridge night={night} />
      <div id="messengers" className={layout.messengers}>
        <p>{copy.contactSection.description}</p>
        {tg && (
          <a href={tg} target="_blank" rel="noopener noreferrer">
            <Image
              src="/portfolio/telegram.svg"
              alt=""
              width={42}
              height={42}
            />
            {portfolioCopy.contactTelegram}
            <ArrowUpRight />
          </a>
        )}
        {profile.max && (
          <a href={profile.max} target="_blank" rel="noopener noreferrer">
            <Image src="/portfolio/max.svg" alt="" width={42} height={42} />
            {portfolioCopy.contactMax}
            <ArrowUpRight />
          </a>
        )}
        {!tg && !profile.max && <p>{copy.contactSection.unavailable}</p>}
      </div>
    </footer>
  );
}

// A small companion to the native pointer. Controls always keep the normal cursor.
export function ProjectCursor() {
  const pointer = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const media = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion:no-preference)",
    );
    const el = pointer.current!;
    const hide = () => {
      el.hidden = true;
    };
    function move(event: PointerEvent) {
      const target = event.target;
      const project =
        target instanceof Element ? target.closest("article[id]") : null;
      if (
        !media.matches ||
        event.pointerType !== "mouse" ||
        !project ||
        !(target instanceof Element) ||
        target.closest("button,a,select,input,textarea,dialog")
      ) {
        hide();
        return;
      }
      el.dataset.project = project.id;
      el.style.transform =
        "translate3d(" + event.clientX + "px," + event.clientY + "px,0)";
      el.hidden = false;
    }
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", hide);
    window.addEventListener("scroll", hide, { passive: true });
    window.addEventListener("blur", hide);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
      window.removeEventListener("scroll", hide);
      window.removeEventListener("blur", hide);
    };
  }, []);
  return <span className={s.cursor} ref={pointer} hidden aria-hidden="true" />;
}
