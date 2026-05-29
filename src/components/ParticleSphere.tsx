import { useRef, useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import * as THREE from "three";
import {
  CharReveal,
  Reveal,
  ScrambleText,
  ShimmerText,
} from "@/components/ui/animated-text";

const APPS = [
  {
    name: "MODRN FASHION",
    tags: "CONTEMPORARY STYLE",
    desc: "Contemporary style, crafted for the modern era. Premium essentials and signature materials this season.",
    img: "/Banner_Images/image1.png",
    accent: "#3aa0ff",
  },
  {
    name: "MODERN STYLE",
    tags: "TIMELESS, CRAFTED",
    desc: "Timeless, sustainable pieces — minimalist aesthetics meet superior craftsmanship for the modern individual.",
    img: "/Banner_Images/image2.png",
    accent: "#ff79c6",
  },
  {
    name: "REDEFINED",
    tags: "EVERY COLLECTION",
    desc: "From premium essentials to signature statement pieces, every collection embodies quality, style, and sustainability.",
    img: "/Banner_Images/image3.png",
    accent: "#8f5cff",
  },
  {
    name: "QUALITY",
    tags: "PREMIUM, ETHICAL",
    desc: "Premium materials, ethical production, and designs that transcend seasons. Fashion that matters. Clothes that last.",
    img: "/Banner_Images/image1.png",
    accent: "#37e0c6",
  },
  {
    name: "TOMORROW",
    tags: "SUSTAINABLE",
    desc: "Eco-friendly from organic sourcing to responsible manufacturing. Modern fashion with a conscience.",
    img: "/Banner_Images/image2.png",
    accent: "#ff8a3d",
  },
  {
    name: "BE MODRN",
    tags: "JOIN US",
    desc: "Discover curated collections that celebrate individuality. Express your unique modern style today.",
    img: "/Banner_Images/image3.png",
    accent: "#5cc8ff",
  },
];

const N = APPS.length;
const STEP = (Math.PI * 2) / N;
const RADIUS = 13.0;
const AUTO_ROTATE_INTERVAL = 3000;

type Plane = { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial };

function makeCurvedGeometry(width: number, height: number, radius: number) {
  const geo = new THREE.PlaneGeometry(width, height, 40, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    pos.setZ(i, Math.sqrt(Math.max(radius * radius - x * x, 0)) - radius);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export default function AppShowcase() {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<{
    count: number;
    current: number;
    target: number;
    planes: Plane[];
  }>({ count: 0, current: 0, target: 0, planes: [] });
  const [index, setIndex] = useState(0);

  const step = useCallback((dir: number) => {
    const s = stateRef.current;
    s.count += dir;
    setIndex(((s.count % N) + N) % N);
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 300);
    camera.position.set(0, 1.2, 20);
    camera.lookAt(0, 0, 0);
    camera.rotation.order = "ZYX";
    camera.rotation.z = -0.08;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    const loader = new THREE.TextureLoader();
    loader.crossOrigin = "anonymous";

    const planes: Plane[] = [];

    APPS.forEach((app, i) => {
      const a = i * STEP;
      const geo = makeCurvedGeometry(11.5, 7.5, RADIUS);
      const mat = new THREE.MeshBasicMaterial({
        color: 0x223344,
        transparent: true,
        opacity: 0,
        side: THREE.FrontSide,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(Math.sin(a) * RADIUS, 0, Math.cos(a) * RADIUS);
      mesh.rotation.y = a;
      group.add(mesh);
      planes.push({ mesh, mat });

      loader.load(
        app.img,
        (tex) => {
          tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
          mat.map = tex;
          mat.color.set(0xffffff);
          mat.needsUpdate = true;
        },
        undefined,
        () => {
          const cv = document.createElement("canvas");
          cv.width = 1380;
          cv.height = 900;
          const ctx = cv.getContext("2d");
          if (!ctx) return;
          const g = ctx.createLinearGradient(0, 0, 1380, 900);
          g.addColorStop(0, app.accent + "cc");
          g.addColorStop(1, "#0a1a2e");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, 1380, 900);
          ctx.fillStyle = "#fff";
          ctx.font = "bold 110px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(app.name, 690, 450);
          const fallback = new THREE.CanvasTexture(cv);
          mat.map = fallback;
          mat.color.set(0xffffff);
          mat.needsUpdate = true;
        }
      );
    });

    stateRef.current.planes = planes;

    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    let raf = 0;
    const camDir = new THREE.Vector3();
    const normal = new THREE.Vector3();
    let lastAutoTick = performance.now();

    const animate = () => {
      const now = performance.now();

      // Always auto-advance in an infinite loop
      if (now - lastAutoTick >= AUTO_ROTATE_INTERVAL) {
        stateRef.current.count += 1;
        setIndex(((stateRef.current.count % N) + N) % N);
        lastAutoTick = now;
      }

      const s = stateRef.current;
      s.target = -s.count * STEP;
      s.current += (s.target - s.current) * 0.09;
      group.rotation.y = s.current;

      camera.getWorldDirection(camDir);
      planes.forEach((p) => {
        normal
          .set(0, 0, 1)
          .applyQuaternion(p.mesh.getWorldQuaternion(new THREE.Quaternion()));
        const facing = -normal.dot(camDir);
        p.mat.opacity = THREE.MathUtils.clamp(0.15 + facing * 1.05, 0, 1);
      });

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      planes.forEach((p) => {
        p.mesh.geometry.dispose();
        if (p.mat.map) p.mat.map.dispose();
        p.mat.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode) mount.removeChild(renderer.domElement);
    };
  }, []);

  const app = APPS[index];

  return (
    <div
      className="relative w-full h-full min-h-[700px] overflow-hidden text-white"
      style={{
        background:
          "radial-gradient(130% 90% at 50% -5%, #1a4060 0%, #091e32 50%, #040d17 100%)",
        fontFamily: "'Barlow Semi Condensed', 'Arial Narrow', sans-serif",
      }}

    >
      {/* Edge + vignette overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            "linear-gradient(to right, rgba(4,13,23,.80) 0%, rgba(4,13,23,0) 22%, rgba(4,13,23,0) 78%, rgba(4,13,23,.80) 100%), radial-gradient(ellipse 70% 80% at 50% 50%, transparent 40%, rgba(0,0,0,.60) 100%)",
        }}
      />

      {/* Horizontal scan-line grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-10"
        style={{
          background:
            "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,.4) 3px, rgba(255,255,255,.4) 4px)",
          maskImage: "linear-gradient(to bottom, #000 0 25%, transparent 65%)",
        }}
      />

      {/* Three.js canvas mount */}
      <div
        ref={mountRef}
        className="absolute inset-0 [&>canvas]:block [&>canvas]:w-full [&>canvas]:h-full"
      />

      {/* UI layer */}
      <div className="absolute inset-0 z-20 pointer-events-none">

        {/* Bottom-left info panel */}
        <div className="absolute left-[clamp(28px,5vw,90px)] bottom-[clamp(28px,6vh,72px)] max-w-[640px] pointer-events-auto">

          {/* Badge row */}
          <div className="flex items-center gap-4 mb-5">
            <span className="inline-flex items-center gap-1.5 font-bold text-sm tracking-[.14em] text-[#ff7a2f]">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path d="M13 2c.5 4-2 5-2 8a3 3 0 1 0 6 0c0-1-.5-2-1-3 2 1 4 3.5 4 7a7 7 0 1 1-14 0c0-4 4-6 4-9 0-1-.3-2 3-3z" />
              </svg>
              <ShimmerText text="NEW" baseColor="#ff7a2f" shineColor="#ffe7d4" />
            </span>
            <span className="text-[13px] tracking-[.34em] text-white/60 border border-white/20 px-4 py-1.5 rounded-[3px]">
              <ScrambleText key={index} text={app.tags} trigger="load" speed={32} />
            </span>
          </div>

          {/* Title */}
          <CharReveal
            as="h1"
            key={`title-${index}`}
            text={app.name}
            trigger="load"
            stagger={0.045}
            duration={0.62}
            className="m-0 mb-4 leading-[0.95] tracking-[.01em] drop-shadow-[0_6px_40px_rgba(0,0,0,.6)]"
            style={{
              fontFamily: "'Anton', 'Arial Narrow', sans-serif",
              fontWeight: 400,
              fontSize: "clamp(72px, 13vw, 160px)",
            }}
          />

          {/* Description */}
          <Reveal
            as="p"
            key={`desc-${index}`}
            trigger="load"
            delay={0.15}
            className="hidden sm:block text-base leading-relaxed tracking-[.06em] text-white/80 uppercase max-w-[520px] mb-7"
          >
            {app.desc}
          </Reveal>

          {/* CTA button */}
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.45 }}
            className="inline-flex items-center justify-center min-w-[240px] px-10 py-4 rounded-[2px] bg-transparent border border-white/50 text-white font-bold text-sm tracking-[.32em] cursor-pointer transition-all duration-200 hover:bg-white hover:text-[#091e32] hover:border-white hover:shadow-[0_0_40px_rgba(92,200,255,.55)]"
            style={{
              clipPath: "polygon(10px 0%, 100% 0%, calc(100% - 10px) 100%, 0% 100%)",
              fontFamily: "inherit",
            }}
          >
            SHOP COLLECTION
          </motion.button>
        </div>

        {/* Bottom-center nav — circular buttons */}
        <div className="absolute right-12 bottom-[clamp(28px,6vh,72px)] flex items-center gap-5 pointer-events-auto">
          {[
            { dir: -1, label: "Previous", d: "M15 18l-6-6 6-6" },
            { dir: 1,  label: "Next",     d: "M9 18l6-6-6-6"   },
          ].map(({ dir, label, d }) => (
            <button
              key={label}
              onClick={() => step(dir)}
              aria-label={label}
              className="w-[52px] h-[52px] flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110 active:scale-95"
              style={{
                borderRadius: "50%",
                background: "rgba(255,255,255,0.07)",
                border: "1.5px solid rgba(255,255,255,0.30)",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
                boxShadow: "0 0 0 0 transparent",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = "rgba(255,255,255,0.18)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.70)";
                e.currentTarget.style.boxShadow = "0 0 20px rgba(92,200,255,0.35)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = "rgba(255,255,255,0.07)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.30)";
                e.currentTarget.style.boxShadow = "0 0 0 0 transparent";
              }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                width="20"
                height="20"
              >
                <path d={d} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ))}
        </div>

      </div>
    </div>
  );
}