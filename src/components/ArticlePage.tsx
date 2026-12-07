import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { appleStory, type Block } from "../article";
import { trending } from "../data";
import { EASE } from "./Motion";

/* ---------- small outline icons used in the article toolbar ---------- */
const Svg = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
    {children}
  </svg>
);
const IconLike = () => (
  <Svg>
    <path d="M7 10v10H4V10h3Zm0 0 4-7a2 2 0 0 1 2 2v4h5.5a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.3 20H7" />
  </Svg>
);
const IconShare = () => (
  <Svg>
    <circle cx="18" cy="5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="19" r="2.5" />
    <path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4" />
  </Svg>
);
const IconComment = () => (
  <Svg>
    <path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12Z" />
  </Svg>
);
const IconSave = ({ filled = false }: { filled?: boolean }) => (
  <Svg>
    <path d="M6 3h12v18l-6-4-6 4V3Z" fill={filled ? "currentColor" : "none"} />
    {!filled && <path d="M12 8v6M9 11h6" />}
  </Svg>
);

function CircleButton({
  label,
  active = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={`flex h-9 w-9 items-center justify-center rounded-full border text-[11px] font-semibold transition duration-300 ${
        active
          ? "border-fuchsia-600 bg-fuchsia-600 text-white"
          : "border-zinc-300 text-zinc-500 hover:border-zinc-900 hover:text-zinc-900"
      }`}
    >
      {children}
    </button>
  );
}

function ArticleBlock({ block }: { block: Block }) {
  if (block.type === "quote") {
    return (
      <blockquote className="my-12 pl-8 font-display text-2xl font-light leading-snug text-zinc-400 sm:pl-16 sm:text-[28px]">
        {block.text}
      </blockquote>
    );
  }
  if (block.type === "image") {
    return (
      <figure className="my-12">
        <div className="aspect-[16/9] overflow-hidden bg-gradient-to-br from-fuchsia-700 to-fuchsia-500">
          <img
            src={block.src}
            alt={block.alt}
            loading="lazy"
            onError={(e) => { e.currentTarget.style.display = "none"; }}
            className="h-full w-full object-cover"
          />
        </div>
        <figcaption className="mt-3 text-center text-xs text-zinc-400">{block.caption}</figcaption>
      </figure>
    );
  }
  return <p className="mt-6 text-[17px] leading-8 text-zinc-700">{block.text}</p>;
}

export default function ArticlePage() {
  const story = appleStory;
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [following, setFollowing] = useState(false);
  const [copied, setCopied] = useState(false);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);

  // Scroll-spy: which section is being read, and how far through it.
  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight * 0.35;
      let current = 0;
      sectionRefs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= line) current = i;
      });
      const el = sectionRefs.current[current];
      if (el) {
        const r = el.getBoundingClientRect();
        setProgress(Math.min(1, Math.max(0, (line - r.top) / r.height)));
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const jumpTo = (i: number) => {
    const el = sectionRefs.current[i];
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 110, behavior: "smooth" });
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const related = trending.slice(1);

  return (
    <article className="relative bg-white pb-24 pt-28">
      {/* ---------- Title block ---------- */}
      <header className="mx-auto max-w-6xl px-6">
        <motion.a
          href="#trending"
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="group inline-flex items-center gap-2 text-sm font-medium text-zinc-500 transition hover:text-zinc-900"
        >
          <span className="transition group-hover:-translate-x-1">&larr;</span> Back to stories
        </motion.a>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.05 }}
          className="mt-8 max-w-4xl"
        >
          <span className="rounded-full bg-fuchsia-600 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
            {story.category}
          </span>
          <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-zinc-900 sm:text-5xl lg:text-[56px]">
            {story.title}
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-zinc-500">{story.dek}</p>
          <div className="mt-8 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-600 to-fuchsia-400 font-display text-sm font-semibold text-white">
              {story.initials}
            </span>
            <div className="text-sm">
              <p className="font-semibold text-zinc-900">{story.author}</p>
              <p className="text-zinc-400">{story.readTime}</p>
            </div>
          </div>
        </motion.div>
      </header>

      {/* ---------- Hero image ---------- */}
      <motion.figure
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: EASE, delay: 0.15 }}
        className="mx-auto mt-12 max-w-6xl px-6"
      >
        <div className="aspect-[16/9] overflow-hidden bg-gradient-to-br from-fuchsia-700 via-fuchsia-600 to-fuchsia-500 sm:aspect-[21/9]">
          <motion.img
            src={story.hero.src}
            alt={story.hero.alt}
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.6, ease: EASE }}
            onError={(e) => { e.currentTarget.style.display = "none"; }}
            className="h-full w-full object-cover"
          />
        </div>
        <figcaption className="mt-3 text-xs text-zinc-400">{story.hero.caption}</figcaption>
      </motion.figure>

      {/* ---------- Summary sidebar + body ---------- */}
      <div className="mx-auto mt-16 grid max-w-6xl gap-12 px-6 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-20">
        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-zinc-900">Summary</p>
            <ol className="mt-5 space-y-4">
              {story.sections.map((s, i) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => jumpTo(i)}
                    className={`flex w-full items-start gap-2 text-left text-[13px] leading-snug transition-colors duration-300 ${
                      i === active ? "font-medium text-zinc-900" : "text-zinc-400 hover:text-zinc-700"
                    }`}
                  >
                    <span className="flex-1">
                      {i + 1}. {s.title}
                    </span>
                    {i === active && (
                      <span className="mt-0.5 text-fuchsia-600">
                        <IconSave filled />
                      </span>
                    )}
                  </button>
                  {i === active && (
                    <div className="mt-2 h-[2px] w-full overflow-hidden rounded bg-zinc-100">
                      <div
                        className="h-full rounded bg-fuchsia-500 transition-[width] duration-150"
                        style={{ width: `${Math.max(8, progress * 100)}%` }}
                      />
                    </div>
                  )}
                </li>
              ))}
            </ol>
            <div className="mt-6 border-t border-zinc-200 pt-6">
              <div className="flex items-center gap-2.5">
                <CircleButton label="Like" active={liked} onClick={() => setLiked((v) => !v)}>
                  <IconLike />
                </CircleButton>
                <CircleButton label={copied ? "Link copied" : "Share"} active={copied} onClick={share}>
                  <IconShare />
                </CircleButton>
                <CircleButton label="Comments">
                  <IconComment />
                </CircleButton>
                <CircleButton label="Save" active={saved} onClick={() => setSaved((v) => !v)}>
                  <IconSave filled={saved} />
                </CircleButton>
              </div>
              {copied && <p className="mt-3 text-xs text-fuchsia-600">Link copied</p>}
            </div>
          </div>
        </aside>

        <div className="max-w-[700px]">
          {story.sections.map((s, i) => (
            <section
              key={s.id}
              id={s.id}
              ref={(el) => { sectionRefs.current[i] = el; }}
              className={i === 0 ? "" : "mt-16"}
            >
              <h2 className="font-display text-3xl font-medium tracking-tight text-zinc-900 sm:text-[34px]">
                {i + 1}. {s.title}
              </h2>
              {s.blocks.map((b, j) => (
                <ArticleBlock key={j} block={b} />
              ))}
            </section>
          ))}

          {/* ---------- End-of-article actions + tags ---------- */}
          <div className="mt-16 flex flex-wrap items-center gap-3">
            <CircleButton label="Like" active={liked} onClick={() => setLiked((v) => !v)}>
              <IconLike />
            </CircleButton>
            <span className="w-2" />
            <CircleButton label="Share on X">X</CircleButton>
            <CircleButton label="Share on Facebook">FB</CircleButton>
            <CircleButton label="Share on LinkedIn">IN</CircleButton>
            <span className="w-2" />
            <CircleButton label="Save" active={saved} onClick={() => setSaved((v) => !v)}>
              <IconSave filled={saved} />
            </CircleButton>
            <button
              type="button"
              onClick={() => setFollowing((v) => !v)}
              className={`ml-2 rounded-full border px-6 py-2 text-sm font-medium transition duration-300 ${
                following
                  ? "border-fuchsia-600 bg-fuchsia-600 text-white"
                  : "border-zinc-300 text-zinc-700 hover:border-zinc-900 hover:text-zinc-900"
              }`}
            >
              {following ? "Following" : "Follow"}
            </button>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
            {story.tags.map((t) => (
              <a key={t} href="#trending" className="text-sm text-zinc-500 transition hover:text-fuchsia-600">
                {t}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* ---------- Trending articles ---------- */}
      <section className="mx-auto mt-24 max-w-6xl px-6 lg:pl-[calc(230px+5rem+1.5rem)]">
        <h3 className="font-display text-2xl font-semibold text-zinc-900">Trending articles</h3>
        <div className="mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4">
          {related.map((item) => (
            <a
              key={item.title}
              href="#trending"
              className="group w-[260px] shrink-0 snap-start sm:w-[280px]"
            >
              <div className="aspect-[2/1] overflow-hidden bg-gradient-to-br from-fuchsia-700 to-fuchsia-500">
                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                  onError={(e) => { e.currentTarget.style.display = "none"; }}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
              <p className="mt-4 text-sm font-semibold leading-snug text-zinc-900 transition group-hover:text-fuchsia-700">
                {item.title}
              </p>
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-500">{item.desc}</p>
              <p className="mt-3 text-[11px] text-zinc-400">
                {item.author} &middot; 5 min read
              </p>
            </a>
          ))}
        </div>
      </section>
    </article>
  );
}
