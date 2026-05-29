import { useScroll, useSpring, useTransform } from "framer-motion";
import { Navbar } from "./components/Navbar";
import ParticleSphere from "./components/ParticleSphere";
import { TshirtProduct } from "./components/TshirtProduct";
import MarqueeTicker from "./components/Marqueeticker";
import { LinkPreviewShowcase } from "./components/Linkpreviewshowcase";
import { CraftingCulture } from "./components/CraftingCulture";
import { BrandJourney } from "./components/BrandJourney";
// import { CircularRevealHeading } from "./components/ui/circular-reveal-heading";
import { CinematicFooter } from "./components/ui/motion-footer";

const REVEAL_ITEMS = [
  { text: "STREETWEAR", image: "/Banner_Images/image1.png" },
  { text: "OVERSIZED", image: "/Banner_Images/image2.png" },
  { text: "PREMIUM", image: "/Banner_Images/image3.png" },
  { text: "LIMITED DROP", image: "/Banner_Images/image1.png" },
];

const App = () => {
  // Drive the badge's text ring from page scroll, smoothed with a spring.
  const { scrollY } = useScroll();
  const scrollRotation = useTransform(scrollY, (v) => v * 0.3);
  const rotation = useSpring(scrollRotation, {
    stiffness: 90,
    damping: 22,
    mass: 0.4,
  });

  return (
    <div>
      <Navbar />

      {/* Persistent scroll-rotating brand badge — peeks ~1/3 from the top-left */}
      {/* <div className="pointer-events-none fixed left-0 top-0 z-50 -translate-x-[55%] -translate-y-[55%]">
        <div className="pointer-events-auto">
          <CircularRevealHeading
            items={REVEAL_ITEMS}
            size="lg"
            rotation={rotation}
            centerText={
              <div
                className="text-3xl tracking-[0.15em] text-[#2a2a28]"
                style={{ fontFamily: "'Anton', 'Arial Narrow', sans-serif" }}
              >
                MODRN
              </div>
            }
          />
        </div>
      </div> */}

      <div className="relative w-full h-screen">
        <ParticleSphere />
      </div>
      <MarqueeTicker />
      <TshirtProduct />
      <LinkPreviewShowcase />
      <CraftingCulture />
      <BrandJourney />
      <div className="dark">
        <CinematicFooter />
      </div>
    </div>
  );
};

export default App;
