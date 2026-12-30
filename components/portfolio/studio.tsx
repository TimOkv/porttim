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
import { getContactLink } from "@/lib/telegram";
import { briefLink, useVisitBrief } from "./brief-actions";
import { Cover } from "./lab";
import { Bridge } from "./bridge";
import { ScreenPreview } from "./screen-preview";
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
        <div
          className={s.art}
          key={view}
          data-view={view}
          role={view === 0 ? "region" : undefined}
          aria-label={view === 0 ? t.modes[0] : undefined}
          tabIndex={view === 0 ? 0 : undefined}
        >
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
            <ScreenPreview
              album="backstage"
              index={view}
              stop={() => play(false)}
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
  const visit = useVisitBrief();
  const [, name, plan, target] = t.needs[pick];
  const url = briefLink(pick);
  return (
    <section id="brief" className={s.brief} data-interactive>
      <h2>{t.title}</h2>
      <div className={s.pickerBody}>
        <div className={s.needs} role="group" aria-label={t.title}>
          {t.needs.map(([label], i) => (
            <button
              key={i}
              aria-pressed={pick === i}
              onClick={() => {
                visit(null);
                set(i);
              }}
            >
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
            onClick={(event) => {
              if (
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              visit(pick);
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
    let handle: number | undefined;
    function syncClock() {
      window.clearInterval(handle);
      if (document.hidden) return;
      tick();
      handle = window.setInterval(tick, 1000);
    }
    syncClock();
    document.addEventListener("visibilitychange", syncClock);
    return () => {
      window.clearInterval(handle);
      document.removeEventListener("visibilitychange", syncClock);
    };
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
      <div className={s.riverside}>
        <h2>
          {showcase.contact[0]}
          <br />
          {showcase.contact[1]}
        </h2>
        <Bridge night={night} />
      </div>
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
