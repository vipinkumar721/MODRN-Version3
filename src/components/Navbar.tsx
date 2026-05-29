import { useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";
import { ShoppingBag, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { StaggerGroup, StaggerItem } from "@/components/ui/animated-text";

const ANTON = "'Anton', 'Arial Narrow', sans-serif";
const BARLOW = "'Barlow Semi Condensed', 'Arial Narrow', sans-serif";

const LINKS = [
  { label: "HOME", href: "#" },
  { label: "Collections", href: "#" },
  { label: "About", href: "#" },
];

export function Navbar() {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollY } = useScroll();

  // Auto-hide on scroll down, reveal on scroll up. Solidify past a threshold.
  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 24);
    if (menuOpen) {
      setHidden(false);
      return;
    }
    setHidden(latest > previous && latest > 140);
  });

  return (
    <motion.header
      variants={{ visible: { y: 0 }, hidden: { y: "-110%" } }}
      animate={hidden ? "hidden" : "visible"}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-[60]"
    >
      <nav
        className={cn(
          "flex items-center justify-between gap-6 px-6 transition-all duration-500 md:px-10",
          scrolled
            ? "border-b border-white/[0.08] bg-gradient-to-b from-[#040d17]/60 to-[#040d17]/40 py-3 shadow-[0_8px_32px_-12px_rgba(0,0,0,0.7),inset_0_1px_0_0_rgba(255,255,255,0.06)] backdrop-blur-2xl backdrop-saturate-150"
            : "border-b border-transparent bg-transparent py-5",
        )}
      >
        {/* Wordmark */}
        <a
          href="#"
          className="select-none text-2xl uppercase leading-none tracking-[0.08em] text-white transition-opacity hover:opacity-80"
          style={{ fontFamily: ANTON }}
        >
          <img src="https://modrn-web-page-5udb.vercel.app/logo.png" alt="MODRN" className="w-16" />
        </a>

        {/* Desktop links */}
        <StaggerGroup
          as="ul"
          trigger="load"
          delay={0.25}
          stagger={0.09}
          className="hidden items-center gap-9 lg:flex"
        >
          {LINKS.map((link) => (
            <StaggerItem as="li" key={link.label}>
              <a
                href={link.href}
                className="group relative text-sm font-semibold uppercase tracking-[0.18em] text-white/70 transition-colors duration-300 hover:text-white"
                style={{ fontFamily: BARLOW }}
              >
                {link.label}
                <span className="absolute -bottom-1.5 left-0 h-[2px] w-0 bg-[#ff7a2f] transition-all duration-300 ease-out group-hover:w-full" />
              </a>
            </StaggerItem>
          ))}
        </StaggerGroup>

        {/* Right actions */}
        <div className="flex items-center gap-3 sm:gap-4">

          <button
            type="button"
            aria-label="Cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-white/80 transition-colors duration-300 hover:bg-white/10 hover:text-white"
          >
            <ShoppingBag size={20} strokeWidth={1.75} />
            <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#ff7a2f]" />
          </button>

          {/* Mobile toggle */}
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors duration-300 hover:bg-white/10 lg:hidden"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-b border-white/[0.08] bg-[#040d17]/70 backdrop-blur-2xl backdrop-saturate-150 lg:hidden"
          >
            <ul className="flex flex-col px-6 py-4">
              {LINKS.map((link) => (
                <li key={link.label} className="border-b border-white/5 last:border-0">
                  <a
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="block py-4 text-base font-semibold uppercase tracking-[0.18em] text-white/80 transition-colors hover:text-[#ff7a2f]"
                    style={{ fontFamily: BARLOW }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li className="pt-4">
                <a
                  href="#"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex w-full items-center justify-center rounded-full bg-[#ff7a2f] px-6 py-3 text-sm font-bold uppercase tracking-[0.22em] text-[#040d17] transition-colors hover:bg-white"
                  style={{ fontFamily: BARLOW }}
                >
                  Shop Collection
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}