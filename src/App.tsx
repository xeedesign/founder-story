import { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Ticker from "./components/Ticker";
import Series from "./components/Series";
import Trending from "./components/Trending";
import JustIn from "./components/JustIn";
import Footer from "./components/Footer";
import { CursorGlow } from "./components/Motion";
import ArticlePage from "./components/ArticlePage";
import FounderVideos from "./components/FounderVideos";
import CmsAdmin from "./components/CmsAdmin";
import { APPLE_STORY_HASH } from "./article";

/** Address of the current page without any "#…" part. */
const cleanUrl = () => window.location.pathname + window.location.search;

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    // An address that ends in a bare "#" (e.g. a shared link) is tidied on load.
    if (window.location.href.endsWith("#")) window.history.replaceState(null, "", cleanUrl());

    const onChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onChange);
    window.addEventListener("popstate", onChange);

    // Placeholder links (href="#") would add a bare "#" to the address.
    // Handle them here instead: go back to the top of the home page and keep the URL clean.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.('a[href="#"]');
      if (!link) return;
      e.preventDefault();
      if (window.location.hash) {
        window.history.pushState(null, "", cleanUrl());
        setHash("");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    document.addEventListener("click", onClick);

    return () => {
      window.removeEventListener("hashchange", onChange);
      window.removeEventListener("popstate", onChange);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return hash;
}

export default function App() {
  const hash = useHash();
  const onArticle = hash === APPLE_STORY_HASH;
  const onCms = hash === "#cms";

  // Opening or leaving the story/CMS starts at the right place on the page.
  useEffect(() => {
    if (onArticle || onCms) {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    } else if (hash) {
      requestAnimationFrame(() => document.querySelector(hash)?.scrollIntoView({ behavior: "instant" as ScrollBehavior }));
    }
  }, [onArticle, onCms, hash]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-[#fbfbfd] font-body text-zinc-600">
        <CursorGlow />
        <Navbar />
        <main className="relative z-[1]">
          {onCms ? (
            <CmsAdmin />
          ) : onArticle ? (
            <ArticlePage />
          ) : (
            <>
              <Hero />
              <Ticker />
              <FounderVideos />
              <Series />
              <Trending />
              <JustIn />
            </>
          )}
        </main>
        <div className="relative z-[1]">
          <Footer />
        </div>
      </div>
    </MotionConfig>
  );
}
