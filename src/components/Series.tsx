import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { EASE } from "./Motion";
import { series } from "../data";
import { Icon } from "./Icons";
import { Reveal, Stagger, StaggerItem } from "./Motion";

export default function Series() {
  return (
    <section id="series" className="relative mx-auto max-w-7xl px-6 py-24">
      <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-fuchsia-600">
            Featured series
          </p>
          <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl">
            Stories worth a <span className="text-fuchsia-600">slow read</span>
          </h2>
        </Reveal>
        <Reveal delay={0.2}>
          <a
            href="#"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-zinc-700 transition hover:text-zinc-900"
          >
            All series
            <span className="transition duration-300 group-hover:translate-x-1.5">
              <Icon name="arrow" className="h-4 w-4" />
            </span>
          </a>
        </Reveal>
      </div>

      <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" gap={0.1}>
        {series.map((item, i) => (
          <StaggerItem key={item.title} className="h-full">
            <a
              href="#"
              className="group relative flex h-full min-h-[170px] flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-sm transition duration-500 hover:-translate-y-1 hover:border-fuchsia-200 hover:shadow-xl hover:shadow-fuchsia-900/5"
            >
              {/* Soft brand-colour glow in one corner */}
              <div
                className={`pointer-events-none absolute h-40 w-40 rounded-full bg-fuchsia-200/45 blur-3xl transition duration-700 group-hover:scale-125 group-hover:bg-fuchsia-200/70 ${
                  i % 2 === 0 ? "-right-12 -top-16" : "-left-12 -top-16"
                }`}
              />

              <span
                className="relative font-display text-4xl font-bold leading-none text-transparent transition duration-500 group-hover:-translate-y-0.5"
                style={{ WebkitTextStroke: "1.2px #d4d4d8" }}
              >
                {item.no}
              </span>

              <div className="relative mt-8">
                <h3 className="font-display text-base font-bold uppercase tracking-[0.08em] text-zinc-900 transition-colors duration-300 group-hover:text-fuchsia-700">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm leading-snug text-zinc-500">{item.desc}</p>
              </div>
            </a>
          </StaggerItem>
        ))}
      </Stagger>

      <IndustryBanner />
    </section>
  );
}

const INDUSTRY_IMAGE =
  "https://images.unsplash.com/photo-1647427060118-4911c9821b82?auto=format&fit=crop&w=2400&q=80";

/* Full-width industry banner. On entering the viewport the photo opens like a
   curtain from the centre while settling from a zoom; the copy then rises in,
   and the photo keeps a very slow Ken Burns drift. */
function IndustryBanner() {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });

  return (
    <div ref={ref} className="relative mt-20 w-screen" style={{ marginLeft: "calc(50% - 50vw)" }}>
      <motion.div
        initial={{ clipPath: "inset(50% 0% 50% 0%)" }}
        animate={inView ? { clipPath: "inset(0% 0% 0% 0%)" } : undefined}
        transition={{ duration: 1.4, ease: EASE }}
        className="relative h-[clamp(420px,78vh,820px)] overflow-hidden bg-zinc-900"
      >
        <motion.img
          src={INDUSTRY_IMAGE}
          alt="Rows of automated robotic arms on a modern factory assembly line"
          loading="lazy"
          initial={{ scale: 1.35 }}
          animate={inView ? { scale: [1.35, 1.05, 1.12] } : undefined}
          transition={{ duration: 18, times: [0, 0.1, 1], ease: ["easeOut", "linear"] }}
          onError={(e) => { e.currentTarget.style.display = "none"; }}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Readability gradient */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/85 via-zinc-950/45 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-zinc-950/50 to-transparent" />

        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-6">
          <motion.div
            initial="hidden"
            animate={inView ? "show" : "hidden"}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.14, delayChildren: 0.9 } } }}
            className="max-w-xl"
          >
            <motion.p
              variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } } }}
              className="text-xs font-semibold uppercase tracking-[0.3em] text-fuchsia-300"
            >
              Industry &amp; innovation
            </motion.p>
            <motion.h3
              variants={{ hidden: { opacity: 0, y: 32 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } } }}
              className="mt-5 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl"
            >
              Where India&rsquo;s next big companies are being built.
            </motion.h3>
            <motion.p
              variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } } }}
              className="mt-6 max-w-md text-base leading-relaxed text-zinc-300 sm:text-lg"
            >
              Stories from the factory floors, labs and founders shaping how India makes things.
            </motion.p>
            <motion.div
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } } }}
              className="mt-9"
            >
              <a
                href="#trending"
                className="group inline-flex items-center gap-3 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-zinc-900 shadow-xl transition duration-300 hover:bg-fuchsia-600 hover:text-white"
              >
                Explore stories
                <span className="transition duration-300 group-hover:translate-x-1">
                  <Icon name="arrow" className="h-4 w-4" />
                </span>
              </a>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
