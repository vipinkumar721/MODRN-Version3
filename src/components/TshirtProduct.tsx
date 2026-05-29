import { Suspense, useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  Center,
  ContactShadows,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";
import { Check, RotateCw } from "lucide-react";
import { WordsPullUp, Reveal, ShimmerText } from "@/components/ui/animated-text";

const MODEL_URL = "/Tshirt/tshirt_modrn.glb";
const INTER = "'Inter', sans-serif";

type Colour = { name: string; hex: string };

const COLOURS: Colour[] = [
  { name: "Coconut", hex: "#EFE9DD" },
  { name: "Jet Black", hex: "#1A1A1A" },
  { name: "Heather Grey", hex: "#9C9C9C" },
  { name: "Sage", hex: "#9CB29A" },
  { name: "Rust", hex: "#C2683B" },
  { name: "Cobalt", hex: "#2F4DA0" },
  { name: "Burgundy", hex: "#7A2233" },
  { name: "Maize", hex: "#E8C766" },
];

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
type Size = (typeof SIZES)[number];

const PRICE = 68;

/** The t-shirt mesh, recoloured by tinting its PBR material. */
function Shirt({ hex }: { hex: string }) {
  const { scene } = useGLTF(MODEL_URL);

  // Turn the imported metallic material into a matte fabric and drop the baked
  // diffuse texture so the chosen colour shows cleanly. Keep the normal/MRO
  // maps for woven surface detail. Runs once per loaded scene.
  useMemo(() => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mat = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
        mat.map = null;
        mat.metalness = 0.08;
        mat.roughness = 0.92;
        mat.needsUpdate = true;
        obj.castShadow = true;
      }
    });
  }, [scene]);

  // Re-tint whenever the selected colour changes.
  useEffect(() => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mat = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
        mat.color.set(hex);
      }
    });
  }, [scene, hex]);

  return (
    <Center>
      <primitive object={scene} />
    </Center>
  );
}

useGLTF.preload(MODEL_URL);

function Viewer({ hex }: { hex: string }) {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 0, 1.85], fov: 35 }}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      dpr={[1, 2]}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} castShadow />
      <directionalLight position={[-4, 2, -3]} intensity={0.5} />
      <directionalLight position={[0, 2, -5]} intensity={0.6} />

      <Suspense fallback={null}>
        <Shirt hex={hex} />
        <ContactShadows
          position={[0, -0.42, 0]}
          opacity={0.35}
          scale={3}
          blur={2.6}
          far={1.2}
          resolution={512}
          color="#000000"
        />
      </Suspense>

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        autoRotate
        autoRotateSpeed={1.1}
        minPolarAngle={Math.PI / 2.6}
        maxPolarAngle={Math.PI / 1.9}
      />
    </Canvas>
  );
}

export function TshirtProduct() {
  const [colour, setColour] = useState<Colour>(COLOURS[6]); // Burgundy
  const [size, setSize] = useState<Size>("XXL");
  const [added, setAdded] = useState<{ colour: string; size: Size } | null>(
    null,
  );

  return (
    <section
      className="relative w-full min-h-screen flex items-center"
      style={{
        backgroundColor: "#EDEBE3",
        fontFamily: INTER,
        color: "#2A2A28",
      }}
    >
      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-10 px-6 py-16 md:grid-cols-2 md:gap-12 md:px-10">
        {/* Left column — product info */}
        <div className="order-2 md:order-1">
          <WordsPullUp
            as="h1"
            text={"Premium\nFabric"}
            trigger="view"
            stagger={0.12}
            duration={0.9}
            className="mb-6 uppercase leading-[0.95] tracking-[0.01em]"
            style={{
              fontFamily: "'Anton', 'Arial Narrow', sans-serif",
              fontWeight: 400,
              fontSize: "clamp(48px, 9vw, 132px)",
            }}
          />

          <Reveal
            as="p"
            trigger="view"
            delay={0.2}
            className="mb-8 max-w-[440px] text-sm leading-relaxed sm:text-base"
            style={{ color: "#6B6B66" }}
          >
            Perfect fit, timeless design, luxury feel, and refined details. Cut
            from premium organic materials and built to transcend seasons. Spin
            it, pick your colour.
          </Reveal>

          {/* Colour picker */}
          <div className="mb-7">
            <div
              className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase"
              style={{ letterSpacing: "0.12em" }}
            >
              <ShimmerText text="Colour" baseColor="#9A9A93" shineColor="#2A2A28" />
              <span style={{ color: "#9A9A93" }}>—</span>
              <span style={{ color: "#2A2A28" }}>{colour.name}</span>
            </div>
            <div className="flex flex-wrap gap-3">
              {COLOURS.map((c) => {
                const selected = c.name === colour.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    aria-label={c.name}
                    aria-pressed={selected}
                    onClick={() => setColour(c)}
                    className="h-9 w-9 rounded-full transition-transform duration-150 hover:scale-110"
                    style={{
                      backgroundColor: c.hex,
                      boxShadow: selected
                        ? "0 0 0 2px #EDEBE3, 0 0 0 4px #2A2A28"
                        : "inset 0 0 0 1px rgba(0,0,0,0.12)",
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column — 3D viewer card */}
        <div className="order-1 md:order-2">
          <div
            className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl"
            style={{
              background:
                "linear-gradient(160deg, #E7E3D8 0%, #D8D3C6 60%, #CFC9BA 100%)",
              boxShadow: "0 30px 60px -30px rgba(0,0,0,0.25)",
            }}
          >
            <Viewer hex={colour.hex} />

            {/* Drag-to-rotate pill */}
            <div
              className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2 text-xs font-medium"
              style={{
                backgroundColor: "rgba(255,255,255,0.7)",
                color: "#4A4A45",
                backdropFilter: "blur(6px)",
              }}
            >
              <RotateCw size={14} strokeWidth={2.25} />
              Drag to rotate
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
