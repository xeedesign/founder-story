import { topics } from "../data";
import { Reveal } from "./Motion";

export default function Ticker() {
  // Duplicated list so the -50% translate loops seamlessly.
  const items = [...topics, ...topics];

  return (
    <Reveal>
      <div className="group relative overflow-hidden border-y border-zinc-200 bg-white py-6">
        <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap group-hover:[animation-play-state:paused]">
          {items.map((topic, i) => (
            <span
              key={`${topic}-${i}`}
              className="flex cursor-default items-center gap-10 font-display text-sm uppercase tracking-[0.25em] text-zinc-500 transition-colors duration-300 hover:text-fuchsia-600"
            >
              {topic}
              <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-br from-fuchsia-400 to-sky-400" />
            </span>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-white to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-40 bg-gradient-to-l from-white to-transparent" />
      </div>
    </Reveal>
  );
}
