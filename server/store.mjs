import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DATA_DIR = path.join(__dirname, "data");
export const UPLOADS_DIR = path.join(__dirname, "uploads");
export const DB_PATH = path.join(DATA_DIR, "cms.json");

function ensureDirs() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const seedFounders = [
  {
    id: "fnd-sarvam-ai",
    slug: "pratyush-kumar-sarvam-ai",
    title: "Building sovereign voice-first AI models for a billion Indians",
    founderName: "Pratyush Kumar",
    founderRole: "Co-founder",
    company: "Sarvam AI",
    location: "Bengaluru, India",
    fundingStage: "Series A • $41M",
    category: "AI",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80",
    duration: "14:20",
    summary:
      "Pratyush Kumar breaks down why Indian languages need purpose-built tokenizers, how Sarvam balances open-weights with sovereign hosting, and what enterprise voice agents actually cost to run at scale.",
    keyTakeaways: [
      "Training Indic tokenizers cuts inference cost by up to 3x on regional languages.",
      "Model origin and sovereign hosting infrastructure are separate architectural decisions.",
      "Voice-first workflows are unlocking AI adoption beyond English-speaking metros.",
    ],
    tags: ["AI", "LLMs", "Voice AI", "Bengaluru"],
    featured: true,
    status: "published",
    views: 0,
    createdAt: "2026-11-28T09:00:00.000Z",
    updatedAt: "2026-11-28T09:00:00.000Z",
  },
  {
    id: "fnd-agnikul",
    slug: "srinath-ravichandran-agnikul",
    title: "Why 3D-printed rocket engines change launch unit economics",
    founderName: "Srinath Ravichandran",
    founderRole: "Co-founder & CEO",
    company: "Agnikul Cosmos",
    location: "Chennai, India",
    fundingStage: "Series B • $26.7M",
    category: "Space Tech",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1518364538800-6bae3c2ea0f2?auto=format&fit=crop&w=1200&q=80",
    duration: "18:05",
    summary:
      "Inside Agnikul's journey from IIT Madras lab prototypes to launching Agnibaan, and why reusability and rapid turnaround decide whether a private launch company survives.",
    keyTakeaways: [
      "Single-piece 3D-printed engines eliminate hundreds of assembly failure points.",
      "Mobile launchpads allow flexible orbital inclinations on short notice.",
      "Commercial viability depends on repeatability, not one-off demo flights.",
    ],
    tags: ["Space Tech", "DeepTech", "Hardware", "Chennai"],
    featured: true,
    status: "published",
    views: 0,
    createdAt: "2026-11-30T11:30:00.000Z",
    updatedAt: "2026-11-30T11:30:00.000Z",
  },
  {
    id: "fnd-orchardly",
    slug: "orchardly-kashmir-apple-os",
    title: "Digitizing Kashmir's ₹8,500 crore apple supply chain from orchard to mandi",
    founderName: "Aarav & Mehak",
    founderRole: "Founding Team",
    company: "Orchardly",
    location: "Srinagar, Kashmir",
    fundingStage: "Seed • ₹17 Cr",
    category: "Agritech",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1642955145072-78eca5716e23?auto=format&fit=crop&w=1200&q=80",
    duration: "11:15",
    summary:
      "How an agritech startup is giving small orchard owners real-time grading, cold-storage visibility, and daily mandi price signals across northern India.",
    keyTakeaways: [
      "Post-harvest grading and cold storage determine most of an apple's final margin.",
      "Shared lot tracking reduces disputes between growers, packhouses, and buyers.",
      "Adoption hinges on mobile workflows that take under 60 seconds during harvest.",
    ],
    tags: ["Agritech", "Supply Chain", "Kashmir", "Seed"],
    featured: false,
    status: "published",
    views: 0,
    createdAt: "2026-12-01T14:15:00.000Z",
    updatedAt: "2026-12-01T14:15:00.000Z",
  },
];

function defaultDb() {
  return {
    founders: seedFounders,
    subscribers: [],
    leads: [],
    sessions: [],
  };
}

export function readDb() {
  ensureDirs();
  if (!fs.existsSync(DB_PATH)) {
    const initial = defaultDb();
    writeDb(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return {
      founders: Array.isArray(parsed.founders) ? parsed.founders : [],
      subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : [],
      leads: Array.isArray(parsed.leads) ? parsed.leads : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    };
  } catch {
    const fallback = defaultDb();
    writeDb(fallback);
    return fallback;
  }
}

export function writeDb(data) {
  ensureDirs();
  const tmpPath = `${DB_PATH}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, DB_PATH);
}

export function makeSlug(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64) || `founder-${Date.now()}`;
}
