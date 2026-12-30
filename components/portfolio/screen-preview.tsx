import Image from "next/image";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minus,
  Plus,
  X,
} from "lucide-react";
import { copy, showcase, studio } from "@/data/projects";
import { useMotionPreference } from "./use-motion-preference";
import s from "./screen-preview.module.css";

const t = studio.viewer;
const levels = [1, 1.5, 2, 3, 4];

type Screen = {
  source: string;
  width: number;
  height: number;
  label: string;
  alt: string;
};

function screen(
  source: string,
  width: number,
  height: number,
  label: string,
  alt = label,
): Screen {
  return { source: "/portfolio/work/" + source, width, height, label, alt };
}

const { baza, tria } = showcase;
const albums = {
  baza: {
    title: baza.title,
    screens: [
      screen("baza.png", 1280, 948, baza.modes[0], baza.alt[0]),
      screen("baza-mobile.png", 360, 1777, baza.modes[1], baza.alt[1]),
      ...["student", "teacher", "plan", "notebook"].map((key, i) => {
        const label = studio.education.gallery[i];
        return screen(
          "baza-" + key + ".png",
          i < 2 ? 1280 : 1340,
          [900, 800, 960, 960][i],
          label,
          baza.title + " · " + label,
        );
      }),
    ],
  },
  tria: {
    title: tria.title,
    screens: ["tria.html", "calc.html"].map((src, i) =>
      screen(src, 1360, 828, tria.modes[i], tria.alt + " · " + tria.modes[i]),
    ),
  },
  backstage: {
    title: studio.backstage.label,
    screens: [
      screen("early.webp", 1440, 4077, studio.backstage.modes[0]),
      screen("logos.webp", 1000, 1040, studio.backstage.modes[1]),
    ],
  },
};

type Album = keyof typeof albums;

function StillFrame({ item }: { item: Screen }) {
  return (
    <iframe
      loading="lazy"
      inert
      title={item.alt}
      sandbox=""
      src={item.source}
    />
  );
}

export function ScreenPreview({
  album,
  index,
  stop,
}: {
  album: Album;
  index: number;
  stop?: () => void;
}) {
  const [opener, setOpener] = useState<HTMLButtonElement | null>(null);
  const item = albums[album].screens[index];
  const frame = album === "tria";
  return (
    <>
      {frame && <StillFrame item={item} />}
      <button
        type="button"
        className={s.open}
        data-frame={frame || undefined}
        aria-label={t.open + " · " + item.label}
        aria-haspopup="dialog"
        onClick={(event) => {
          stop?.();
          setOpener(event.currentTarget);
        }}
      >
        {!frame && (
          <Image
            src={item.source}
            width={item.width}
            height={item.height}
            alt={item.alt}
            unoptimized
          />
        )}
        <span data-interactive aria-hidden="true">
          <Maximize2 size={18} />
        </span>
      </button>
      {opener &&
        createPortal(
          <Viewer
            album={album}
            initial={index}
            opener={opener}
            dismiss={() => setOpener(null)}
          />,
          document.body,
        )}
    </>
  );
}

// Move the viewport as a whole so the screenshot never stretches. Clip it
// to the part of the thumbnail that's visible inside its scrollable frame.
function animateScreen(
  dialog: HTMLDialogElement,
  viewport: HTMLDivElement,
  opener: HTMLButtonElement,
  closing: boolean,
) {
  const sheet = viewport.querySelector<HTMLElement>("." + s.sheet);
  if (!sheet || !opener.clientWidth || !dialog.animate) return [];
  const frame = opener.parentElement!;
  const card = frame.getBoundingClientRect();
  const view = viewport.getBoundingClientRect();
  const image = sheet.getBoundingClientRect();
  const caption = dialog.querySelector<HTMLElement>("." + s.caption)!;
  const label = caption.getBoundingClientRect();
  const img = opener.querySelector("img");
  const ratio = img?.naturalWidth
    ? img.naturalWidth / img.naturalHeight
    : opener.clientWidth / opener.clientHeight;
  const width = Math.min(opener.clientWidth, opener.clientHeight * ratio);
  const height = width / ratio;
  const top =
    opener.offsetTop - frame.scrollTop + (opener.clientHeight - height) / 2;
  const visibleTop = Math.max(0, top);
  const visibleHeight = Math.min(top + height, frame.clientHeight) - visibleTop;
  const angle = new DOMMatrixReadOnly(getComputedStyle(frame).transform);
  const rotation = Math.atan2(angle.b, angle.a);
  const cx = card.left + card.width / 2;
  const cy = card.top + card.height / 2;
  const y = visibleTop - frame.clientHeight / 2;
  const scale = width / Math.min(image.width, view.width);
  const upper = Math.max(0, image.top - view.top);
  const side = Math.max(0, (view.width - image.width) / 2);
  const lower = Math.max(upper, view.height - upper - visibleHeight / scale);
  const inset = `${upper}px ${side}px ${lower}px`;
  const start = [
    `translate(${cx - view.left}px,${cy - view.top}px)`,
    `rotate(${rotation}rad) translateY(${y}px) scale(${scale})`,
    `translate(${-view.width / 2}px,${-upper}px)`,
  ].join(" ");

  const timing: KeyframeAnimationOptions = {
    duration: closing ? 425 : 580,
    easing: "cubic-bezier(.44,0,.14,1)",
    direction: closing ? "reverse" : "normal",
    fill: closing ? "forwards" : "none",
  };
  return [
    viewport.animate(
      [
        {
          transform: start,
          opacity: 0,
          clipPath: `inset(${inset} round 10px)`,
        },
        { opacity: 1, offset: 0.1 },
        { transform: "none", clipPath: "inset(0px round 0px)", opacity: 1 },
      ],
      timing,
    ),
    frame.animate(
      [{ opacity: 1 }, { opacity: 0, offset: 0.15 }, { opacity: 0 }],
      timing,
    ),
    caption.animate(
      [
        {
          transform: `translate(${cx - width / 2 - label.left}px,${cy + y - label.bottom - 8}px)`,
          opacity: 0,
        },
        { opacity: 1, offset: 0.32 },
        { transform: "none", opacity: 1 },
      ],
      timing,
    ),
    dialog.animate(
      [
        { backgroundColor: "transparent" },
        { backgroundColor: getComputedStyle(dialog).backgroundColor },
      ],
      timing,
    ),
    ...Array.from(dialog.querySelectorAll(`.${s.tools},.${s.close}`), (el) =>
      el.animate(
        [{ opacity: 0 }, { opacity: 0, offset: 0.48 }, { opacity: 1 }],
        timing,
      ),
    ),
  ];
}

function Viewer({
  album,
  initial,
  opener,
  dismiss,
}: {
  album: Album;
  initial: number;
  opener: HTMLButtonElement;
  dismiss: () => void;
}) {
  const { title, screens } = albums[album];
  const [index, show] = useState(initial);
  const [level, setLevel] = useState(0);
  const [failed, fail] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const motion = useRef<Animation[]>([]);
  const closing = useRef(false);
  const reduced = useMotionPreference();
  const center = useRef<{ x: number; y: number } | null>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const item = screens[index];

  // Zoom about the centre. Both reset and changing slides start at the top.
  useLayoutEffect(() => {
    const box = viewport.current!;
    const point = center.current;
    box.scrollLeft = point
      ? point.x * box.scrollWidth - box.clientWidth / 2
      : 0;
    box.scrollTop = point
      ? point.y * box.scrollHeight - box.clientHeight / 2
      : 0;
    center.current = null;
  }, [index, level]);

  useLayoutEffect(() => {
    const node = dialog.current!;
    const box = viewport.current!;
    const previous = document.body.style.overflow;
    node.showModal();
    document.body.style.overflow = "hidden";
    // Only the first opening inherits the thumbnail's reading position.
    const tall = box.querySelector<HTMLElement>("[data-tall]");
    if (tall && opener.clientWidth) {
      box.scrollTop =
        (opener.parentElement!.scrollTop * tall.clientWidth) /
        opener.clientWidth;
    }
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      motion.current = animateScreen(node, box, opener, false);
    }
    return () => {
      motion.current.forEach((animation) => animation.cancel());
      node.close();
      document.body.style.overflow = previous;
      opener.focus({ preventScroll: true });
    };
  }, [opener]);

  useLayoutEffect(() => {
    if (reduced) motion.current.forEach((animation) => animation.finish());
  }, [reduced]);

  function close() {
    if (closing.current) return;
    closing.current = true;
    const active = motion.current;
    if (active[0]?.playState === "running") {
      active.forEach((animation) => animation.reverse());
    } else {
      motion.current = reduced
        ? []
        : animateScreen(dialog.current!, viewport.current!, opener, true);
    }
    if (!motion.current.length) return dismiss();
    void motion.current[0].finished.then(dismiss, dismiss);
  }

  function stopMotion() {
    motion.current.forEach((animation) => animation.cancel());
    motion.current = [];
  }

  function change(delta: number) {
    if (closing.current) return;
    stopMotion();
    drag.current = null;
    swipe.current = null;
    show((i) => (i + delta + screens.length) % screens.length);
    setLevel(0);
    fail(false);
    center.current = null;
  }

  function zoom(next: number) {
    if (closing.current || next < 0 || next >= levels.length) return;
    stopMotion();
    const box = viewport.current!;
    if (next === 0 && level === 0) {
      box.scrollTo(0, 0);
      return;
    }
    center.current =
      next === 0
        ? null
        : {
            x: (box.scrollLeft + box.clientWidth / 2) / box.scrollWidth,
            y: (box.scrollTop + box.clientHeight / 2) / box.scrollHeight,
          };
    setLevel(next);
  }

  return (
    <dialog
      ref={dialog}
      className={s.viewer}
      aria-label={title + " · " + t.open}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onKeyDown={(event) => {
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        if (event.key === "Tab") {
          const controls = event.currentTarget.querySelectorAll<HTMLElement>(
            "button:enabled,[tabindex='0']",
          );
          const first = controls[0],
            last = controls[controls.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
          return;
        }
        switch (event.key) {
          case "ArrowLeft":
            change(-1);
            break;
          case "ArrowRight":
            change(1);
            break;
          case "+":
          case "=":
            zoom(level + 1);
            break;
          case "-":
            zoom(level - 1);
            break;
          case "0":
            zoom(0);
            break;
          default:
            return;
        }
        event.preventDefault();
      }}
    >
      <div className={s.top}>
        <div className={s.caption} aria-live="polite" aria-atomic="true">
          <strong>{title}</strong>
          <span>{item.label}</span>
        </div>
        <button
          type="button"
          className={s.close}
          aria-label={copy.projects.close}
          onClick={close}
        >
          <X />
        </button>
      </div>
      <div
        className={s.viewport}
        ref={viewport}
        tabIndex={0}
        role="region"
        aria-label={item.alt}
        data-zoomed={level > 0 || undefined}
        onTouchStart={(event) => {
          const point = event.touches[0];
          swipe.current =
            level === 0 && event.touches.length === 1
              ? { x: point.clientX, y: point.clientY }
              : null;
        }}
        onTouchEnd={(event) => {
          if (!swipe.current) return;
          const point = event.changedTouches[0];
          const dx = point.clientX - swipe.current.x;
          const dy = point.clientY - swipe.current.y;
          swipe.current = null;
          if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 2)
            change(dx < 0 ? 1 : -1);
        }}
        onTouchCancel={() => {
          swipe.current = null;
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        onPointerDown={(e) => {
          if (
            e.pointerType !== "mouse" ||
            e.button !== 0 ||
            e.target === e.currentTarget
          )
            return;
          const el = e.currentTarget;
          if (
            el.scrollHeight <= el.clientHeight &&
            el.scrollWidth <= el.clientWidth
          )
            return;
          if ((e.target as HTMLElement).closest("button")) return;
          drag.current = {
            x: el.scrollLeft + e.clientX,
            y: el.scrollTop + e.clientY,
          };
          (e.target as Element).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          e.currentTarget.scrollLeft = drag.current.x - e.clientX;
          e.currentTarget.scrollTop = drag.current.y - e.clientY;
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        {failed ? (
          <div className={s.error}>
            <p>{t.failed}</p>
            <button type="button" onClick={() => fail(false)}>
              {t.retry}
            </button>
          </div>
        ) : (
          <div
            key={item.source}
            className={s.sheet}
            style={
              {
                "--ratio": item.width / item.height,
                "--zoom": levels[level],
                "--native": item.width + "px",
              } as CSSProperties
            }
            data-tall={item.height > item.width * 1.6 || undefined}
          >
            {album === "tria" ? (
              <StillFrame item={item} />
            ) : (
              <Image
                alt={item.alt}
                src={item.source}
                unoptimized
                loading="eager"
                draggable={false}
                width={item.width}
                height={item.height}
                onError={() => fail(true)}
              />
            )}
          </div>
        )}
      </div>
      <div className={s.tools}>
        <button
          type="button"
          onClick={() => change(-1)}
          aria-label={t.previous}
        >
          <ChevronLeft />
        </button>
        <div>
          <button
            type="button"
            onClick={() => zoom(level - 1)}
            disabled={!level}
            aria-label={t.zoomOut}
          >
            <Minus size={19} />
          </button>
          <button
            type="button"
            onClick={() => zoom(0)}
            aria-label={t.fit}
            title={t.fit}
          >
            {levels[level] * 100}%
          </button>
          <button
            type="button"
            onClick={() => zoom(level + 1)}
            disabled={level === levels.length - 1}
            aria-label={t.zoomIn}
          >
            <Plus size={19} />
          </button>
        </div>
        <button type="button" onClick={() => change(1)} aria-label={t.next}>
          <ChevronRight />
        </button>
      </div>
    </dialog>
  );
}
