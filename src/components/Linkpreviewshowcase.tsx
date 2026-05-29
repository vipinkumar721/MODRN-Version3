"use client";

import * as HoverCardPrimitive from "@radix-ui/react-hover-card";
import { encode } from "qss";
import React from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";
import { Reveal, ShimmerText } from "@/components/ui/animated-text";

// ─── Types ───────────────────────────────────────────────────────────────────

type LinkPreviewProps = {
  children: React.ReactNode;
  url: string;
  /** Small label shown beneath the preview image inside the card */
  caption?: string;
  className?: string;
  width?: number;
  height?: number;
  quality?: number;
  layout?: string;
} & (
  | { isStatic: true; imageSrc: string }
  | { isStatic?: false; imageSrc?: never }
);

// ─── LinkPreview (internal) ───────────────────────────────────────────────────

const LinkPreview = ({
  children,
  url,
  caption,
  className,
  width = 220,
  height = 140,
  quality = 50,
  isStatic = false,
  imageSrc = "",
}: LinkPreviewProps) => {
  let src: string;

  if (!isStatic) {
    const params = encode({
      url,
      screenshot: true,
      meta: false,
      embed: "screenshot.url",
      colorScheme: "light", // light scheme to match the bright theme
      "viewport.isMobile": true,
      "viewport.deviceScaleFactor": 1,
      "viewport.width": width * 3,
      "viewport.height": height * 3,
    });
    src = `https://api.microlink.io/?${params}`;
  } else {
    src = imageSrc;
  }

  const [isOpen, setOpen] = React.useState(false);
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  // Card follows the cursor horizontally and tilts ever so slightly — feels alive.
  const springConfig = { stiffness: 120, damping: 18 };
  const x = useMotionValue(0);
  const translateX = useSpring(x, springConfig);
  const rotate = useTransform(translateX, [-90, 90], [-7, 7]);

  const handleMouseMove = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const targetRect = event.currentTarget.getBoundingClientRect();
    const eventOffsetX = event.clientX - targetRect.left;
    const offsetFromCenter = (eventOffsetX - targetRect.width / 2) / 2;
    x.set(offsetFromCenter);
  };

  return (
    <>
      {isMounted ? (
        <div className="hidden">
          <img src={src} width={width} height={height} alt="hidden image" />
        </div>
      ) : null}

      <HoverCardPrimitive.Root
        openDelay={50}
        closeDelay={100}
        onOpenChange={(open) => setOpen(open)}
      >
        <HoverCardPrimitive.Trigger
          onMouseMove={handleMouseMove}
          href={url}
          className={cn(
            // inline-block keeps the trigger box a single tidy rectangle so Radix
            // can center the card cleanly even when text wraps near it.
            "relative inline-block cursor-pointer font-semibold text-neutral-900",
            "underline decoration-2 underline-offset-[0.18em] [text-decoration-color:transparent]",
            "transition-[text-decoration-color] duration-300 ease-out",
            "hover:[text-decoration-color:currentColor] focus-visible:[text-decoration-color:currentColor] focus:outline-none",
            className
          )}
        >
          {children}
        </HoverCardPrimitive.Trigger>

        {/* Portal renders Content at the document body, escaping any transformed
            ancestor (e.g. the animating <Reveal> wrapper). Without this, Radix's
            viewport-based positioning resolves against the transformed parent and
            the card is offset up/to-the-side. */}
        <HoverCardPrimitive.Portal>
          <HoverCardPrimitive.Content
            className="z-50 [transform-origin:var(--radix-hover-card-content-transform-origin)]"
            side="top"
            align="center"
            sideOffset={12}
          >
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 24, scale: 0.85 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: { type: "spring", stiffness: 280, damping: 22 },
                  }}
                  exit={{ opacity: 0, y: 14, scale: 0.9, transition: { duration: 0.15 } }}
                  style={{ x: translateX, rotate }}
                >
                  <a
                    href={url}
                    className={cn(
                      "group block overflow-hidden rounded-[20px] bg-white p-2",
                      "ring-1 ring-black/[0.06]",
                      // soft, layered, premium shadow
                      "shadow-[0_2px_8px_-2px_rgba(17,17,17,0.08),0_18px_50px_-12px_rgba(17,17,17,0.28)]"
                    )}
                    style={{ fontSize: 0 }}
                  >
                    <div className="overflow-hidden rounded-[13px]">
                      <img
                        src={isStatic ? imageSrc : src}
                        width={width}
                        height={height}
                        className="block rounded-[13px] transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                        alt="preview image"
                      />
                    </div>

                    {caption ? (
                      <div className="flex items-center justify-between px-2 pb-1 pt-2.5">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
                          {caption}
                        </span>
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          className="text-neutral-400 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-neutral-900"
                        >
                          <path
                            d="M7 17L17 7M17 7H8M17 7V16"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    ) : null}
                  </a>
                </motion.div>
              )}
            </AnimatePresence>
          </HoverCardPrimitive.Content>
        </HoverCardPrimitive.Portal>
      </HoverCardPrimitive.Root>
    </>
  );
};

// ─── LinkPreviewShowcase (exported) ──────────────────────────────────────────

export function LinkPreviewShowcase() {
  return (
    <section
      className="relative flex min-h-[40rem] w-full items-center justify-center overflow-hidden px-6 py-24"
      style={{
        // warm, layered light background
        backgroundColor: "#f6f4ef",
        backgroundImage:
          "radial-gradient(120% 120% at 0% 0%, #fdfbf7 0%, rgba(253,251,247,0) 45%), radial-gradient(120% 120% at 100% 100%, #efe9df 0%, rgba(239,233,223,0) 50%)",
      }}
    >
      {/* subtle grain overlay for texture/depth */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.5] mix-blend-multiply"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E\")",
        }}
      />
      {/* faint glow accent */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-1/4 h-80 w-80 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(255,122,47,0.12), transparent 70%)" }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-start">
        {/* eyebrow */}
        <Reveal as="div" trigger="view" blur={0} className="mb-10 flex items-center gap-3">
          <span className="h-px w-10 bg-neutral-900/40" />
          <ShimmerText
            text="Quality Meets Style"
            baseColor="rgba(115,115,115,0.85)"
            shineColor="#171717"
            className="text-xs font-semibold uppercase tracking-[0.34em]"
          />
        </Reveal>

        <Reveal
          as="h2"
          trigger="view"
          blur={0}
          delay={0.1}
          className="mb-9 text-balance uppercase leading-[1.05] tracking-[0.01em] text-neutral-900"
          style={{
            fontFamily: "'Anton', 'Arial Narrow', sans-serif",
            fontWeight: 400,
            fontSize: "clamp(40px, 6vw, 88px)",
          }}
        >
          Discover the{" "}
          <LinkPreview
            url="#"
            imageSrc="/Banner_Images/image1.png"
            caption="240gsm · Organic cotton"
            isStatic
            className="text-[#ff5a1f]"
          >
            MODRN Oversized Tee
          </LinkPreview>{" "}
          — premium materials, ethical production, designs that transcend seasons.
        </Reveal>

        <Reveal
          as="p"
          trigger="view"
          blur={0}
          delay={0.18}
          className="max-w-3xl text-balance text-2xl leading-[1.55] text-neutral-600 md:text-[2rem] md:leading-[1.5]"
        >
          Explore{" "}
          <LinkPreview
            url="#"
            imageSrc="/Banner_Images/image2.png"
            caption="The drop · Lookbook"
            isStatic
          >
            this drop
          </LinkPreview>{" "}
          and{" "}
          <LinkPreview
            url="#"
            imageSrc="/Banner_Images/image3.png"
            caption="Editorial · SS26"
            isStatic
          >
            this lookbook
          </LinkPreview>{" "}
          — fashion that matters, clothes that last.
        </Reveal>
      </div>
    </section>
  );
}