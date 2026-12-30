"use client";
import { useMotionPreference } from "./use-motion-preference";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, Menu, X, ChevronDown } from "lucide-react";
import {
  MotionConfig,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  categories,
  categoryLabels,
  copy,
  portfolioCopy as text,
  showcase,
  profile,
  services,
  processSteps,
  type Project,
  type Category,
} from "@/data/projects";
import { getProjectContactLink } from "@/lib/telegram";
import { Featured, LeadDemo, archive } from "./featured";
import { Artwork } from "./motion-details";
import { Laboratory } from "./lab";
import { LocalMetrics } from "./metrics";
import { Support } from "./support";
import { BriefProvider } from "./brief-actions";
import { Contact, Photo, BehindScenes, Intro, Picker } from "./studio";
import styles from "./portfolio.module.css";
const ease = [0.22, 1, 0.36, 1] as const;
function SiteHeader() {
  const hold = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasHeld = useRef(false);
  function clearHold() {
    if (hold.current !== null) {
      clearTimeout(hold.current);
      hold.current = null;
    }
  }
  useEffect(() => clearHold, []);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    const closeOutside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 701px)");
    const closeOnResize = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOutside);
    desktop.addEventListener("change", closeOnResize);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOutside);
      desktop.removeEventListener("change", closeOnResize);
    };
  }, [menuOpen]);
  return (
    <header
      className={styles.header}
      ref={header}
      data-reveal
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setMenuOpen(false);
      }}
    >
      <a
        href="#top"
        className={styles.brand}
        aria-label={text.brandName}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          clearHold();
          wasHeld.current = false;
          hold.current = setTimeout(() => {
            wasHeld.current = true;
            setMenuOpen(false);
            location.hash = "lab";
          }, 750);
        }}
        onPointerCancel={clearHold}
        onPointerLeave={clearHold}
        onPointerUp={clearHold}
        onContextMenu={(e) => {
          if (hold.current || wasHeld.current) e.preventDefault();
        }}
        onClick={(e) => {
          setMenuOpen(false);
          if (wasHeld.current && e.detail !== 0) e.preventDefault();
          wasHeld.current = false;
        }}
      >
        <Image
          src="/portfolio/okunev-ai.svg"
          draggable={false}
          alt=""
          width={120}
          height={32}
          aria-hidden="true"
        />
      </a>
      <button
        ref={menuButton}
        type="button"
        className={styles.menuToggle}
        data-mobile-menu
        aria-label={menuOpen ? copy.menuClose : copy.menuOpen}
        aria-expanded={menuOpen}
        aria-controls="portfolio-navigation"
        onClick={() => setMenuOpen((value) => !value)}
      >
        {menuOpen ? (
          <X size={20} aria-hidden="true" />
        ) : (
          <Menu size={20} aria-hidden="true" />
        )}
      </button>
      <nav
        id="portfolio-navigation"
        aria-label={copy.navigation}
        className={styles.nav}
        data-open={menuOpen}
      >
        {copy.nav.map((item) => (
          <a
            key={item.href}
            href={item.href}
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </a>
        ))}
      </nav>
      <a
        href="#messengers"
        className={styles.headerContact}
        onClick={() => setMenuOpen(false)}
      >
        {text.contactShort}
        <ArrowUpRight size={20} aria-hidden="true" />
      </a>
    </header>
  );
}

function Hero() {
  const hero = useRef<HTMLElement>(null);
  const reduced = useMotionPreference();
  const { scrollYProgress } = useScroll({
    target: hero,
    offset: ["start start", "end start"],
  });
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);
  return (
    <section ref={hero} className={styles.hero} id="top">
      <motion.div
        className={`${styles.orbit} ${styles.orbitOne}`}
        aria-hidden="true"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: reduced ? 0 : 1.8, ease }}
      />
      <motion.div
        className={`${styles.orbit} ${styles.orbitTwo}`}
        aria-hidden="true"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: reduced ? 0 : 2, ease }}
      />
      <h1 className={styles.srOnly}>{profile.name}</h1>
      <div className={styles.nameTrack} data-reveal aria-hidden="true">
        <div className={styles.heroName}>
          <div className={styles.marqueeTrack} data-name-marquee>
            {[0, 1].map((group) => (
              <div className={styles.marqueeGroup} key={group}>
                <span>{profile.name}</span>
                <span>{profile.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <motion.div
        className={styles.portrait}
        style={{
          y: reduced ? 0 : portraitY,
          scale: reduced ? 1 : portraitScale,
        }}
      >
        <div className={styles.portraitInner} data-reveal>
          <Portrait />
        </div>
      </motion.div>
      <a href="#projects" className={styles.scrollLink} data-reveal>
        <span>{text.scroll}</span>
        <ArrowDown size={48} strokeWidth={1.1} aria-hidden="true" />
      </a>
      <div className={styles.heroFoot}>
        <span>{copy.footer.rights}</span>
      </div>
    </section>
  );
}

function Portrait() {
  const [failed, setFailed] = useState(false);
  if (!profile.portrait || failed) return null;
  return (
    <Image
      src={profile.portrait}
      unoptimized={profile.portrait.endsWith(".webp")}
      alt={copy.hero.portraitAlt}
      fill
      preload
      sizes="(max-width: 700px) 150vw, (max-width: 1000px) 105vw, 90vw"
      ref={(image) => {
        if (image?.complete && image.naturalWidth === 0) setFailed(true);
      }}
      onError={() => setFailed(true)}
    />
  );
}

function ProjectDialog({
  onCards,
  selected,
  onClose,
}: {
  selected: Project | null;
  onCards: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);
  useEffect(() => {
    if (!selected) return;
    const node = dialog.current;
    const trigger = document.activeElement as HTMLElement | null;
    const previous = document.body.style.overflow;
    node?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      node?.close();
      document.body.style.overflow = previous;
      trigger?.focus({ preventScroll: true });
    };
  }, [selected]);
  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      data-origin={
        selected && (archive.includes(selected) ? "archive" : selected.id)
      }
      aria-labelledby="project-dialog-title"
      onCancel={() => close.current()}
      onClose={() => close.current()}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const controls = event.currentTarget.querySelectorAll<HTMLElement>(
          "button:not([disabled]),input:not([disabled]), a[href]",
        );
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom
        )
          close.current();
      }}
    >
      {selected && (
        <>
          <button
            type="button"
            className={styles.dialogClose}
            onClick={onClose}
            aria-label={copy.projects.close}
            autoFocus
          >
            <X size={24} />
          </button>
          {archive.includes(selected) && <Artwork id={selected.id} />}
          <p className={styles.kicker}>{categoryLabels[selected.category]}</p>
          <h2 id="project-dialog-title">{selected.title}</h2>
          <p className={styles.kicker}>{copy.projects.dialogDone}</p>
          <p>{selected.details}</p>
          <p className={styles.kicker}>{copy.projects.dialogResult}</p>
          <p className={styles.dialogResult}>
            {selected.result.value} {selected.result.text}
          </p>
          {selected.id === "web-to-sheets" && <LeadDemo />}
          <div className={styles.dialogActions}>
            {selected.id === "card-agent" && (
              <a
                href="#lab"
                className={styles.solidButton}
                onClick={() => {
                  onClose();
                  onCards();
                }}
              >
                {showcase.lab.generate}
                <ArrowDown size={20} />
              </a>
            )}
            {selected.url && (
              <a
                href={selected.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.solidButton}
              >
                {copy.projects.view}
                <ArrowUpRight size={20} />
              </a>
            )}
            {profile.telegram && (
              <a
                className={styles.outlineButton}
                href={getProjectContactLink(selected)!}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
              >
                {copy.contact}
                <ArrowUpRight size={20} />
              </a>
            )}
            {profile.max && (
              <a
                href={profile.max}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.outlineButton}
              >
                {text.contactMax}
                <ArrowUpRight size={20} />
              </a>
            )}
          </div>
        </>
      )}
    </dialog>
  );
}

function Works({
  onCards,
  desk,
  setDesk,
}: {
  onCards: () => void;
  desk: number;
  setDesk: (mode: number) => void;
}) {
  const [category, filter] = useState<Category | "all">("all");
  const [selected, open] = useState<Project | null>(null);
  const list =
    category === "all"
      ? archive
      : archive.filter((p) => p.category === category);
  return (
    <section id="projects" aria-label={showcase.heading}>
      <h2 className={styles.srOnly}>{showcase.heading}</h2>
      <Intro />
      <Featured open={open} />
      <Support mode={desk} select={setDesk} />
      <div className={styles.archive} id="archive">
        <div className={styles.archiveHeader}>
          <h2>{showcase.archive}</h2>
          <div
            className={styles.filters}
            data-interactive
            role="group"
            aria-label={copy.projects.filterLabel}
          >
            {(["all", ...categories] as const).map((item) => (
              <button
                type="button"
                key={item}
                aria-pressed={category === item}
                onClick={() => filter(item)}
              >
                {item === "all" ? copy.projects.all : categoryLabels[item]}
                <sup>
                  {item === "all"
                    ? archive.length
                    : archive.filter((p) => p.category === item).length}
                </sup>
              </button>
            ))}
          </div>
        </div>
        <span role="status" className={styles.srOnly}>
          {copy.projects.shown} {list.length}
        </span>
        <div className={styles.archiveList}>
          {list.map((project) => {
            return (
              <div key={project.id}>
                <button
                  className={styles.workRow}
                  type="button"
                  aria-label={copy.projects.details + ": " + project.title}
                  onClick={() => open(project)}
                >
                  <Artwork id={project.id} />
                  <span className={styles.workName}>{project.title}</span>
                  <span className={styles.summary}>
                    {project.done}
                    {project.id === "web-to-sheets" && (
                      <b data-interactive>{showcase.automation.title}</b>
                    )}
                    {project.id === "card-agent" && (
                      <b data-interactive>{showcase.lab.generate}</b>
                    )}
                  </span>
                  <ArrowUpRight data-interactive strokeWidth={1.4} />
                </button>
                <noscript>
                  <p>
                    {project.details} {project.result.value}{" "}
                    {project.result.text}
                  </p>
                </noscript>
              </div>
            );
          })}
        </div>
      </div>
      <ProjectDialog
        onCards={onCards}
        selected={selected}
        onClose={() => open(null)}
      />
    </section>
  );
}

function About({ onExplore }: { onExplore: () => void }) {
  const t = showcase.about;
  return (
    <section className={styles.about} id="about">
      <Photo />
      <div className={styles.story}>
        <h2>{t.title}</h2>
        {t.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <a data-interactive href="#lab" onClick={onExplore}>
          {t.link}
          <ArrowDown size={20} />
        </a>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section className={styles.services} id="services">
      <div>
        <h2>{showcase.serviceTitle}</h2>
        {services.map((item) => (
          <details name="services" key={item.name}>
            <summary>
              <h3>
                {item.name}
                <ChevronDown />
              </h3>
            </summary>
            <p data-service>{item.text}</p>
          </details>
        ))}
      </div>
      <div id="process" className={styles.process}>
        <h2>{showcase.process}</h2>
        <ol>
          {processSteps.map((step, i) => (
            <li key={step.title}>
              <span>{i + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function PortfolioContent() {
  const [mode, select] = useState(0);
  const [desk, setDesk] = useState(0);
  function prepare(choice: number) {
    if (choice === 2 || choice === 4) setDesk(choice === 4 ? 1 : 0);
    if (choice === 3 || choice === 5) select(choice === 3 ? 3 : 0);
  }
  const reduced = useMotionPreference();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  return (
    <div className={styles.page} data-portfolio>
      <a href="#main" className={styles.skipLink}>
        {copy.skip}
      </a>
      <motion.div
        className={styles.pageProgress}
        style={{ scaleX: reduced ? scrollYProgress : progress }}
        aria-hidden="true"
      />
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        {!reduced && (
          <div className={styles.intro} data-intro aria-hidden="true">
            <span>{profile.name}</span>
            <small>{text.intro}</small>
          </div>
        )}
        <Hero />
        <Works onCards={() => select(3)} desk={desk} setDesk={setDesk} />
        <About onExplore={() => select(0)} />
        <BehindScenes />
        <Laboratory mode={mode} select={select} />
        <Services />
        <Picker prepare={prepare} />
        <Contact />
      </main>
      <LocalMetrics />
    </div>
  );
}

export function Portfolio() {
  return (
    <MotionConfig reducedMotion="user">
      <BriefProvider>
        <PortfolioContent />
      </BriefProvider>
    </MotionConfig>
  );
}
