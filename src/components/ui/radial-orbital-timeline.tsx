import { useState, useEffect, useRef } from "react";
import type { MouseEvent } from "react";
import type { LucideIcon } from "lucide-react";
import { Shirt, Ruler, Sparkles, Heart, Gem } from "lucide-react";

type TimelineItem = {
  id: number;
  title: string;
  tagline: string;
  icon: LucideIcon;
  gif: string;
  energy: number;
};

// ── Data: 5 product features, each with its matching GIF ──────────────
const timelineData: TimelineItem[] = [
  {
    id: 1,
    title: "PREMIUM FABRIC",
    tagline: "Hand-picked, breathable, built to last.",
    icon: Shirt,
    gif: "https://res.cloudinary.com/dwngo5vya/image/upload/v1779447541/Fabric_fpnvds.gif",
    energy: 100,
  },
  {
    id: 2,
    title: "PERFECT FIT",
    tagline: "Tailored proportions for every body.",
    icon: Ruler,
    gif: "https://res.cloudinary.com/dwngo5vya/image/upload/v1779447542/fit_o1sysh.gif",
    energy: 95,
  },
  {
    id: 3,
    title: "TIMELESS DESIGN",
    tagline: "Silhouettes that never go out of style.",
    icon: Sparkles,
    gif: "https://res.cloudinary.com/dwngo5vya/image/upload/v1779447713/design_i0jkzk.gif",
    energy: 90,
  },
  {
    id: 4,
    title: "LUXURY FEEL",
    tagline: "Softness you notice the second you touch it.",
    icon: Heart,
    gif: "https://res.cloudinary.com/dwngo5vya/image/upload/v1779447540/feel_ojn5dn.gif",
    energy: 88,
  },
  {
    id: 5,
    title: "REFINED DETAILS",
    tagline: "Every stitch, seam and finish considered.",
    icon: Gem,
    gif: "https://res.cloudinary.com/dwngo5vya/image/upload/v1779447543/detail_lvhosa.gif",
    energy: 85,
  },
];

export default function RadialOrbitalTimeline() {
  const [expandedItems, setExpandedItems] = useState<Record<number, boolean>>({});
  const [rotationAngle, setRotationAngle] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [pulseEffect, setPulseEffect] = useState<Record<number, boolean>>({});
  const [, setActiveNodeId] = useState<number | null>(null);
  const centerOffset = { x: 0, y: 0 };

  const containerRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const handleContainerClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === containerRef.current || e.target === orbitRef.current) {
      setExpandedItems({});
      setActiveNodeId(null);
      setPulseEffect({});
      setAutoRotate(true);
    }
  };

  const toggleItem = (id: number) => {
    setExpandedItems((prev) => {
      const newState: Record<number, boolean> = {};
      const willExpand = !prev[id];
      newState[id] = willExpand;

      if (willExpand) {
        setActiveNodeId(id);
        setAutoRotate(false);
        setPulseEffect({ [id]: true });
        centerViewOnNode(id);
      } else {
        setActiveNodeId(null);
        setAutoRotate(true);
        setPulseEffect({});
      }
      return newState;
    });
  };

  useEffect(() => {
    let rotationTimer: ReturnType<typeof setInterval> | undefined;
    if (autoRotate) {
      rotationTimer = setInterval(() => {
        setRotationAngle((prev) => Number(((prev + 0.3) % 360).toFixed(3)));
      }, 50);
    }
    return () => {
      if (rotationTimer) clearInterval(rotationTimer);
    };
  }, [autoRotate]);

  const centerViewOnNode = (nodeId: number) => {
    const nodeIndex = timelineData.findIndex((item) => item.id === nodeId);
    const targetAngle = (nodeIndex / timelineData.length) * 360;
    setRotationAngle(270 - targetAngle);
  };

  const calculateNodePosition = (index: number, total: number) => {
    const angle = ((index / total) * 360 + rotationAngle) % 360;
    const radius = 200;
    const radian = (angle * Math.PI) / 180;

    const x = radius * Math.cos(radian) + centerOffset.x;
    const y = radius * Math.sin(radian) + centerOffset.y;

    const zIndex = Math.round(100 + 50 * Math.cos(radian));
    const opacity = Math.max(
      0.4,
      Math.min(1, 0.4 + 0.6 * ((1 + Math.sin(radian)) / 2))
    );

    return { x, y, angle, zIndex, opacity };
  };

  return (
    <div
      className="w-full h-full min-h-[680px] flex flex-col items-center justify-center bg-transparent overflow-hidden"
      ref={containerRef}
      onClick={handleContainerClick}
    >
      <div className="relative w-full max-w-4xl h-full flex items-center justify-center">
        <div
          className="absolute w-full h-full flex items-center justify-center"
          ref={orbitRef}
          style={{
            perspective: "1000px",
            transform: `translate(${centerOffset.x}px, ${centerOffset.y}px)`,
          }}
        >
          {/* Center pulse */}
          <div className="absolute w-16 h-16 rounded-full bg-gradient-to-br from-[#ff7a2f] via-[#ff5c8a] to-[#5cc8ff] animate-pulse flex items-center justify-center z-10">
            <div className="absolute w-20 h-20 rounded-full border border-white/20 animate-ping opacity-70"></div>
            <div
              className="absolute w-24 h-24 rounded-full border border-white/10 animate-ping opacity-50"
              style={{ animationDelay: "0.5s" }}
            ></div>
            <div className="w-8 h-8 rounded-full bg-white/80 backdrop-blur-md"></div>
          </div>

          {/* Orbit ring */}
          <div className="absolute w-96 h-96 rounded-full border border-white/10"></div>

          {timelineData.map((item, index) => {
            const position = calculateNodePosition(index, timelineData.length);
            const isExpanded = expandedItems[item.id];
            const isPulsing = pulseEffect[item.id];
            const Icon = item.icon;

            const nodeStyle = {
              transform: `translate(${position.x}px, ${position.y}px)`,
              zIndex: isExpanded ? 200 : position.zIndex,
              opacity: isExpanded ? 1 : position.opacity,
            };

            return (
              <div
                key={item.id}
                ref={(el) => {
                  nodeRefs.current[item.id] = el;
                }}
                className="absolute transition-all duration-700 cursor-pointer"
                style={nodeStyle}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleItem(item.id);
                }}
              >
                {/* Glow */}
                <div
                  className={`absolute rounded-full -inset-1 ${
                    isPulsing ? "animate-pulse duration-1000" : ""
                  }`}
                  style={{
                    background:
                      "radial-gradient(circle, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 70%)",
                    width: `${item.energy * 0.5 + 40}px`,
                    height: `${item.energy * 0.5 + 40}px`,
                    left: `-${(item.energy * 0.5 + 40 - 40) / 2}px`,
                    top: `-${(item.energy * 0.5 + 40 - 40) / 2}px`,
                  }}
                ></div>

                {/* Node */}
                <div
                  className={`
                  w-10 h-10 rounded-full flex items-center justify-center
                  ${isExpanded ? "bg-white text-black" : "bg-black text-white"}
                  border-2
                  ${
                    isExpanded
                      ? "border-white shadow-lg shadow-white/30"
                      : "border-white/40"
                  }
                  transition-all duration-300 transform
                  ${isExpanded ? "scale-150" : ""}
                `}
                >
                  <Icon size={16} />
                </div>

                {/* Label */}
                <div
                  className={`
                  absolute top-12 whitespace-nowrap left-1/2 -translate-x-1/2
                  text-xs font-semibold tracking-wider text-center
                  transition-all duration-300
                  ${isExpanded ? "text-white scale-110" : "text-white/70"}
                `}
                >
                  {item.title}
                </div>

                {/* Expanded card → shows the GIF instead of text */}
                {isExpanded && (
                  <div className="absolute top-20 left-1/2 -translate-x-1/2 w-64 rounded-xl bg-black/90 backdrop-blur-lg border border-white/30 shadow-xl shadow-white/10 overflow-hidden">
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-px h-3 bg-white/50"></div>

                    <div className="px-4 pt-4 pb-2">
                      <h3 className="text-sm font-bold tracking-widest text-white">
                        {item.title}
                      </h3>
                    </div>

                    {/* The GIF */}
                    <div className="px-4">
                      <img
                        src={item.gif}
                        alt={item.title}
                        className="w-full h-40 object-cover rounded-lg border border-white/10"
                      />
                    </div>

                    <div className="px-4 py-3">
                      <p className="text-xs text-white/70 leading-relaxed">
                        {item.tagline}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}