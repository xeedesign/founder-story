import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cmsApi, getVideoSource, getYouTubeThumbnail, type FounderStory } from "../api/cms";
import { Icon } from "./Icons";
import { EASE, Reveal } from "./Motion";

export default function FounderVideos() {
  const [items, setItems] = useState<FounderStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [selected, setSelected] = useState<FounderStory | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    cmsApi
      .listFounders()
      .then((res) => {
        if (!cancelled) {
          setItems(res.items);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load founder videos.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(items.map((i) => i.category).filter(Boolean)));
    return ["All", ...cats];
  }, [items]);

  const filtered = useMemo(() => {
    if (activeCategory === "All") return items;
    return items.filter((i) => i.category === activeCategory);
  }, [items, activeCategory]);

  const openStory = (story: FounderStory) => {
    setSelected(story);
    cmsApi
      .recordView(story.id)
      .then((res) => {
        setItems((prev) => prev.map((it) => (it.id === story.id ? { ...it, views: res.views } : it)));
        setSelected((prev) => (prev && prev.id === story.id ? { ...prev, views: res.views } : prev));
      })
      .catch(() => {});
  };

  return (
    <section id="founder-videos" className="relative overflow-hidden py-28">
      {/* Soft violet/fuchsia ambient glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[88%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-200/35 blur-[160px]" />

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="mb-12 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <Reveal>
            <div className="flex items-center gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-fuchsia-600">
                Founder Videos
              </p>
            </div>
            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl">
              Watch the <span className="text-fuchsia-600">builders</span> in person
            </h2>
            <p className="mt-3 max-w-xl text-base text-zinc-500">
              Unfiltered founder interviews, product walkthroughs, and company deep-dives.
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap gap-1 rounded-full border border-zinc-200 bg-white p-1.5 shadow-sm">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className="relative rounded-full px-4 py-1.5 text-sm font-medium"
                  >
                    {activeCategory === cat && (
                      <motion.span
                        layoutId="video-filter-pill"
                        className="absolute inset-0 rounded-full bg-zinc-900 shadow-md"
                        transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      />
                    )}
                    <span
                      className={`relative transition-colors duration-300 ${
                        activeCategory === cat ? "text-white" : "text-zinc-500 hover:text-zinc-900"
                      }`}
                    >
                      {cat}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {loading && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[360px] animate-pulse rounded-3xl border border-zinc-200 bg-white/70" />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-6 text-sm text-rose-700">
            Could not load founder videos from backend ({error}). Make sure the CMS server is running on port 4000.
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="rounded-3xl border border-dashed border-zinc-300 bg-white/80 p-12 text-center">
            <p className="font-display text-xl font-semibold text-zinc-900">No founder videos yet</p>
            <p className="mt-2 text-sm text-zinc-500">
              Check back soon for new founder interviews and startup stories.
            </p>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <motion.div layout className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((story, i) => (
                <motion.article
                  key={story.id}
                  layout
                  initial={{ opacity: 0, y: 32, scale: 0.97 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: { duration: 0.65, ease: EASE, delay: i * 0.07 },
                  }}
                  exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.25 } }}
                  onClick={() => openStory(story)}
                  className="group relative flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-sm transition duration-500 hover:-translate-y-1.5 hover:border-fuchsia-200 hover:shadow-2xl hover:shadow-fuchsia-900/10"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-violet-600 via-fuchsia-600 to-rose-500">
                    {(story.thumbnailUrl || getYouTubeThumbnail(story.videoUrl)) ? (
                      <img
                        src={story.thumbnailUrl || getYouTubeThumbnail(story.videoUrl)}
                        alt={`${story.founderName} - ${story.company}`}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                      />
                    ) : null}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-zinc-950/20 to-transparent" />

                    {/* Top badges */}
                    <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-fuchsia-600 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white shadow">
                        {story.category}
                      </span>
                      <span className="rounded-full bg-zinc-950/75 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
                        {story.duration || "Video"}
                      </span>
                    </div>

                    {/* Play button */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-zinc-900 shadow-xl transition duration-300 group-hover:scale-110 group-hover:bg-fuchsia-600 group-hover:text-white">
                        <svg className="ml-0.5 h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M8 5.14v14l11-7-11-7z" />
                        </svg>
                      </span>
                    </div>

                    {/* Founder chip */}
                    <div className="absolute inset-x-4 bottom-3 flex items-end justify-between text-white">
                      <div>
                        <p className="text-sm font-semibold leading-tight">{story.founderName}</p>
                        <p className="text-xs text-white/80">
                          {story.founderRole} • {story.company}
                        </p>
                      </div>
                      <span className="rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-md">
                        {story.fundingStage}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-xl font-semibold leading-snug text-zinc-900 transition-colors duration-300 group-hover:text-fuchsia-700">
                      {story.title}
                    </h3>
                    <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-zinc-500">
                      {story.summary}
                    </p>

                    <div className="mt-auto flex items-center justify-between border-t border-zinc-100 pt-4 text-xs text-zinc-400">
                      <span>{story.location}</span>
                      <span>{story.views.toLocaleString()} views</span>
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Video & Founder Details Modal */}
      <AnimatePresence>
        {selected && (
          <FounderModal story={selected} onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>
    </section>
  );
}

function FounderModal({ story, onClose }: { story: FounderStory; onClose: () => void }) {
  const video = getVideoSource(story.videoUrl);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-zinc-950/75 p-4 backdrop-blur-md sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.97 }}
        transition={{ duration: 0.3, ease: EASE }}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-zinc-200 bg-white shadow-2xl"
      >
        <button
          type="button"
          aria-label="Close video"
          onClick={onClose}
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-zinc-950/70 text-white backdrop-blur-md transition hover:bg-zinc-900"
        >
          <Icon name="close" className="h-5 w-5" />
        </button>

        {/* Video player */}
        <div className="aspect-video w-full bg-zinc-950">
          {video.kind === "video" ? (
            <video
              src={video.src}
              poster={story.thumbnailUrl || undefined}
              controls
              autoPlay
              playsInline
              className="h-full w-full object-contain"
            />
          ) : (
            <iframe
              src={video.src}
              title={story.title}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          )}
        </div>

        {/* Founder details */}
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider">
            <span className="rounded-full bg-fuchsia-100 px-3 py-1 text-fuchsia-700">
              {story.category}
            </span>
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-700">
              {story.fundingStage}
            </span>
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-600">
              {story.location}
            </span>
            <span className="ml-auto text-zinc-400">
              {story.views.toLocaleString()} views • {story.duration}
            </span>
          </div>

          <h3 className="mt-4 font-display text-2xl font-semibold leading-tight text-zinc-900 sm:text-3xl">
            {story.title}
          </h3>

          <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl border border-zinc-200/80 bg-zinc-50 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-rose-400 font-display text-lg font-bold text-white">
              {story.founderName
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div>
              <p className="font-display text-base font-semibold text-zinc-900">
                {story.founderName}
              </p>
              <p className="text-sm text-zinc-500">
                {story.founderRole} at <span className="font-medium text-zinc-800">{story.company}</span>
              </p>
            </div>
          </div>

          {story.summary && (
            <p className="mt-6 text-base leading-relaxed text-zinc-600">{story.summary}</p>
          )}

          {story.keyTakeaways.length > 0 && (
            <div className="mt-6">
              <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
                Key Takeaways
              </h4>
              <ul className="mt-3 space-y-2.5">
                {story.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-zinc-700">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-fuchsia-500" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {story.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2 border-t border-zinc-100 pt-5">
              {story.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
