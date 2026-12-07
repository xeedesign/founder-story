import { useState } from "react";
import { justIn, themes } from "../data";
import { Icon } from "./Icons";
import { motion } from "framer-motion";
import { EASE, Magnetic, Reveal } from "./Motion";
import { cmsApi } from "../api/cms";

export default function JustIn() {
  const [email, setEmail] = useState("");
  const [subStatus, setSubStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [subMessage, setSubMessage] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubStatus("sending");
    try {
      const res = await cmsApi.subscribeNewsletter(email.trim());
      setSubStatus("ok");
      setSubMessage(res.alreadySubscribed ? "You're already subscribed!" : "Subscribed! Welcome to the morning brief.");
      setEmail("");
    } catch (err) {
      setSubStatus("err");
      setSubMessage(err instanceof Error ? err.message : "Could not subscribe.");
    }
  };
  return (
    <section className="relative mx-auto max-w-7xl px-6 pb-32">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Just in list — sky theme */}
        <div className="lg:col-span-7">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-sky-600">
              Just in
            </p>
            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl">
              Fresh from the newsroom
            </h2>
          </Reveal>

          <div className="mt-12 divide-y divide-zinc-200 border-y border-zinc-200">
            {justIn.map((item, i) => {
              const t = themes[item.theme];
              return (
                <motion.a
                  key={item.title}
                  href="#"
                  initial={{ opacity: 0, x: -50 }}
                  whileInView={{
                    opacity: 1,
                    x: 0,
                    transition: { duration: 0.9, ease: EASE, delay: i * 0.15 },
                  }}
                  viewport={{ once: true, margin: "-60px" }}
                  className="group flex items-center gap-6 py-7"
                >
                  <span
                    className={`relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl ${t.grad} shadow-lg transition duration-500 group-hover:-rotate-3 group-hover:scale-105`}
                  >
                    <span className="absolute inset-0 card-sheen" />
                    <span className="relative font-display text-3xl font-bold text-white/90">
                      0{i + 1}
                    </span>
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest">
                      <span className={t.text}>{item.category}</span>
                      <span className="text-zinc-300">•</span>
                      <span className="flex items-center gap-1 text-zinc-400">
                        <Icon name="clock" className="h-3.5 w-3.5" />
                        {item.time}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-zinc-900 transition-colors duration-500 group-hover:text-fuchsia-700 sm:text-2xl">
                      <span className="relative inline">
                        {item.title}
                        <span className="absolute -bottom-1 left-0 h-[2px] w-0 bg-gradient-to-r from-fuchsia-500 to-rose-400 transition-all duration-700 ease-out group-hover:w-full" />
                      </span>
                    </h3>
                  </div>

                  <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-500 transition duration-500 group-hover:translate-x-1 group-hover:border-zinc-900 group-hover:bg-zinc-900 group-hover:text-white sm:flex">
                    <Icon name="arrow" className="h-4 w-4" />
                  </span>
                </motion.a>
              );
            })}
          </div>
        </div>

        {/* Newsletter — rose / indigo gradient border */}
        <div className="lg:col-span-5">
          <Reveal x={60} y={0}>
            <div className="group relative rounded-[2.25rem] bg-gradient-to-br from-rose-400 via-fuchsia-400 to-indigo-400 p-px shadow-2xl shadow-fuchsia-500/15 transition duration-500 hover:shadow-fuchsia-500/30">
              <div className="relative overflow-hidden rounded-[calc(2.25rem-1px)] bg-white p-10">
                <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-rose-200/70 blur-[90px] transition duration-700 group-hover:scale-125" />
                <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-indigo-200/70 blur-[90px] transition duration-700 group-hover:scale-125" />

                <div className="relative">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-indigo-500 text-white shadow-lg shadow-rose-500/25 transition duration-500 group-hover:-rotate-6 group-hover:scale-110">
                    <Icon name="mail" className="h-6 w-6" />
                  </span>

                  <h3 className="mt-8 font-display text-3xl font-semibold leading-tight text-zinc-900">
                    The morning brief, in your inbox.
                  </h3>
                  <p className="mt-4 text-zinc-500">
                    Five stories a day. Five minutes to read. Zero noise.
                  </p>

                  <form className="mt-10 flex flex-col gap-3" onSubmit={handleSubscribe}>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="h-14 w-full rounded-full border border-zinc-200 bg-zinc-50 px-6 text-zinc-900 placeholder:text-zinc-400 outline-none transition duration-300 focus:border-fuchsia-400 focus:bg-white focus:shadow-[0_0_0_4px_rgba(232,121,249,0.18)]"
                    />
                    <Magnetic className="w-full" strength={0.2}>
                      <button
                        type="submit"
                        disabled={subStatus === "sending"}
                        className="group/btn relative h-14 w-full overflow-hidden rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-indigo-500 font-semibold text-white shadow-lg shadow-fuchsia-500/25 transition duration-300 hover:shadow-fuchsia-500/40 disabled:opacity-70"
                      >
                        <span className="absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/25 transition-all duration-700 group-hover/btn:left-[150%]" />
                        <span className="relative">
                          {subStatus === "sending" ? "Subscribing..." : "Subscribe free"}
                        </span>
                      </button>
                    </Magnetic>
                  </form>

                  {subMessage && (
                    <p className={`mt-3 text-xs font-medium ${subStatus === "err" ? "text-rose-600" : "text-emerald-600"}`}>
                      {subMessage}
                    </p>
                  )}

                  <p className="mt-5 text-xs text-zinc-400">No spam. Unsubscribe anytime.</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
