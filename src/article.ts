// Story: "The ₹17 crore startup building an operating system for India's apple industry"
// Sample article copy written for the layout. It deliberately avoids invented
// names, quotes and figures — replace with reported details before publishing.

const IMG = "https://images.unsplash.com/";
const Q = "?auto=format&fit=crop&q=80";

export const APPLE_STORY_HASH = "#story-apple-os";

export type Block =
  | { type: "p"; text: string }
  | { type: "quote"; text: string }
  | { type: "image"; src: string; alt: string; caption: string };

export type Section = { id: string; title: string; blocks: Block[] };

export const appleStory = {
  category: "Startups",
  title: "The ₹17 crore startup building an operating system for India's apple industry",
  dek: "How one team is bringing data and supply-chain tools to orchard growers — and why the hardest part of an apple's journey starts after the harvest.",
  author: "Orchardly Desk",
  initials: "OD",
  readTime: "6 min read",
  hero: {
    src: `${IMG}photo-1642955145072-78eca5716e23${Q}&w=2400`,
    alt: "Apple orchard in Srinagar, Kashmir",
    caption: "An apple orchard in Srinagar, Kashmir. Photo: Mathan Kumar / Unsplash",
  },
  tags: ["Startups", "Agritech", "Supply Chain", "Kashmir", "Funding"],
  sections: [
    {
      id: "supply-chain-problem",
      title: "A crop with a supply-chain problem",
      blocks: [
        {
          type: "p",
          text: "Most of India's apples grow in the hills of Jammu & Kashmir and Himachal Pradesh, on orchards that are often small and family-run. The harvest window is short, the roads to the plains are long, and most of the fruit is sold in mandis hundreds of kilometres away from where it was picked.",
        },
        {
          type: "p",
          text: "For a grower, that distance turns into uncertainty. Once a truck leaves the orchard, it is hard to know how the fruit will be graded, what it will fetch, or when the money will arrive. Decisions that shape a whole year's income are made with very little information.",
        },
        {
          type: "quote",
          text: "The orchard is only the first mile. Most of an apple's value is decided after it leaves the tree.",
        },
      ],
    },
    {
      id: "where-value-leaks",
      title: "Where the value leaks",
      blocks: [
        {
          type: "p",
          text: "Between the orchard and the buyer, an apple passes through several hands: pickers, packers, graders, transporters, commission agents and, sometimes, cold-storage operators. Each step is a chance to lose value through bruising, delays, inconsistent grading or simply selling on the wrong day.",
        },
        {
          type: "image",
          src: `${IMG}photo-1599678914948-8e0a39f42a31${Q}&w=1600`,
          alt: "Red apples packed into black plastic crates",
          caption: "Packing and grading are where much of an apple's value is won or lost. Photo: Terra Slaybaugh / Unsplash",
        },
        {
          type: "p",
          text: "Because these steps are run by different people with different records — often on paper — no one has a full view of a single lot of fruit from tree to market. That gap is the opening this startup is going after.",
        },
      ],
    },
    {
      id: "operating-system",
      title: "What an “operating system” means here",
      blocks: [
        {
          type: "p",
          text: "The idea is a single software layer that connects everyone who touches the fruit. Growers log their orchards and expected harvest. Packhouses record grades and volumes. Storage operators track what is sitting in which chamber. Buyers see what is available and in what condition.",
        },
        {
          type: "p",
          text: "Individually, none of these tools is new. The bet is that putting them in one place creates something more useful than the parts: a shared record of every lot, which makes planning, pricing and payments easier for all sides.",
        },
      ],
    },
    {
      id: "orchard-to-storage",
      title: "From orchard to cold storage",
      blocks: [
        {
          type: "p",
          text: "Controlled-atmosphere storage lets growers hold fruit for months instead of selling everything at harvest, when prices are usually at their lowest. But storage space has to be booked, lots have to be tracked, and the fruit has to be sold before quality slips.",
        },
        {
          type: "image",
          src: `${IMG}photo-1724497302427-3942dbd14fb5${Q}&w=1600`,
          alt: "A large pile of red and green apples on sale",
          caption: "Apples on sale in Kerala, far from where most of India's crop is grown. Photo: Baizil Das / Unsplash",
        },
        {
          type: "p",
          text: "Software that shows growers what they have in storage, how long it has been there and what similar fruit is selling for turns storage from a gamble into a plan.",
        },
      ],
    },
    {
      id: "price-signal",
      title: "Giving growers a better price signal",
      blocks: [
        {
          type: "p",
          text: "Mandi prices move daily, and they differ from one market to the next. A grower who can see those prices — alongside the grade and volume of their own fruit — can decide whether to sell now, send to a different market or keep the fruit in storage a little longer.",
        },
        {
          type: "quote",
          text: "Better information doesn't grow more apples, but it can decide who earns from them.",
        },
      ],
    },
    {
      id: "what-funding-builds",
      title: "What ₹17 crore can build",
      blocks: [
        {
          type: "p",
          text: "For an agritech company at this stage, capital usually goes into three things: the product itself, people on the ground who can bring growers and packhouses on board, and partnerships with the storage and logistics players who already move most of the fruit.",
        },
        {
          type: "p",
          text: "The harder work is adoption. Software only helps if growers, many of whom run small orchards, find it simpler than the way they already work — and if it pays off within a single season.",
        },
      ],
    },
    {
      id: "what-next",
      title: "What to watch next",
      blocks: [
        {
          type: "p",
          text: "Apples are a seasonal business, so the real test comes at harvest, when volumes spike and every delay costs money. Watch how many growers stay on the platform after their first season, and whether the same model can stretch to other hill crops.",
        },
        {
          type: "p",
          text: "There is also a bigger question in the background: why India still imports apples despite a large domestic harvest. Fixing the supply chain at home is one part of that answer.",
        },
      ],
    },
  ] as Section[],
};
