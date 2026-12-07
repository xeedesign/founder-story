import { motion } from "framer-motion";
import { EASE, Reveal, Stagger, StaggerItem } from "./Motion";

const columns = [
  { title: "Sections", links: ["Startups", "Funding", "Leadership", "AI"] },
  { title: "Company", links: ["About", "Careers", "Contact"] },
  { title: "Follow", links: ["X / Twitter", "LinkedIn", "Instagram"] },
];

const wordmark = "FounderStory".split("");
const STORY_START = 7; // letters from index 7 onward belong to "Story"

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-zinc-200 bg-white">
      <div className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[70%] -translate-x-1/2 rounded-full bg-gradient-to-r from-violet-200/60 via-fuchsia-200/60 to-sky-200/60 blur-[120px]" />

      <div className="relative mx-auto flex max-w-7xl flex-col gap-12 px-6 pt-16 md:flex-row md:items-start md:justify-between">
        <Reveal className="max-w-sm">
          <div className="group flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-orange-400 font-display text-lg font-bold text-white shadow-lg shadow-fuchsia-500/20 transition duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
              F
            </span>
            <span className="font-display text-xl font-semibold tracking-wide text-zinc-900">
              Founder <span className="text-gradient">Story</span>
            </span>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-zinc-500">
            Premium stories for the people building India's next generation of companies.
          </p>
        </Reveal>

        <Stagger className="grid grid-cols-2 gap-12 sm:grid-cols-3" gap={0.12}>
          {columns.map((col) => (
            <StaggerItem key={col.title}>
              <p className="font-display text-sm font-semibold uppercase tracking-widest text-zinc-900">
                {col.title}
              </p>
              <ul className="mt-5 space-y-3">
                {col.links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="inline-block text-sm text-zinc-500 transition duration-300 hover:translate-x-1 hover:text-zinc-900"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </StaggerItem>
          ))}
        </Stagger>
      </div>

      {/* Giant animated wordmark */}
      <div className="relative mt-16 overflow-hidden px-6">
        <div className="mx-auto flex max-w-7xl select-none justify-center pb-6 font-display text-[clamp(2.5rem,10.5vw,10rem)] font-bold leading-none tracking-tighter">
          {wordmark.map((letter, i) => (
            <motion.span
              key={i}
              initial={{ y: "60%", opacity: 0 }}
              whileInView={{ y: "0%", opacity: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 1.1, ease: EASE, delay: i * 0.06 }}
              className={`inline-block cursor-default transition-colors duration-500 hover:text-fuchsia-500 ${
                i < STORY_START ? "text-zinc-900" : "text-fuchsia-500/90"
              }`}
            >
              {letter}
            </motion.span>
          ))}
        </div>
      </div>

      <div className="relative border-t border-zinc-100">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 text-xs text-zinc-400 sm:flex-row">
          <p>© 2026 Founder Story. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="transition hover:text-zinc-700">Privacy</a>
            <a href="#" className="transition hover:text-zinc-700">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
