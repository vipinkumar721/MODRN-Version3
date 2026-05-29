"use client";

/**
 * CraftingCulture — scroll-driven, edge-to-edge conveyor gallery
 * ----------------------------------------------------------------------------
 * Matches the reference exactly: white canvas, oversized condensed black
 * headline top-left, copy beneath it, and a tightly-packed stair-step of
 * images anchored to the bottom — small on the left, growing to large on the
 * right, TOUCHING edge-to-edge with no gaps and no drop shadows.
 *
 * Scroll behaviour (unchanged — the part you approved):
 *   • Section PINS.  Images flow LEFT → RIGHT like a slider/conveyor as you
 *     scroll.  Each image grows as it travels right and takes over the slot of
 *     the next-bigger one.  New images enter small on the left, big ones exit
 *     (hard-clipped) on the right — exactly like the reference crop.
 *   • Seamless LOOP for `LOOPS` cycles across the pin, then the pin releases
 *     and the next component reveals.  Fully scrubbed + Lenis = buttery.
 *
 * The packing is computed per-frame: items are placed edge-to-edge and each
 * item's scale depends on its position across the screen, so the strip always
 * fills the width like the reference regardless of viewport size.
 *
 * Install:  npm i gsap lenis framer-motion
 * Fonts:    Anton (display) + Barlow Semi Condensed (copy) — Google Fonts
 * ----------------------------------------------------------------------------
 */

import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { WordsPullUp, Reveal } from "@/components/ui/animated-text";

type Shot = { src: string; alt?: string };

/**
 * Distinct images, ordered left → right (small → large) at rest.
 * Use as many as you like — the conveyor adapts to the count. ~5–6 reads best.
 */
const GALLERY: Shot[] = [
  {
    src: "https://modrn.in/cdn/shop/files/6_d3dfc0d1-d138-445a-a41c-267f5b409239.png?v=1777550332&width=360",
    alt: "MODRN tshirt design",
  },
  {
    src: "https://modrn.in/cdn/shop/files/1_b315a94e-b891-47a2-a686-e8ee44883317.png?v=1777466034&width=600",
    alt: "MODRN oversized tee",
  },
  {
    src: "https://modrn.in/cdn/shop/files/burn_fuel.png?v=1777025982&width=360",
    alt: "Burn Fuel graphic tee",
  },
  {
    src: "https://modrn.in/cdn/shop/files/LessWheels_1_blk.png?v=1777291909&width=360",
    alt: "Less Wheels tshirt",
  },
  {
    src: "https://modrn.in/cdn/shop/files/1_051c49be-0143-4b7b-9077-ada954ecb1af.png?v=1777550332&width=600",
    alt: "Streetwear fashion tee",
  },
  {
    src: "https://modrn.in/cdn/shop/files/WhoNeedRoads_1.png?v=1777282143&width=360",
    alt: "Who Need Roads graphic",
  },
  {
    src: "https://modrn.in/cdn/shop/files/back_again.png?v=1777025982&width=360",
    alt: "Back Again tshirt",
  },
];

/* ── Tunables ───────────────────────────────────────────────────────────── */
const LOOPS = 2;           // full left→right cycles across the pin
const PIN_LENGTH = "200%"; // scroll distance the pin lasts (≈ "a few seconds")
const SMIN = 0.34;         // smallest scale (far-left)
const SMAX = 1.0;          // largest scale (far-right)
const ASPECT = 0.8;        // image width / height (4:5 portrait)
const FILL = 1.28;         // how much the strip overflows the viewport width
const MAX_H = 0.94;        // tallest image as a fraction of stage height
const GAP = 0;             // px between images (0 = touching, like the ref)
/* ──────────────────────────────────────────────────────────────────────── */

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

export function CraftingCulture() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLElement | null)[]>([]);
  const baseW = useRef(0);
  const baseH = useRef(0);

  // ── Lenis smooth scroll (defers to a global instance if present) ──
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if ((window as any).__lenis) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
    });
    (window as any).__lenis = lenis;
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    lenis.on("scroll", ScrollTrigger.update);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      delete (window as any).__lenis;
    };
  }, []);

  // ── The edge-to-edge conveyor ──
  useLayoutEffect(() => {
    const stage = stageRef.current!;
    const N = GALLERY.length;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Size the boxes from the viewport so the strip fills the width like the
    // reference; cap height so the biggest image never overflows the stage.
    const layout = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const avg = (SMIN + SMAX) / 2;
      let bw = (W * FILL) / (N * avg);
      let bh = bw / ASPECT;
      const maxH = H * MAX_H;
      if (bh * SMAX > maxH) {
        bh = maxH / SMAX;
        bw = bh * ASPECT;
      }
      baseW.current = bw;
      baseH.current = bh;
      itemsRef.current.forEach((el) => {
        if (!el) return;
        el.style.width = `${bw}px`;
        el.style.height = `${bh}px`;
      });
    };

    // scale as a function of horizontal screen position (small left → big right)
    const scaleAt = (cx: number, W: number) => {
      const c = Math.min(1, Math.max(0, cx / W));
      return SMIN + (SMAX - SMIN) * c;
    };

    // Place every image for progress p (0→1 of the pinned scroll).
    const place = (p: number) => {
      const W = stage.clientWidth;
      const bw = baseW.current;
      const smallW = bw * SMIN;

      const head = p * LOOPS * N; // images advanced
      const hi = Math.floor(head);
      const hf = head - hi;

      // Build the N slot positions, packed edge-to-edge from a left anchor
      // that slides right as `hf` grows (new image enters from the left).
      const cx: number[] = new Array(N);
      const sc: number[] = new Array(N);
      let cursor = (hf - 1) * smallW; // left edge of slot 0
      for (let k = 0; k < N; k++) {
        // refine centre twice since width depends on the centre's position
        let w = bw * scaleAt(cursor + smallW / 2, W);
        let center = cursor + w / 2;
        w = bw * scaleAt(center, W);
        center = cursor + w / 2;
        cx[k] = center;
        sc[k] = scaleAt(center, W);
        cursor += w + GAP;
      }

      // Assign each image to its current slot. Mapping depends on (slot − hi)
      // so the loop is seamless: when hi ticks, every image shifts one slot
      // right and the image that left re-enters small on the left.
      for (let g = 0; g < N; g++) {
        const el = itemsRef.current[g];
        if (!el) continue;
        const k = ((g + hi) % N + N) % N;
        el.style.transform = `translate3d(${cx[k] - bw / 2}px,0,0) scale(${sc[k]})`;
      }
    };

    const ctx = gsap.context(() => {
      layout();
      if (reduced) {
        place(0);
        return;
      }
      const st = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: `+=${PIN_LENGTH}`,
        pin: stage,
        pinSpacing: true,
        scrub: 1.1,
        anticipatePin: 1,
        onUpdate: (self) => place(self.progress),
        onRefresh: () => {
          layout();
          place(0);
        },
      });
      place(0);
      return () => st.kill();
    }, sectionRef);

    const onResize = () => {
      layout();
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("load", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onResize);
      ctx.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} className="cc-section" aria-label="Crafting Culture">
      <div ref={stageRef} className="cc-stage">
        {/* Heading + copy (static, top-left) */}
        <div className="cc-head">
          <WordsPullUp
            as="h2"
            className="cc-title"
            text={"Define\nModern Style"}
            trigger="view"
            stagger={0.1}
            duration={0.95}
          />

          <Reveal className="cc-copy" trigger="view" delay={0.25}>
            <p className="cc-lede">
              MODRN is a contemporary fashion brand dedicated to creating
              timeless, sustainable pieces — minimalist aesthetics with superior
              craftsmanship for the modern individual.
            </p>
            <p className="cc-meta">Minimalist. Sustainable. Modern.</p>
          </Reveal>
        </div>

        {/* Conveyor band (bottom-anchored, edge-to-edge) */}
        <div className="cc-band">
          {GALLERY.map((shot, i) => (
            <figure
              key={shot.src + i}
              ref={(el) => (itemsRef.current[i] = el)}
              className="cc-item"
            >
              <img src={shot.src} alt={shot.alt ?? ""} draggable={false} />
            </figure>
          ))}
        </div>
      </div>

      <style>{`
        .cc-section { position: relative; width: 100%; background:#fff; color:#0a0a0a; }
        .cc-stage {
          position: relative; height: 100vh; width: 100%; overflow: hidden;
          display: flex; flex-direction: column;
        }
        .cc-head {
          padding: clamp(28px,6vh,72px) clamp(24px,5vw,90px) 0;
          position: relative; z-index: 2; pointer-events: none;
        }
        .cc-title {
          margin: 0; font-family: "Anton","Arial Narrow",system-ui,sans-serif;
          text-transform: uppercase; font-weight: 400; line-height: 0.95;
          letter-spacing: .01em; font-size: clamp(48px,9vw,132px); color:#060606;
        }
        .cc-copy {
          margin-top: clamp(18px,3vh,34px); max-width: 460px;
          font-family: "Barlow Semi Condensed","Arial Narrow",sans-serif; text-transform: uppercase;
        }
        .cc-lede { margin:0; font-weight:600; line-height:1.25; letter-spacing:.06em; font-size: clamp(13px,1.1vw,16px); color:#1a1a1a; }
        .cc-meta { margin:10px 0 0; font-weight:600; letter-spacing:.16em; font-size: clamp(11px,.9vw,13px); color:#6b6b6b; }

        /* Items are absolutely positioned, bottom-anchored, no shadow,
           clean edges — the reference look. They grow UPWARD when scaled. */
        .cc-band { position: absolute; inset: 0; z-index: 1; }
        .cc-item {
          position: absolute; left: 0; bottom: 0; margin: 0;
          transform-origin: bottom center; will-change: transform;
          overflow: hidden; backface-visibility: hidden;
        }
        .cc-item img { width:100%; height:100%; object-fit: cover; display:block; user-select:none; }
      `}</style>
    </section>
  );
}

/* ----------------------------------------------------------------------------
 * Root smooth-scroll provider (optional). Wrap {children} in app/layout.tsx
 * for site-wide buttery scroll; CraftingCulture will defer to it.
 * --------------------------------------------------------------------------*/
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
    });
    (window as any).__lenis = lenis;
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    lenis.on("scroll", ScrollTrigger.update);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      delete (window as any).__lenis;
    };
  }, []);
  return <>{children}</>;
}