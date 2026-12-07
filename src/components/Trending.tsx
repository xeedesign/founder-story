import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { trending } from "../data";
import { EASE, Reveal } from "./Motion";

const filters = ["All", "Startups", "Funding", "Tech"];

export default function Trending() {
  const [active, setActive] = useState("All");
  const items = trending.filter((item) => active === "All" || item.cat === active);

  return (
    <section id="trending" className="relative overflow-hidden py-32">
      {/* Teal glow band */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-200/40 blur-[150px]" />

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="mb-14 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-teal-600">
              Trending now
            </p>
            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl">
              Most read this week
            </h2>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="flex flex-wrap gap-1 rounded-full border border-zinc-200 bg-white p-1.5 shadow-sm">
              {filters.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setActive(f)}
                  className="relative rounded-full px-5 py-2 text-sm font-medium"
                >
                  {active === f && (
                    <motion.span
                      layoutId="filter-pill"
                      className="absolute inset-0 rounded-full bg-zinc-900 shadow-md"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span
                    className={`relative transition-colors duration-300 ${
                      active === f ? "text-white" : "text-zinc-500 hover:text-zinc-900"
                    }`}
                  >
                    {f}
                  </span>
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        <motion.div layout className="grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {items.map((item) => {
              const i = trending.indexOf(item);
              return (
                <motion.article
                  key={item.title}
                  layout
                  initial={{ opacity: 0, y: 40, scale: 0.96 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: { duration: 0.7, ease: EASE, delay: i * 0.08 },
                  }}
                  exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.3 } }}
                  className="group relative cursor-pointer"
                  onClick={() => { if (item.href) window.location.hash = item.href; }}
                  role={item.href ? "link" : undefined}
                  tabIndex={item.href ? 0 : undefined}
                  onKeyDown={(e) => { if (item.href && e.key === "Enter") window.location.hash = item.href; }}
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-fuchsia-700 via-fuchsia-600 to-fuchsia-500 shadow-sm transition-shadow duration-500 group-hover:shadow-2xl group-hover:shadow-zinc-900/15">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      onError={(e) => { e.currentTarget.style.display = "none"; }}
                      className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-fuchsia-600 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white shadow-md">
                      {item.cat}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-xl font-semibold leading-snug text-zinc-900 transition-colors duration-300 group-hover:text-fuchsia-700">
                    {item.href ? <a href={item.href}>{item.title}</a> : item.title}
                  </h3>
                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-zinc-500">{item.desc}</p>
                  <p className="mt-3 text-xs font-medium uppercase tracking-widest text-zinc-400">by {item.author}</p>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
