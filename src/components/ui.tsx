import {
  createElement,
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type ElementType,
  type MouseEventHandler,
  type ReactNode,
} from "react";
import { cn } from "@/utils/cn";
import { useInView } from "@/lib/hooks";
import { useA11y } from "@/state/a11y";

/* ───────── Иконки ───────── */
type IconProps = { className?: string };
export const ArrowRight = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M4 10h11m0 0-4.5-4.5M15 10l-4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const ArrowUpRight = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M6 14 14 6m0 0H7.5M14 6v6.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const PlayIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
    <path d="M7 4.6v10.8a.6.6 0 0 0 .92.5l8.4-5.4a.6.6 0 0 0 0-1L7.92 4.1A.6.6 0 0 0 7 4.6Z" fill="currentColor" />
  </svg>
);
export const CloseIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
export const PlusIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
export const CheckIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="m4.5 10.5 3.5 3.5 7.5-8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ───────── Логотип ───────── */
export function LogoMark({ className }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="18.6" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="20" cy="20" r="14" stroke="currentColor" strokeWidth="0.9" strokeDasharray="1.6 3.1" opacity="0.55" />
      <path d="M20 8.6 26.8 18h-4.1l5.6 7.6H11.7l5.6-7.6h-4.1L20 8.6Z" fill="currentColor" />
      <rect x="19" y="25.4" width="2" height="4.4" rx="0.6" fill="currentColor" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <LogoMark className="size-9 shrink-0" />
      <span className="text-[1.18rem] font-semibold leading-none tracking-[-0.035em]">
        Югра<span className="serif-i px-[0.04em] text-[1.22em] font-semibold">Лес</span>Строй
      </span>
    </span>
  );
}

/* ───────── Кнопка ───────── */
type BtnProps = {
  variant?: "primary" | "ghost" | "ghostLight" | "dark" | "light";
  size?: "md" | "lg";
  icon?: "arrow" | "play" | "up" | "none";
  href?: string;
  type?: "button" | "submit";
  onClick?: MouseEventHandler<HTMLElement>;
  className?: string;
  children: ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
  ariaHaspopup?: "dialog";
  external?: boolean;
};

const BTN_STYLE: Record<NonNullable<BtnProps["variant"]>, { base: string; fill: string; ring: string }> = {
  primary: {
    base: "bg-sprout text-ink",
    fill: "bg-bone",
    ring: "bg-ink text-sprout",
  },
  ghost: {
    base: "border border-bone/30 text-bone hover:text-ink focus-visible:text-ink",
    fill: "bg-bone",
    ring: "border border-bone/30 group-hover:border-ink/25 group-hover:text-ink group-focus-visible:text-ink",
  },
  ghostLight: {
    base: "border border-forest/25 text-forest hover:text-bone focus-visible:text-bone",
    fill: "bg-forest",
    ring: "border border-forest/25 group-hover:border-bone/30 group-hover:text-bone group-focus-visible:text-bone",
  },
  dark: {
    base: "bg-ink text-bone",
    fill: "bg-moss",
    ring: "bg-sprout text-ink",
  },
  light: {
    base: "bg-bone text-ink",
    fill: "bg-sprout",
    ring: "bg-ink text-bone",
  },
};

export function Button({
  variant = "primary",
  size = "md",
  icon = "arrow",
  href,
  type = "button",
  onClick,
  className,
  children,
  disabled,
  ariaLabel,
  ariaHaspopup,
  external,
}: BtnProps) {
  const st = BTN_STYLE[variant];
  const cls = cn(
    "group relative isolate inline-flex shrink-0 items-center gap-4 overflow-hidden rounded-full font-medium whitespace-nowrap select-none",
    "transition-colors duration-500 disabled:cursor-not-allowed disabled:opacity-50",
    size === "md" ? "h-12 pr-1.5 pl-6 text-[0.95rem]" : "h-14 pr-2 pl-7 text-base",
    st.base,
    className,
  );
  const inner = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 -z-10 translate-y-[102%] rounded-[inherit] transition-transform duration-[650ms] ease-expo group-hover:translate-y-0 group-focus-visible:translate-y-0",
          st.fill,
        )}
      />
      <span>{children}</span>
      {icon !== "none" && (
        <span
          aria-hidden="true"
          className={cn(
            "grid shrink-0 place-items-center overflow-hidden rounded-full transition-colors duration-500",
            size === "md" ? "size-9" : "size-10",
            st.ring,
          )}
        >
          <span className="grid transition-transform duration-500 ease-expo group-hover:translate-x-0.5">
            {icon === "play" ? (
              <PlayIcon className="size-3.5" />
            ) : icon === "up" ? (
              <ArrowUpRight className="size-[1.1rem]" />
            ) : (
              <ArrowRight className="size-[1.1rem]" />
            )}
          </span>
        </span>
      )}
    </>
  );
  if (href) {
    return (
      <a
        href={href}
        onClick={onClick as MouseEventHandler<HTMLAnchorElement>}
        className={cls}
        aria-label={ariaLabel}
        {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
      >
        {inner}
      </a>
    );
  }
  return (
    <button
      type={type}
      onClick={onClick as MouseEventHandler<HTMLButtonElement>}
      className={cls}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-haspopup={ariaHaspopup}
    >
      {inner}
    </button>
  );
}

/* ───────── Подпись раздела ───────── */
export function SectionLabel({ n, children, className }: { n: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("label flex items-center gap-3", className)}>
      <span className="num">({n})</span>
      <span aria-hidden="true" className="h-px w-8 bg-current opacity-40" />
      <span>{children}</span>
    </div>
  );
}

/* ───────── Появление при прокрутке ───────── */
export function Reveal({
  as = "div",
  delay = 0,
  className,
  children,
  clip,
  style,
  ...rest
}: {
  as?: ElementType;
  delay?: number;
  className?: string;
  children: ReactNode;
  clip?: boolean;
  style?: CSSProperties;
} & Record<string, unknown>) {
  const [ref, seen] = useInView<HTMLElement>();
  return createElement(
    as,
    {
      ref,
      className: cn(clip ? "reveal-clip" : "reveal", seen && "in", className),
      style: { "--d": `${delay}ms`, ...style } as CSSProperties,
      ...rest,
    },
    children,
  );
}

/* ───────── 3D-наклон по курсору ───────── */
export function Tilt({
  children,
  className,
  max = 7,
  innerClassName,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  max?: number;
}) {
  const { reduceMotion } = useA11y();
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  const move: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (reduceMotion || e.pointerType === "touch" || !wrap.current || !inner.current) return;
    const r = wrap.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    const s = inner.current.style;
    s.setProperty("--rx", `${(-py * max).toFixed(2)}deg`);
    s.setProperty("--ry", `${(px * max).toFixed(2)}deg`);
    s.setProperty("--gx", `${((px + 0.5) * 100).toFixed(1)}%`);
    s.setProperty("--gy", `${((py + 0.5) * 100).toFixed(1)}%`);
  };
  const leave = () => {
    const s = inner.current?.style;
    if (!s) return;
    s.setProperty("--rx", "0deg");
    s.setProperty("--ry", "0deg");
  };

  return (
    <div ref={wrap} onPointerMove={move} onPointerLeave={leave} className={cn("[perspective:1200px]", className)}>
      <div
        ref={inner}
        className={cn(
          "relative h-full w-full transition-transform duration-300 ease-out will-change-transform [transform-style:preserve-3d]",
          innerClassName,
        )}
        style={{ transform: "rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))" }}
      >
        {children}
      </div>
    </div>
  );
}

/* ───────── Годичные кольца ───────── */
function ringPath(r: number, seed: number) {
  const N = 140;
  const pts: string[] = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const w =
      1 + 0.03 * Math.sin(a * 3 + seed) + 0.018 * Math.sin(a * 5 + seed * 1.7) + 0.01 * Math.sin(a * 9 + seed * 2.3);
    pts.push(`${(200 + Math.cos(a) * r * w).toFixed(1)} ${(200 + Math.sin(a) * r * w).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

export function Rings({
  count = 12,
  className,
  active,
  strokeWidth = 1,
  gap = 15,
  start = 10,
}: {
  count?: number;
  className?: string;
  /** подсвечивать кольца с индексами ≤ active */
  active?: number;
  strokeWidth?: number;
  gap?: number;
  start?: number;
}) {
  const paths = useMemo(() => Array.from({ length: count }, (_, i) => ringPath(start + i * gap, i * 0.9 + 0.4)), [count, gap, start]);
  return (
    <svg viewBox="0 0 400 400" fill="none" className={className} aria-hidden="true">
      {paths.map((d, i) => {
        const on = active === undefined ? true : i <= active;
        return (
          <path
            key={i}
            d={d}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
            style={{
              opacity: active === undefined ? 1 - (i / count) * 0.65 : on ? (i === active ? 1 : 0.45) : 0.12,
              transition: "opacity .8s var(--ease-expo)",
            }}
          />
        );
      })}
    </svg>
  );
}

/* ───────── Текст, проявляющийся по мере прокрутки ───────── */
export type ScrubSegment = string | { i: string };

export function ScrubText({
  segments,
  className,
  as = "p",
}: {
  segments: ScrubSegment[];
  className?: string;
  as?: ElementType;
}) {
  const ref = useRef<HTMLElement>(null);
  const { reduceMotion } = useA11y();

  const words = useMemo(() => {
    const out: { w: string; italic: boolean }[] = [];
    segments.forEach((s) => {
      const italic = typeof s !== "string";
      (italic ? s.i : s)
        .split(/\s+/)
        .filter(Boolean)
        .forEach((w) => out.push({ w, italic }));
    });
    return out;
  }, [segments]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduceMotion) {
      el.style.setProperty("--p", "1");
      return;
    }
    let raf = 0;
    const calc = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (vh * 0.88 - r.top) / (r.height + vh * 0.42);
      el.style.setProperty("--p", Math.min(1, Math.max(0, p)).toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(calc);
    };
    calc();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduceMotion]);

  return createElement(
    as,
    { ref, className, style: { "--n": words.length } as CSSProperties },
    words.map((x, i) => (
      <span key={i}>
        <span className={cn("scrub-word", x.italic && "serif-i")} style={{ "--i": i } as CSSProperties}>
          {x.w}
        </span>{" "}
      </span>
    )),
  );
}
