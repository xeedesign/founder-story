import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Icon } from "./Icons";
import { navLinks } from "../data";
import { EASE, Magnetic } from "./Motion";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Scroll progress */}
      <motion.div
        style={{ scaleX: progress }}
        className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-violet-500 via-fuchsia-500 to-orange-400"
      />

      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: EASE }}
        className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-500 ${
          scrolled
            ? "border-zinc-200/80 bg-white/80 shadow-lg shadow-zinc-900/5 backdrop-blur-2xl"
            : "border-transparent bg-transparent"
        }`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between px-6 transition-all duration-500 ${
            scrolled ? "h-16" : "h-20"
          }`}
        >
          <a href="#" className="group flex items-center gap-3">
            <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-orange-400 shadow-lg shadow-fuchsia-500/25 transition duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
              <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.5),transparent_50%)]" />
              <span className="relative font-display text-lg font-bold text-white">F</span>
            </span>
            <span className="font-display text-xl font-semibold tracking-wide text-zinc-900">
              Founder <span className="text-gradient">Story</span>
            </span>
          </a>

          <nav className="hidden items-center gap-1 lg:flex" onMouseLeave={() => setHovered(null)}>
            {navLinks.map((link) => (
              <a
                key={link}
                href="#"
                onMouseEnter={() => setHovered(link)}
                className="relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300"
              >
                <AnimatePresence>
                  {hovered === link && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-zinc-900/[0.05]"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </AnimatePresence>
                <span className={`relative ${hovered === link ? "text-zinc-900" : "text-zinc-500"}`}>
                  {link}
                </span>
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <motion.button
              type="button"
              aria-label="Search"
              whileHover={{ rotate: 12, scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              className="hidden h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-sm transition-colors hover:border-zinc-300 hover:text-zinc-900 sm:flex"
            >
              <Icon name="search" />
            </motion.button>

            <Magnetic className="hidden md:inline-block">
              <a
                href="#founder-videos"
                className="group relative inline-flex overflow-hidden rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-zinc-900/10 transition duration-300 hover:shadow-xl"
              >
                <span className="absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/20 transition-all duration-700 group-hover:left-[150%]" />
                <span className="relative">Founder Videos</span>
              </a>
            </Magnetic>

            <motion.button
              type="button"
              aria-label="Toggle menu"
              whileTap={{ scale: 0.92 }}
              onClick={() => setOpen((v) => !v)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 lg:hidden"
            >
              <Icon name={open ? "close" : "menu"} />
            </motion.button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="overflow-hidden border-t border-zinc-200 bg-white lg:hidden"
            >
              <div className="flex flex-col gap-5 px-6 py-6">
                {navLinks.map((link, i) => (
                  <motion.a
                    key={link}
                    href="#"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0, transition: { delay: 0.05 * i, duration: 0.5, ease: EASE } }}
                    className="text-base font-medium text-zinc-700"
                  >
                    {link}
                  </motion.a>
                ))}
                <a
                  href="#founder-videos"
                  onClick={() => setOpen(false)}
                  className="text-base font-medium text-zinc-700"
                >
                  Founder Videos
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}
