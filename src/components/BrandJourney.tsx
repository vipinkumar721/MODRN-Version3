import RadialOrbitalTimeline from "./ui/radial-orbital-timeline";
import { CharReveal, Reveal, ShimmerText } from "@/components/ui/animated-text";

export function BrandJourney() {
  return (
    <section
      className="relative w-full overflow-hidden"
      style={{
        background:
          "radial-gradient(120% 90% at 20% 0%, #15375a 0%, #091e32 45%, #040d17 100%)",
        color: "#eaf2f9",
        fontFamily: "'Barlow Semi Condensed', 'Arial Narrow', sans-serif",
      }}
    >
      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-8 px-6 py-20 md:grid-cols-2 md:px-10">
        {/* Left — text */}
        <div className="md:pr-8">
          <ShimmerText
            text="Made Responsibly"
            baseColor="#ff7a2f"
            shineColor="#ffe7d4"
            className="text-xs font-bold uppercase tracking-[0.32em]"
          />
          <CharReveal
            as="h2"
            text={"Fashion for\nTomorrow"}
            trigger="view"
            stagger={0.03}
            duration={0.6}
            className="mt-5 uppercase leading-[0.95] tracking-[0.01em] drop-shadow-[0_6px_40px_rgba(0,0,0,.55)]"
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
            className="mt-7 max-w-[420px] text-sm uppercase leading-relaxed tracking-[0.06em] text-white/65 sm:text-base"
          >
            We're committed to eco-friendly practices, from sourcing organic
            materials to responsible manufacturing. Modern fashion with a
            conscience — tap a node to trace the journey.
          </Reveal>
        </div>

        {/* Right — orbital timeline */}
        <div className="relative w-full">
          <RadialOrbitalTimeline />
        </div>
      </div>
    </section>
  );
}
