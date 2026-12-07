import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import heroOrb from "../assets/hero-orb.jpg";
import { Icon } from "./Icons";
import { heroStory } from "../data";
import { EASE, Magnetic, Reveal, Stagger, StaggerItem, Tilt } from "./Motion";

// Each inner array is one line of the headline.
const headline: string[][] = [["Stories", "behind"], ["the", "boldest"], ["startups."]];

const stats = [
  ["Daily", "Briefings"],
  ["Deep-dive", "Series"],
  ["Founder", "Interviews"],
];

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  const blobY1 = useTransform(scrollYProgress, [0, 1], [0, 220]);
  const blobY2 = useTransform(scrollYProgress, [0, 1], [0, -160]);
  const cardY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0.2]);

  return (
    <section ref={ref} className="relative overflow-hidden pb-28 pt-40">
      {/* Parallax pastel glows */}
      <div className="pointer-events-none absolute inset-0">
        <motion.div
          style={{ y: blobY1 }}
          className="absolute -left-40 top-10 h-[620px] w-[620px] rounded-full bg-fuchsia-200/60 blur-[150px]"
        />
        <motion.div
          style={{ y: blobY2 }}
          className="absolute right-[-120px] top-20 h-[520px] w-[520px] rounded-full bg-sky-200/60 blur-[140px]"
        />
        <div className="absolute bottom-0 left-1/2 h-px w-[80%] -translate-x-1/2 bg-gradient-to-r from-transparent via-zinc-300 to-transparent" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-12">
        {/* Copy */}
        <motion.div style={{ y: copyY, opacity: copyOpacity }} className="lg:col-span-7">
          <Reveal delay={0.1}>
            <span className="inline-flex items-center gap-2.5 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-zinc-600 shadow-sm transition hover:border-zinc-300 hover:shadow-md">
              <span className="h-2 w-2 animate-pulse-soft rounded-full bg-emerald-500" />
              Live stories from India's founders
            </span>
          </Reveal>

          <h1 className="mt-8 font-display text-5xl font-semibold leading-[1.02] tracking-tight text-zinc-900 sm:text-6xl lg:text-7xl">
            {headline.map((line, li) => (
              <span key={li} className="block">
                {line.map((word, wi) => (
                  <span
                    key={word}
                    className="mr-[0.25em] inline-block overflow-hidden pb-[0.1em] align-top"
                  >
                    <motion.span
                      className={`inline-block ${word === "boldest" ? "text-gradient" : ""}`}
                      initial={{ y: "110%" }}
                      animate={{ y: 0 }}
                      transition={{ duration: 1.1, ease: EASE, delay: 0.25 + li * 0.25 + wi * 0.1 }}
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <Reveal delay={0.7}>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-zinc-500">
              Long-form reporting, founder interviews and sharp analysis — curated
              for people building what comes next.
            </p>
          </Reveal>

          <Reveal delay={0.85}>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Magnetic>
                <a
                  href="#series"
                  className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 px-8 py-4 font-semibold text-white shadow-xl shadow-fuchsia-500/25 transition duration-300 hover:shadow-fuchsia-500/50"
                >
                  <span className="absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/25 transition-all duration-700 group-hover:left-[150%]" />
                  <span className="relative">Explore stories</span>
                  <span className="relative transition duration-300 group-hover:translate-x-1.5">
                    <Icon name="arrow" className="h-4 w-4" />
                  </span>
                </a>
              </Magnetic>
              <Magnetic>
                <a
                  href="#trending"
                  className="group inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-8 py-4 font-semibold text-zinc-800 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-lg"
                >
                  <Icon name="trend" className="h-4 w-4 text-sky-600 transition group-hover:scale-110" />
                  Trending now
                </a>
              </Magnetic>
            </div>
          </Reveal>

          <Stagger delay={1} gap={0.12} className="mt-16 grid max-w-xl grid-cols-3 gap-6 border-t border-zinc-200 pt-8">
            {stats.map(([a, b]) => (
              <StaggerItem key={a} className="group cursor-default">
                <p className="font-display text-xl font-semibold text-zinc-900 transition duration-300 group-hover:text-fuchsia-700">
                  {a}
                </p>
                <p className="text-sm text-zinc-500">{b}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </motion.div>

        {/* Featured card */}
        <div className="relative lg:col-span-5">
          <motion.div style={{ y: cardY }}>
            <Tilt max={7} className="relative">
              <div className="pointer-events-none absolute -inset-6 rounded-[3rem] bg-gradient-to-br from-fuchsia-200/70 via-transparent to-sky-200/70 blur-3xl" />

              <motion.article
                initial={{ opacity: 0, scale: 0.92, y: 60 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: EASE, delay: 0.4 }}
                className="group relative"
              >
                <motion.div
                  animate={{ y: [0, -12, 0] }}
                  transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                  className="relative overflow-hidden rounded-[2.25rem] border border-zinc-200 bg-white shadow-2xl shadow-zinc-900/10 transition-shadow duration-700 group-hover:shadow-fuchsia-500/20"
                >
                  <div className="relative h-72 overflow-hidden">
                    <img
                      src={heroOrb}
                      alt=""
                      className="h-full w-full object-cover transition duration-[1.4s] ease-out group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-white via-white/0 to-transparent" />
                    <div className="absolute left-6 top-6 flex items-center gap-2 rounded-full border border-white/60 bg-white/80 px-4 py-2 text-xs font-semibold text-zinc-800 shadow-sm backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-500" />
                      Featured
                    </div>
                    {/* Sheen sweep on hover */}
                    <div className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/50 to-transparent transition-all duration-1000 group-hover:left-[150%]" />
                  </div>

                  <div className="p-8 pt-2">
                    <span className="inline-block rounded-full border border-fuchsia-200 bg-fuchsia-50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-fuchsia-700">
                      {heroStory.category}
                    </span>
                    <h2 className="mt-5 font-display text-3xl font-semibold leading-tight text-zinc-900">
                      {heroStory.title}
                    </h2>
                    <p className="mt-4 text-sm leading-relaxed text-zinc-500">{heroStory.excerpt}</p>

                    <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-pink-500 font-display text-sm font-semibold text-white">
                          FS
                        </span>
                        <div>
                          <p className="text-sm font-medium text-zinc-900">{heroStory.author}</p>
                          <p className="flex items-center gap-1 text-xs text-zinc-500">
                            <Icon name="clock" className="h-3.5 w-3.5" />
                            {heroStory.readTime}
                          </p>
                        </div>
                      </div>
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-900 text-white transition duration-500 group-hover:-rotate-45 group-hover:scale-110">
                        <Icon name="arrow" className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </motion.div>
              </motion.article>
            </Tilt>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
