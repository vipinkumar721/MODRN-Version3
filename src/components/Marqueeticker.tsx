import { useRef, useCallback } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";

// ── App Icon ──────────────────────────────────────────────────────────────────
const AppIcon = ({ bg, emoji }: { bg: string; emoji: string }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      width: 48,
      height: 48,
      borderRadius: 12,
      background: bg,
      overflow: "hidden",
      flexShrink: 0,
      boxShadow: "0 2px 8px rgba(0,0,0,0.28)",
      margin: "0 6px",
    }}
  >
    <span style={{ fontSize: 24 }}>{emoji}</span>
  </span>
);

// ── Flip Label ────────────────────────────────────────────────────────────────
// const HOVER_COLOR = "#1565ff";
// const BASE_COLOR  = "#0a0a0a";

const CHAR_FONT: React.CSSProperties = {
  fontFamily: "'Arial Black', 'Helvetica Neue', sans-serif",
  fontSize: "clamp(24px, 3.5vw, 44px)",
  fontWeight: 900,
  letterSpacing: "0.02em",
  textTransform: "uppercase",
  lineHeight: 1.1,
  display: "inline-block",
  whiteSpace: "pre",
};

const HOVER_STROKE = "#ff3b00";
const BASE_COLOR   = "#0a0a0a";

function FlipLabel({ text }: { text: string }) {
  const frontRef = useRef<HTMLSpanElement | null>(null);
  const backRef  = useRef<HTMLSpanElement | null>(null);

  const handleMouseEnter = useCallback(() => {
    const front = frontRef.current;
    const back  = backRef.current;
    if (!front || !back) return;
    gsap.killTweensOf([front, back]);

    gsap.to(front, {
      rotateX: 90, opacity: 0,
      duration: 0.25, ease: "power2.in",
      transformOrigin: "center top",
    });
    gsap.fromTo(back,
      { rotateX: -90, opacity: 0 },
      {
        rotateX: 0, opacity: 1,
        duration: 0.28, ease: "power2.out",
        delay: 0.18, transformOrigin: "center bottom",
      }
    );
  }, []);

  const handleMouseLeave = useCallback(() => {
    const front = frontRef.current;
    const back  = backRef.current;
    if (!front || !back) return;
    gsap.killTweensOf([front, back]);

    gsap.to(back, {
      rotateX: -90, opacity: 0,
      duration: 0.22, ease: "power2.in",
      transformOrigin: "center bottom",
    });
    gsap.fromTo(front,
      { rotateX: 90, opacity: 0 },
      {
        rotateX: 0, opacity: 1,
        duration: 0.25, ease: "power2.out",
        delay: 0.15, transformOrigin: "center top",
      }
    );
  }, []);

  return (
    <span
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        padding: "0 16px", flexShrink: 0,
        userSelect: "none", cursor: "default",
        display: "inline-flex", alignItems: "center",
        perspective: "800px", position: "relative",
      }}
    >
      {/* FRONT — solid black */}
      <span
        ref={frontRef}
        style={{ ...CHAR_FONT, color: "#0a0a0a", display: "block", whiteSpace: "nowrap" }}
      >
        {text}
      </span>

      {/* BACK — same text, outlined */}
      <span
        ref={backRef}
        style={{
          ...CHAR_FONT,
          color: "transparent",
          WebkitTextStroke: "2px #ff3b00",
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%, -50%) rotateX(-90deg)",
          opacity: 0, whiteSpace: "nowrap",
        }}
      >
        {text}
      </span>
    </span>
  );
}

// ── Data ──────────────────────────────────────────────────────────────────────
type Item =
  | { type: "label"; text: string }
  | { type: "icon";  bg: string; emoji: string };

const row1Items: Item[] = [
  { type: "label", text: "PREMIUM FABRIC" },
  { type: "icon",  bg: "#111111", emoji: "👕" },
  { type: "label", text: "PERFECT FIT" },
  { type: "icon",  bg: "#1a4d2a", emoji: "📐" },
  { type: "label", text: "TIMELESS DESIGN" },
  { type: "icon",  bg: "#0a5c8a", emoji: "✨" },
  { type: "label", text: "LUXURY FEEL" },
  { type: "icon",  bg: "#8a1a1a", emoji: "💎" },
  { type: "label", text: "REFINED DETAILS" },
  { type: "icon",  bg: "#6a1a6c", emoji: "🪡" },
  { type: "label", text: "MODERN ESSENTIALS" },
  { type: "icon",  bg: "#2a2a2a", emoji: "🧵" },
];

const row2Items: Item[] = [
  { type: "label", text: "SUSTAINABLE" },
  { type: "icon",  bg: "#1a4d2a", emoji: "🌿" },
  { type: "label", text: "ETHICALLY MADE" },
  { type: "icon",  bg: "#0a1a3a", emoji: "🤝" },
  { type: "label", text: "ORGANIC MATERIALS" },
  { type: "icon",  bg: "#1a5c1a", emoji: "🍃" },
  { type: "label", text: "WORLDWIDE SHIPPING" },
  { type: "icon",  bg: "#0a3a4a", emoji: "🌍" },
  { type: "label", text: "CRAFTED TO LAST" },
  { type: "icon",  bg: "#3a4a0a", emoji: "🧶" },
  { type: "label", text: "CONTEMPORARY STYLE" },
  { type: "icon",  bg: "#4a2a0a", emoji: "🖤" },
];

// ── Infinite Marquee Row ──────────────────────────────────────────────────────
function MarqueeRow({
  items,
  duration = 30,
  reverse = false,
}: {
  items: Item[];
  duration?: number;
  reverse?: boolean;
}) {
  const repeated = [...items, ...items, ...items];

  return (
    <div style={{ padding:"10px", margin:"10px 0px", overflow: "hidden", display: "flex", alignItems: "center", width: "100%" }}>
      <motion.div
        style={{ display: "inline-flex", alignItems: "center" }}
        animate={{ x: reverse ? ["0%", "33.333%"] : ["0%", "-33.333%"] }}
        transition={{ duration, ease: "linear", repeat: Infinity }}
      >
        {repeated.map((item, i) =>
          item.type === "label" ? (
            <FlipLabel key={i} text={item.text} />
          ) : (
            <AppIcon key={i} bg={item.bg} emoji={item.emoji} />
          )
        )}
      </motion.div>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function MarqueeTicker() {
  return (
    <div
      style={{
        background: "#edebe3",
        padding: "30px 0",
        display: "flex",
        flexDirection: "column",
        gap: 8,
        overflow: "hidden",
        width: "100%",
      }}
    >
      <MarqueeRow items={row1Items} duration={35} />
      <MarqueeRow items={row2Items} duration={28} />
    </div>
  );
}