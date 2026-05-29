import * as React from "react";
import {
  motion,
  useReducedMotion,
  type Variants,
  type Transition,
} from "framer-motion";

/* ----------------------------------------------------------------------------
 * Animated text toolkit
 * ----------------------------------------------------------------------------
 * A small set of premium, GPU-friendly text reveals built on framer-motion.
 * Every component shares the same trigger model so they feel consistent:
 *
 *   trigger="load"  → plays once on mount (use for above-the-fold content)
 *   trigger="view"  → plays when the element scrolls into view
 *
 * They only animate transform / opacity / filter so they stay buttery on the
 * compositor. Reduced-motion users get the final state with no animation.
 * --------------------------------------------------------------------------*/

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

type Trigger = "load" | "view";

type CommonProps = {
  /** Plain text to animate. Use "\n" to force a line break. */
  text: string;
  as?: React.ElementType;
  className?: string;
  style?: React.CSSProperties;
  /** Seconds to wait before the first piece animates. */
  delay?: number;
  /** "load" plays on mount, "view" plays on scroll-in. */
  trigger?: Trigger;
  /** Replay every time it re-enters the viewport (view trigger only). */
  repeat?: boolean;
  /** rootMargin-style offset for the view trigger. */
  viewMargin?: string;
};

/** Resolve the activation props shared by every reveal. */
function useActivation(trigger: Trigger, repeat: boolean, viewMargin: string) {
  if (trigger === "load") {
    return { initial: "hidden" as const, animate: "visible" as const };
  }
  return {
    initial: "hidden" as const,
    whileInView: "visible" as const,
    viewport: { once: !repeat, margin: viewMargin },
  };
}

/** Split a string into lines (on "\n") then words, keeping render-friendly keys. */
function toLines(text: string) {
  return text.split("\n").map((line) => line.split(" "));
}

/* ============================================================================
 * 1. WordsPullUp — words slide up from behind a mask, one after another.
 *    Best for big display headlines (uppercase, no descenders to clip).
 * ==========================================================================*/
export function WordsPullUp({
  text,
  as = "div",
  className,
  style,
  delay = 0,
  trigger = "view",
  repeat = false,
  viewMargin = "-12%",
  stagger = 0.07,
  duration = 0.85,
}: CommonProps & { stagger?: number; duration?: number }) {
  const reduce = useReducedMotion();
  const lines = toLines(text);
  const MotionTag = motion[as as keyof typeof motion] as React.ElementType;
  const activation = useActivation(trigger, repeat, viewMargin);

  let idx = 0;

  const child: Variants = {
    hidden: { y: "115%" },
    visible: (i: number) => ({
      y: "0%",
      transition: { duration, ease: EASE_OUT, delay: delay + i * stagger },
    }),
  };

  if (reduce) {
    return (
      <MotionTag className={className} style={style}>
        {text.split("\n").map((line, i, arr) => (
          <React.Fragment key={i}>
            {line}
            {i < arr.length - 1 ? <br /> : null}
          </React.Fragment>
        ))}
      </MotionTag>
    );
  }

  return (
    <MotionTag className={className} style={style} {...activation}>
      {lines.map((words, li) => (
        <span key={li} style={{ display: "block", overflow: "hidden", paddingBottom: "0.08em" }}>
          {words.map((word, wi) => {
            const i = idx++;
            return (
              <span
                key={wi}
                style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top" }}
              >
                <motion.span
                  custom={i}
                  variants={child}
                  style={{ display: "inline-block", willChange: "transform" }}
                >
                  {word}
                </motion.span>
                {wi < words.length - 1 ? " " : null}
              </span>
            );
          })}
        </span>
      ))}
    </MotionTag>
  );
}

/* ============================================================================
 * 2. CharReveal — characters fade + rise + de-blur in sequence.
 *    Great for wordmarks and medium headlines; works with descenders.
 * ==========================================================================*/
export function CharReveal({
  text,
  as = "div",
  className,
  style,
  delay = 0,
  trigger = "view",
  repeat = false,
  viewMargin = "-12%",
  stagger = 0.035,
  duration = 0.6,
}: CommonProps & { stagger?: number; duration?: number }) {
  const reduce = useReducedMotion();
  const lines = toLines(text);
  const MotionTag = motion[as as keyof typeof motion] as React.ElementType;
  const activation = useActivation(trigger, repeat, viewMargin);

  let idx = 0;

  const child: Variants = {
    hidden: { y: "0.5em", opacity: 0, filter: "blur(8px)" },
    visible: (i: number) => ({
      y: "0em",
      opacity: 1,
      filter: "blur(0px)",
      transition: { duration, ease: EASE_OUT, delay: delay + i * stagger },
    }),
  };

  if (reduce) {
    return (
      <MotionTag className={className} style={style}>
        {text.split("\n").map((line, i, arr) => (
          <React.Fragment key={i}>
            {line}
            {i < arr.length - 1 ? <br /> : null}
          </React.Fragment>
        ))}
      </MotionTag>
    );
  }

  return (
    <MotionTag className={className} style={style} {...activation}>
      {lines.map((words, li) => (
        <span key={li} style={{ display: "block" }}>
          {words.map((word, wi) => (
            <span key={wi} style={{ display: "inline-block", whiteSpace: "nowrap" }}>
              {Array.from(word).map((ch, ci) => {
                const i = idx++;
                return (
                  <motion.span
                    key={ci}
                    custom={i}
                    variants={child}
                    style={{ display: "inline-block", willChange: "transform, opacity, filter" }}
                  >
                    {ch}
                  </motion.span>
                );
              })}
              {wi < words.length - 1 ? " " : null}
            </span>
          ))}
        </span>
      ))}
    </MotionTag>
  );
}

/* ============================================================================
 * 3. Reveal — block fade + slide + de-blur for paragraphs / rich children.
 *    Accepts arbitrary children (safe to wrap interactive elements).
 * ==========================================================================*/
export function Reveal({
  children,
  as = "div",
  className,
  style,
  delay = 0,
  trigger = "view",
  repeat = false,
  viewMargin = "-10%",
  y = 22,
  blur = 10,
  duration = 0.85,
}: {
  children: React.ReactNode;
  as?: React.ElementType;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  trigger?: Trigger;
  repeat?: boolean;
  viewMargin?: string;
  y?: number;
  blur?: number;
  duration?: number;
}) {
  const reduce = useReducedMotion();
  const MotionTag = motion[as as keyof typeof motion] as React.ElementType;
  const activation = useActivation(trigger, repeat, viewMargin);

  // When blur is 0 we omit the `filter` property entirely. A lingering
  // `filter: blur(0px)` still establishes a containing block + stacking
  // context, which can offset portaled / popper-positioned children
  // (e.g. hover-card previews). Dropping it keeps those layouts correct.
  const variants: Variants =
    blur > 0
      ? {
          hidden: { opacity: 0, y, filter: `blur(${blur}px)` },
          visible: {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            transition: { duration, ease: EASE_OUT, delay },
          },
        }
      : {
          hidden: { opacity: 0, y },
          visible: {
            opacity: 1,
            y: 0,
            transition: { duration, ease: EASE_OUT, delay },
          },
        };

  if (reduce) {
    return (
      <MotionTag className={className} style={style}>
        {children}
      </MotionTag>
    );
  }

  return (
    <MotionTag
      className={className}
      style={{ willChange: "transform, opacity, filter", ...style }}
      variants={variants}
      {...activation}
    >
      {children}
    </MotionTag>
  );
}

/* ============================================================================
 * 4. ShimmerText — a slow metallic sheen sweeps across the text forever.
 *    Best for small uppercase eyebrows / labels.
 * ==========================================================================*/
export function ShimmerText({
  text,
  as = "span",
  className,
  style,
  baseColor = "rgba(255,255,255,0.45)",
  shineColor = "#ffffff",
  duration = 3.2,
}: {
  text: string;
  as?: React.ElementType;
  className?: string;
  style?: React.CSSProperties;
  baseColor?: string;
  shineColor?: string;
  duration?: number;
}) {
  const reduce = useReducedMotion();
  const MotionTag = motion[as as keyof typeof motion] as React.ElementType;

  if (reduce) {
    return (
      <MotionTag className={className} style={{ color: baseColor, ...style }}>
        {text}
      </MotionTag>
    );
  }

  return (
    <MotionTag
      className={className}
      style={{
        display: "inline-block",
        backgroundImage: `linear-gradient(110deg, ${baseColor} 0%, ${baseColor} 35%, ${shineColor} 50%, ${baseColor} 65%, ${baseColor} 100%)`,
        backgroundSize: "220% 100%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        WebkitTextFillColor: "transparent",
        willChange: "background-position",
        ...style,
      }}
      animate={{ backgroundPositionX: ["120%", "-120%"] }}
      transition={{ duration, ease: "linear", repeat: Infinity }}
    >
      {text}
    </MotionTag>
  );
}

/* ============================================================================
 * 5. ScrambleText — letters decode from random glyphs into the final string.
 *    A tech/streetwear flourish; use sparingly (one or two spots).
 * ==========================================================================*/
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*0123456789";

export function ScrambleText({
  text,
  as = "span",
  className,
  style,
  trigger = "view",
  repeat = false,
  viewMargin = "-10%",
  delay = 0,
  speed = 28,
  revealEvery = 2.4,
}: CommonProps & { speed?: number; revealEvery?: number }) {
  const reduce = useReducedMotion();
  const MotionTag = (as as React.ElementType) ?? "span";
  const [display, setDisplay] = React.useState(reduce ? text : "");
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const started = React.useRef(false);

  const run = React.useCallback(() => {
    if (reduce) return;
    let frame = 0;
    const total = text.length;
    const tick = () => {
      const revealed = Math.floor(frame / revealEvery);
      const out = text
        .split("")
        .map((ch, i) => {
          if (ch === " ") return " ";
          if (i < revealed) return ch;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join("");
      setDisplay(out);
      frame++;
      if (revealed <= total) {
        timer = window.setTimeout(tick, 1000 / speed);
      } else {
        setDisplay(text);
      }
    };
    let timer = window.setTimeout(tick, delay * 1000);
    return () => window.clearTimeout(timer);
  }, [text, reduce, speed, revealEvery, delay]);

  React.useEffect(() => {
    if (reduce) {
      setDisplay(text);
      return;
    }
    if (trigger === "load") {
      const cleanup = run();
      return cleanup;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && (!started.current || repeat)) {
            started.current = true;
            run();
          }
        });
      },
      { rootMargin: viewMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [run, trigger, repeat, viewMargin, reduce, text]);

  return (
    <MotionTag ref={ref} className={className} style={style}>
      {display || " "}
    </MotionTag>
  );
}

/* ============================================================================
 * 6. StaggerGroup / StaggerItem — generic entrance for lists (nav links, etc.)
 * ==========================================================================*/
export function StaggerGroup({
  children,
  as = "div",
  className,
  style,
  delay = 0,
  stagger = 0.08,
  trigger = "load",
  repeat = false,
  viewMargin = "-10%",
}: {
  children: React.ReactNode;
  as?: React.ElementType;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  stagger?: number;
  trigger?: Trigger;
  repeat?: boolean;
  viewMargin?: string;
}) {
  const MotionTag = motion[as as keyof typeof motion] as React.ElementType;
  const activation = useActivation(trigger, repeat, viewMargin);

  const variants: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };

  return (
    <MotionTag className={className} style={style} variants={variants} {...activation}>
      {children}
    </MotionTag>
  );
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14, filter: "blur(6px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease: EASE_OUT } },
};

export function StaggerItem({
  children,
  as = "div",
  className,
  style,
}: {
  children: React.ReactNode;
  as?: React.ElementType;
  className?: string;
  style?: React.CSSProperties;
}) {
  const reduce = useReducedMotion();
  const MotionTag = motion[as as keyof typeof motion] as React.ElementType;
  return (
    <MotionTag
      className={className}
      style={{ willChange: "transform, opacity", ...style }}
      variants={reduce ? undefined : itemVariants}
    >
      {children}
    </MotionTag>
  );
}

export type { Trigger as AnimatedTextTrigger, Transition as AnimatedTextTransition };
