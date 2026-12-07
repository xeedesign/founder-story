export type ThemeKey = "violet" | "rose" | "teal" | "sky" | "amber" | "brand";

export type Theme = {
  grad: string;
  text: string;
  chip: string;
  glow: string;
  solid: string;
};

// Full Tailwind class strings so the compiler can detect them.
export const themes: Record<ThemeKey, Theme> = {
  // Single brand colour (Founder Story magenta)
  brand: {
    grad: "bg-gradient-to-br from-fuchsia-700 via-fuchsia-600 to-fuchsia-500",
    text: "text-fuchsia-600",
    chip: "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700",
    glow: "bg-fuchsia-300/60",
    solid: "bg-fuchsia-600",
  },
  violet: {
    grad: "bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-400",
    text: "text-fuchsia-600",
    chip: "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700",
    glow: "bg-fuchsia-300/60",
    solid: "bg-fuchsia-500",
  },
  rose: {
    grad: "bg-gradient-to-br from-rose-500 via-orange-400 to-amber-300",
    text: "text-rose-600",
    chip: "border-rose-200 bg-rose-50 text-rose-700",
    glow: "bg-rose-300/60",
    solid: "bg-rose-500",
  },
  teal: {
    grad: "bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-400",
    text: "text-teal-600",
    chip: "border-teal-200 bg-teal-50 text-teal-700",
    glow: "bg-teal-300/60",
    solid: "bg-teal-500",
  },
  sky: {
    grad: "bg-gradient-to-br from-sky-500 via-indigo-500 to-violet-500",
    text: "text-sky-600",
    chip: "border-sky-200 bg-sky-50 text-sky-700",
    glow: "bg-sky-300/60",
    solid: "bg-sky-500",
  },
  amber: {
    grad: "bg-gradient-to-br from-amber-400 via-orange-400 to-red-400",
    text: "text-amber-600",
    chip: "border-amber-200 bg-amber-50 text-amber-700",
    glow: "bg-amber-300/60",
    solid: "bg-amber-500",
  },
};

export const navLinks = ["Startups", "Funding", "Leadership", "AI", "Her Story"];

export const topics = [
  "Startups",
  "Funding",
  "Artificial Intelligence",
  "Leadership",
  "Space Tech",
  "Agritech",
  "Women Founders",
  "Climate",
  "Fintech",
];

export const heroStory = {
  category: "AI Story",
  title: "Sarvam clarifies AI strategy amid debate over hosting Chinese models",
  excerpt:
    "Co-founder Pratyush Kumar argues that a model's country of origin and where its infrastructure runs are two very different questions.",
  author: "Team FS",
  readTime: "5 min read",
};

export const series = [
  {
    no: "01",
    title: "Swipe Right",
    tag: "In-focus",
    desc: "Founders pitching the market's most unlikely bets.",
    theme: "brand" as ThemeKey,
  },
  {
    no: "02",
    title: "Leadership Lens",
    tag: "Leadership",
    desc: "How challenger states win investment without bigger subsidies.",
    theme: "brand" as ThemeKey,
  },
  {
    no: "03",
    title: "Her Story",
    tag: "Women Founders",
    desc: "The women building the companies the next decade runs on.",
    theme: "brand" as ThemeKey,
  },
  {
    no: "04",
    title: "Rocket Economics",
    tag: "Space Tech",
    desc: "India's private space sector moves from proof to profit.",
    theme: "brand" as ThemeKey,
  },
];

export const trending = [
  {
    title: "The ₹17 crore startup building an operating system for India's apple industry",
    desc: "How one team is bringing data and supply-chain tools to orchard growers.",
    author: "Orchardly Desk",
    cat: "Startups",
    image: "https://images.unsplash.com/photo-1642955145072-78eca5716e23?auto=format&fit=crop&w=800&q=70",
    alt: "Apple orchard in Srinagar, Kashmir",
    href: "#story-apple-os",
    theme: "teal" as ThemeKey,
  },
  {
    title: "Andhra, Chhattisgarh and Bihar are outsmarting richer states on investment",
    desc: "What smaller states are doing differently to win new factories and capital.",
    author: "FS Desk",
    cat: "Funding",
    image: "https://images.unsplash.com/photo-1764185800646-f75f7e16e465?auto=format&fit=crop&w=800&q=70",
    alt: "Factory floor with machinery in India",
    theme: "sky" as ThemeKey,
  },
  {
    title: "Agnikul CEO: “We can't build use-and-throw systems if we want to be a business”",
    desc: "Why reusability decides whether a launch company can last.",
    author: "FS Desk",
    cat: "Tech",
    image: "https://images.unsplash.com/photo-1518364538800-6bae3c2ea0f2?auto=format&fit=crop&w=800&q=70",
    alt: "Rocket launching with a large smoke plume",
    theme: "amber" as ThemeKey,
  },
  {
    title: "Why India imports apples despite record production, and how to fix it",
    desc: "Inside the gap between India's apple harvest and what reaches the shelf.",
    author: "FS Desk",
    cat: "Startups",
    image: "https://images.unsplash.com/photo-1583738163273-242ee8c1c427?auto=format&fit=crop&w=800&q=70",
    alt: "Crates filled with red apples",
    theme: "rose" as ThemeKey,
  },
];

export const justIn = [
  {
    time: "2h ago",
    category: "Space Tech",
    title: "India has cracked rocket science. Now comes the hard part: rocket economics.",
    theme: "amber" as ThemeKey,
  },
  {
    time: "5h ago",
    category: "Agritech",
    title: "Kashmir's apple sector could be India's next ₹8,500 crore opportunity.",
    theme: "teal" as ThemeKey,
  },
];
