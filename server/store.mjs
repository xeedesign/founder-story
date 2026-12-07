import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { MongoClient } from "mongodb";

const __filename = import.meta?.url ? fileURLToPath(import.meta.url) : "";
const __dirname = __filename ? path.dirname(__filename) : path.join(process.cwd(), "server");

export const DATA_DIR = path.join(__dirname, "data");
export const UPLOADS_DIR = path.join(__dirname, "uploads");
export const DB_PATH = path.join(DATA_DIR, "cms.json");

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

export function makeSlug(input) {
  return (
    String(input || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || `founder-${Date.now()}`
  );
}

// ---------- Local JSON fallback ----------
function ensureDirs() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function defaultDb() {
  return {
    founders: seedFounders,
    subscribers: [],
    leads: [],
    sessions: [],
  };
}

function readJsonDb() {
  ensureDirs();
  if (!fs.existsSync(DB_PATH)) {
    const initial = defaultDb();
    writeJsonDb(initial);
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
    writeJsonDb(fallback);
    return fallback;
  }
}

function writeJsonDb(data) {
  ensureDirs();
  const tmpPath = `${DB_PATH}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, DB_PATH);
}

// ---------- MongoDB state ----------
let mongoClient = null;
let mongoDb = null;

export function getStorageMode() {
  return mongoDb ? "mongodb" : "json";
}

export async function initStore() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    ensureDirs();
    console.log("Storage: local JSON (server/data/cms.json). Set MONGODB_URI in .env to use MongoDB.");
    return;
  }

  const dbName = process.env.MONGODB_DB_NAME?.trim() || "founder_story_cms";
  mongoClient = new MongoClient(uri);
  await mongoClient.connect();
  mongoDb = mongoClient.db(dbName);

  const foundersCol = mongoDb.collection("founders");
  const leadsCol = mongoDb.collection("leads");
  const subscribersCol = mongoDb.collection("subscribers");
  const sessionsCol = mongoDb.collection("sessions");

  await Promise.all([
    foundersCol.createIndex({ id: 1 }, { unique: true }),
    foundersCol.createIndex({ slug: 1 }, { unique: true }),
    leadsCol.createIndex({ id: 1 }, { unique: true }),
    subscribersCol.createIndex({ email: 1 }, { unique: true }),
    sessionsCol.createIndex({ token: 1 }, { unique: true }),
  ]);

  const count = await foundersCol.countDocuments();
  if (count === 0) {
    await foundersCol.insertMany(seedFounders.map((f) => ({ ...f })));
  }

  console.log(`Storage: MongoDB connected (database: ${dbName})`);
}

// ---------- Sessions ----------
export async function createSession(ttlMs) {
  const token = crypto.randomBytes(32).toString("hex");
  const now = Date.now();
  const session = { token, createdAt: now, expiresAt: now + ttlMs };

  if (mongoDb) {
    const col = mongoDb.collection("sessions");
    await col.deleteMany({ expiresAt: { $lte: now } });
    await col.insertOne({ ...session });
    return session;
  }

  const db = readJsonDb();
  db.sessions = db.sessions.filter((s) => s.expiresAt > now);
  db.sessions.push(session);
  writeJsonDb(db);
  return session;
}

export async function isValidSession(token) {
  if (!token) return false;
  const now = Date.now();

  if (mongoDb) {
    const col = mongoDb.collection("sessions");
    const doc = await col.findOne({ token, expiresAt: { $gt: now } });
    return Boolean(doc);
  }

  const db = readJsonDb();
  const active = db.sessions.filter((s) => s.expiresAt > now);
  if (active.length !== db.sessions.length) {
    db.sessions = active;
    writeJsonDb(db);
  }
  return active.some((s) => s.token === token);
}

export async function deleteSession(token) {
  if (!token) return;
  if (mongoDb) {
    await mongoDb.collection("sessions").deleteOne({ token });
    return;
  }
  const db = readJsonDb();
  db.sessions = db.sessions.filter((s) => s.token !== token);
  writeJsonDb(db);
}

// ---------- Founders ----------
export async function listFounders({ includeDrafts = false, category = "", search = "", featuredOnly = false } = {}) {
  let items;
  if (mongoDb) {
    const filter = {};
    if (!includeDrafts) filter.status = "published";
    if (featuredOnly) filter.featured = true;
    items = await mongoDb.collection("founders").find(filter, { projection: { _id: 0 } }).toArray();
  } else {
    const db = readJsonDb();
    items = db.founders;
    if (!includeDrafts) items = items.filter((f) => f.status === "published");
    if (featuredOnly) items = items.filter((f) => Boolean(f.featured));
  }

  if (category && category !== "All") {
    items = items.filter((f) => f.category.toLowerCase() === category.toLowerCase());
  }
  if (search) {
    const q = search.toLowerCase();
    items = items.filter((f) =>
      [f.title, f.founderName, f.company, f.category, f.summary, ...(f.tags || [])]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }

  return [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getFounderByIdOrSlug(idOrSlug) {
  if (mongoDb) {
    return mongoDb
      .collection("founders")
      .findOne({ $or: [{ id: idOrSlug }, { slug: idOrSlug }] }, { projection: { _id: 0 } });
  }
  const db = readJsonDb();
  return db.founders.find((f) => f.id === idOrSlug || f.slug === idOrSlug) || null;
}

export async function incrementFounderView(id) {
  if (mongoDb) {
    const res = await mongoDb
      .collection("founders")
      .findOneAndUpdate({ id }, { $inc: { views: 1 } }, { returnDocument: "after", projection: { _id: 0, views: 1 } });
    return res ? res.views : null;
  }
  const db = readJsonDb();
  const idx = db.founders.findIndex((f) => f.id === id);
  if (idx === -1) return null;
  db.founders[idx].views = (db.founders[idx].views || 0) + 1;
  writeJsonDb(db);
  return db.founders[idx].views;
}

export async function createFounder(payload) {
  const id = `fnd-${crypto.randomBytes(5).toString("hex")}`;
  const slugBase = makeSlug(`${payload.founderName}-${payload.company}`);
  const now = new Date().toISOString();

  if (mongoDb) {
    const col = mongoDb.collection("founders");
    const slugExists = await col.findOne({ slug: slugBase }, { projection: { _id: 1 } });
    const slug = slugExists ? `${slugBase}-${id.slice(-4)}` : slugBase;
    const doc = { ...payload, id, slug, views: 0, createdAt: now, updatedAt: now };
    await col.insertOne({ ...doc });
    return doc;
  }

  const db = readJsonDb();
  const slug = db.founders.some((f) => f.slug === slugBase) ? `${slugBase}-${id.slice(-4)}` : slugBase;
  const doc = { ...payload, id, slug, views: 0, createdAt: now, updatedAt: now };
  db.founders.unshift(doc);
  writeJsonDb(db);
  return doc;
}

export async function updateFounder(id, patch) {
  if (mongoDb) {
    const col = mongoDb.collection("founders");
    const existing = await col.findOne({ id }, { projection: { _id: 0 } });
    if (!existing) return null;
    const updated = { ...existing, ...patch, updatedAt: new Date().toISOString() };
    await col.updateOne({ id }, { $set: updated });
    return updated;
  }
  const db = readJsonDb();
  const idx = db.founders.findIndex((f) => f.id === id);
  if (idx === -1) return null;
  const updated = { ...db.founders[idx], ...patch, updatedAt: new Date().toISOString() };
  db.founders[idx] = updated;
  writeJsonDb(db);
  return updated;
}

export async function deleteFounder(id) {
  if (mongoDb) {
    const res = await mongoDb.collection("founders").deleteOne({ id });
    return res.deletedCount > 0;
  }
  const db = readJsonDb();
  const idx = db.founders.findIndex((f) => f.id === id);
  if (idx === -1) return false;
  db.founders.splice(idx, 1);
  writeJsonDb(db);
  return true;
}

// ---------- Subscribers ----------
export async function addSubscriber(email) {
  const sub = {
    id: `sub-${crypto.randomBytes(4).toString("hex")}`,
    email,
    createdAt: new Date().toISOString(),
  };

  if (mongoDb) {
    const col = mongoDb.collection("subscribers");
    const existing = await col.findOne({ email }, { projection: { _id: 0 } });
    if (existing) return { alreadySubscribed: true, subscriber: existing };
    await col.insertOne({ ...sub });
    return { alreadySubscribed: false, subscriber: sub };
  }

  const db = readJsonDb();
  const existing = db.subscribers.find((s) => s.email === email);
  if (existing) return { alreadySubscribed: true, subscriber: existing };
  db.subscribers.unshift(sub);
  writeJsonDb(db);
  return { alreadySubscribed: false, subscriber: sub };
}

export async function listSubscribers() {
  if (mongoDb) {
    return mongoDb
      .collection("subscribers")
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .toArray();
  }
  const db = readJsonDb();
  return db.subscribers;
}

// ---------- Marketing Leads ----------
export async function createLead(leadData) {
  const now = new Date().toISOString();
  const lead = {
    id: `lead-${crypto.randomBytes(5).toString("hex")}`,
    ...leadData,
    status: "new",
    notes: "",
    createdAt: now,
    updatedAt: now,
  };

  if (mongoDb) {
    await mongoDb.collection("leads").insertOne({ ...lead });
    return lead;
  }

  const db = readJsonDb();
  db.leads.unshift(lead);
  writeJsonDb(db);
  return lead;
}

export async function listLeads(statusFilter = "") {
  let items;
  if (mongoDb) {
    const filter = statusFilter && statusFilter !== "all" ? { status: statusFilter } : {};
    items = await mongoDb.collection("leads").find(filter, { projection: { _id: 0 } }).toArray();
  } else {
    const db = readJsonDb();
    items = db.leads || [];
    if (statusFilter && statusFilter !== "all") {
      items = items.filter((l) => l.status === statusFilter);
    }
  }
  return [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function updateLead(id, patch) {
  if (mongoDb) {
    const col = mongoDb.collection("leads");
    const existing = await col.findOne({ id }, { projection: { _id: 0 } });
    if (!existing) return null;
    const updated = { ...existing, ...patch, updatedAt: new Date().toISOString() };
    await col.updateOne({ id }, { $set: updated });
    return updated;
  }
  const db = readJsonDb();
  const idx = (db.leads || []).findIndex((l) => l.id === id);
  if (idx === -1) return null;
  const updated = { ...db.leads[idx], ...patch, updatedAt: new Date().toISOString() };
  db.leads[idx] = updated;
  writeJsonDb(db);
  return updated;
}

export async function deleteLead(id) {
  if (mongoDb) {
    const res = await mongoDb.collection("leads").deleteOne({ id });
    return res.deletedCount > 0;
  }
  const db = readJsonDb();
  const idx = (db.leads || []).findIndex((l) => l.id === id);
  if (idx === -1) return false;
  db.leads.splice(idx, 1);
  writeJsonDb(db);
  return true;
}
