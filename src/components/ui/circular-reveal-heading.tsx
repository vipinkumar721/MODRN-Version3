import React, { useState, useEffect } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTime,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { cn } from "@/lib/utils";

interface TextItem {
  text: string;
  image: string;
}

interface CircularRevealHeadingProps {
  items: TextItem[];
  centerText: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg";
  /** Extra rotation (degrees) added on top of the idle auto-spin — e.g. page
   *  scroll progress. The ring always rotates slowly on its own regardless. */
  rotation?: MotionValue<number>;
}

// Light neumorphism — reads clearly against the dark project background.
const SURFACE = "#e9e9e9";
const SHADE_DARK = "#bebebe";
const SHADE_LIGHT = "#ffffff";

// Idle auto-rotation speed for the text ring (one full turn per N seconds).
const AUTO_ROTATE_SECONDS = 45;

const sizeConfig = {
  sm: {
    container: "h-[300px] w-[300px]",
    fontSize: "text-xs",
    tracking: "tracking-[0.25em]",
    radius: 160,
    gap: 40,
    imageSize: "w-[75%] h-[75%]",
    textStyle: "font-medium",
  },
  md: {
    container: "h-[400px] w-[400px]",
    fontSize: "text-sm",
    tracking: "tracking-[0.3em]",
    radius: 160,
    gap: 30,
    imageSize: "w-[75%] h-[75%]",
    textStyle: "font-medium",
  },
  lg: {
    container: "h-[500px] w-[500px]",
    fontSize: "text-base",
    tracking: "tracking-[0.35em]",
    radius: 160,
    gap: 20,
    imageSize: "w-[75%] h-[75%]",
    textStyle: "font-medium",
  },
};

const usePreloadImages = (images: string[]) => {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadImage = (url: string): Promise<void> =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.src = url;
        img.onload = () => resolve();
        img.onerror = reject;
      });

    Promise.all(images.map(loadImage))
      .then(() => setLoaded(true))
      .catch((err) => console.error("Error preloading images:", err));
  }, [images]);

  return loaded;
};

const ImagePreloader = ({ images }: { images: string[] }) => (
  <div className="hidden" aria-hidden="true">
    {images.map((src, index) => (
      <img key={index} src={src} alt="" />
    ))}
  </div>
);

const ImageOverlay = ({
  image,
  size = "md",
}: {
  image: string;
  size?: "sm" | "md" | "lg";
}) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.3 }}
    className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
  >
    <motion.img
      src={image}
      alt=""
      className={cn(sizeConfig[size].imageSize, "object-cover rounded-full")}
      style={{ filter: "brightness(0.9)" }}
    />
  </motion.div>
);

export const CircularRevealHeading = ({
  items,
  centerText,
  className,
  size = "md",
  rotation,
}: CircularRevealHeadingProps) => {
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const config = sizeConfig[size];
  const imagesLoaded = usePreloadImages(items.map((item) => item.image));

  // The ring always spins slowly on its own; when a `rotation` value is
  // supplied (page scroll), it's added on top so scrolling speeds the spin.
  const time = useTime();
  const autoRotation = useTransform(
    time,
    (t) => (t / 1000) * (360 / AUTO_ROTATE_SECONDS),
  );
  const zero = useMotionValue(0);
  const scrollRotation = rotation ?? zero;
  const ringRotation = useTransform(
    [autoRotation, scrollRotation],
    ([auto, scroll]: number[]) => auto + scroll,
  );

  const createTextSegments = () => {
    const totalItems = items.length;
    const totalGapDegrees = config.gap * totalItems;
    const availableDegrees = 360 - totalGapDegrees;
    const segmentDegrees = availableDegrees / totalItems;
    return items.map((item, index) => {
      const startPosition = index * (segmentDegrees + config.gap);
      const startOffset = `${(startPosition / 360) * 100}%`;
      return (
        <g key={index}>
          <text
            className={cn(
              config.fontSize,
              config.tracking,
              config.textStyle,
              "uppercase cursor-pointer transition-all duration-300",
            )}
            onMouseEnter={() => imagesLoaded && setActiveImage(item.image)}
            onMouseLeave={() => setActiveImage(null)}
            style={{ transition: "all 0.3s ease" }}
          >
            <textPath
              href="#curve"
              className="fill-[url(#textGradient)] hover:fill-[#ff7a2f]"
              startOffset={startOffset}
              textLength={`${segmentDegrees * 1.8}`}
              lengthAdjust="spacingAndGlyphs"
            >
              {item.text}
            </textPath>
          </text>
        </g>
      );
    });
  };

  return (
    <>
      <ImagePreloader images={items.map((item) => item.image)} />
      <motion.div
        whileHover={{
          boxShadow: `20px 20px 40px ${SHADE_DARK}, -20px -20px 40px ${SHADE_LIGHT}`,
        }}
        whileTap={{ scale: 0.98 }}
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className={cn(
          "relative overflow-hidden rounded-full transition-all duration-500 ease-out",
          config.container,
          className,
        )}
        style={{
          background: SURFACE,
          boxShadow: `16px 16px 32px ${SHADE_DARK}, -16px -16px 32px ${SHADE_LIGHT}`,
        }}
      >
        <AnimatePresence>
          {activeImage && imagesLoaded && (
            <ImageOverlay image={activeImage} size={size} />
          )}
        </AnimatePresence>

        <motion.div
          className="absolute inset-[2px] rounded-full"
          style={{
            background: SURFACE,
            boxShadow: `inset 6px 6px 12px ${SHADE_DARK}, inset -6px -6px 12px ${SHADE_LIGHT}`,
          }}
        />

        <motion.div
          className="absolute inset-[12px] rounded-full"
          style={{
            background: SURFACE,
            boxShadow: `inset 4px 4px 8px ${SHADE_DARK}, inset -4px -4px 8px ${SHADE_LIGHT}`,
          }}
        />

        <motion.div className="absolute inset-0 flex items-center justify-center">
          <AnimatePresence>
            {!activeImage && (
              <motion.div
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="relative z-10 p-6 rounded-3xl"
                style={{ background: SURFACE }}
                whileHover={{
                  boxShadow: `inset 3px 3px 6px ${SHADE_DARK}, inset -3px -3px 6px ${SHADE_LIGHT}`,
                }}
              >
                {centerText}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div
          className="absolute inset-0"
          style={{ rotate: ringRotation }}
        >
          <svg viewBox="0 0 400 400" className="w-full h-full">
            <defs>
              <linearGradient
                id="textGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#3a3a3a" />
                <stop offset="100%" stopColor="#5a5a5a" />
              </linearGradient>
            </defs>
            <path
              id="curve"
              fill="none"
              d={`M 200,200 m -${config.radius},0 a ${config.radius},${config.radius} 0 1,1 ${config.radius * 2},0 a ${config.radius},${config.radius} 0 1,1 -${config.radius * 2},0`}
            />
            {createTextSegments()}
          </svg>
        </motion.div>
      </motion.div>
    </>
  );
};
