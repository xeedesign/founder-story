import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import multer from "multer";
import { readDb, writeDb, makeSlug, UPLOADS_DIR } from "./store.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const DIST_DIR = path.join(ROOT_DIR, "dist");

const PORT = Number(process.env.PORT || 4000);
const ADMIN_PASSWORD = process.env.CMS_ADMIN_PASSWORD || "founder2026";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(UPLOADS_DIR));

// Multer storage for video & thumbnail uploads
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const base = makeSlug(path.basename(file.originalname || "media", ext)).slice(0, 32);
    cb(null, `${Date.now()}-${base}-${crypto.randomBytes(4).toString("hex")}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 250 * 1024 * 1024 }, // 250 MB max
  fileFilter: (_req, file, cb) => {
    const ok =
      file.mimetype.startsWith("video/") ||
      file.mimetype.startsWith("image/");
    if (!ok) {
      cb(new Error("Only video and image files are allowed."));
      return;
    }
    cb(null, true);
  },
});

function getToken(req) {
  const auth = req.headers.authorization || "";
  if (auth.startsWith("Bearer ")) return auth.slice(7).trim();
  return null;
}

function isValidSession(token) {
  if (!token) return false;
  const db = readDb();
  const now = Date.now();
  const active = db.sessions.filter((s) => s.expiresAt > now);
  if (active.length !== db.sessions.length) {
    db.sessions = active;
    writeDb(db);
  }
  return active.some((s) => s.token === token);
}

function requireAuth(req, res, next) {
  const token = getToken(req);
  if (!isValidSession(token)) {
    return res.status(401).json({ error: "Authentication required. Please sign in to the CMS." });
  }
  next();
}

function parseListField(val) {
  if (Array.isArray(val)) {
    return val.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof val === "string") {
    return val
      .split(/\r?\n|,/)
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "founder-story-cms", timestamp: new Date().toISOString() });
});

// Auth routes
app.post("/api/auth/login", (req, res) => {
  const { password } = req.body || {};
  if (!password || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Invalid CMS password." });
  }
  const db = readDb();
  const token = crypto.randomBytes(32).toString("hex");
  const now = Date.now();
  db.sessions = db.sessions.filter((s) => s.expiresAt > now);
  db.sessions.push({ token, createdAt: now, expiresAt: now + SESSION_TTL_MS });
  writeDb(db);
  res.json({ token, expiresAt: now + SESSION_TTL_MS });
});

app.post("/api/auth/logout", (req, res) => {
  const token = getToken(req);
  if (token) {
    const db = readDb();
    db.sessions = db.sessions.filter((s) => s.token !== token);
    writeDb(db);
  }
  res.json({ ok: true });
});

app.get("/api/auth/me", (req, res) => {
  const token = getToken(req);
  res.json({ authenticated: isValidSession(token) });
});

// Media upload route (video or thumbnail image)
app.post("/api/upload", requireAuth, upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded." });
  }
  res.status(201).json({
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename,
    originalName: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size,
  });
});

// List founder video stories
app.get("/api/founders", (req, res) => {
  const db = readDb();
  const includeDrafts = req.query.includeDrafts === "1" && isValidSession(getToken(req));
  const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
  const search = typeof req.query.search === "string" ? req.query.search.trim().toLowerCase() : "";
  const featuredOnly = req.query.featured === "1";

  let items = db.founders;
  if (!includeDrafts) {
    items = items.filter((f) => f.status === "published");
  }
  if (category && category !== "All") {
    items = items.filter((f) => f.category.toLowerCase() === category.toLowerCase());
  }
  if (featuredOnly) {
    items = items.filter((f) => Boolean(f.featured));
  }
  if (search) {
    items = items.filter((f) =>
      [f.title, f.founderName, f.company, f.category, f.summary, ...(f.tags || [])]
        .join(" ")
        .toLowerCase()
        .includes(search)
    );
  }

  items = [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json({ items, total: items.length });
});

// Get single founder video story
app.get("/api/founders/:id", (req, res) => {
  const db = readDb();
  const item = db.founders.find((f) => f.id === req.params.id || f.slug === req.params.id);
  if (!item) {
    return res.status(404).json({ error: "Founder story not found." });
  }
  if (item.status !== "published" && !isValidSession(getToken(req))) {
    return res.status(404).json({ error: "Founder story not found." });
  }
  res.json({ item });
});

// Increment view count
app.post("/api/founders/:id/view", (req, res) => {
  const db = readDb();
  const idx = db.founders.findIndex((f) => f.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  db.founders[idx].views = (db.founders[idx].views || 0) + 1;
  writeDb(db);
  res.json({ views: db.founders[idx].views });
});

// Create founder video story
app.post("/api/founders", requireAuth, (req, res) => {
  const body = req.body || {};
  const title = String(body.title || "").trim();
  const founderName = String(body.founderName || "").trim();
  const company = String(body.company || "").trim();
  const videoUrl = String(body.videoUrl || "").trim();

  if (!title || !founderName || !company || !videoUrl) {
    return res.status(400).json({
      error: "title, founderName, company, and videoUrl are required.",
    });
  }

  const db = readDb();
  const now = new Date().toISOString();
  const id = `fnd-${crypto.randomBytes(5).toString("hex")}`;
  const slugBase = makeSlug(`${founderName}-${company}`);
  const slug = db.founders.some((f) => f.slug === slugBase) ? `${slugBase}-${id.slice(-4)}` : slugBase;

  const newItem = {
    id,
    slug,
    title,
    founderName,
    founderRole: String(body.founderRole || "Founder").trim(),
    company,
    location: String(body.location || "India").trim(),
    fundingStage: String(body.fundingStage || "Bootstrapped").trim(),
    category: String(body.category || "Startups").trim(),
    videoUrl,
    thumbnailUrl: String(body.thumbnailUrl || "").trim(),
    duration: String(body.duration || "05:00").trim(),
    summary: String(body.summary || "").trim(),
    keyTakeaways: parseListField(body.keyTakeaways),
    tags: parseListField(body.tags),
    featured: Boolean(body.featured),
    status: body.status === "draft" ? "draft" : "published",
    views: 0,
    createdAt: now,
    updatedAt: now,
  };

  db.founders.unshift(newItem);
  writeDb(db);
  res.status(201).json({ item: newItem });
});

// Update founder video story
app.put("/api/founders/:id", requireAuth, (req, res) => {
  const db = readDb();
  const idx = db.founders.findIndex((f) => f.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "Founder story not found." });
  }

  const existing = db.founders[idx];
  const body = req.body || {};

  const updated = {
    ...existing,
    title: body.title !== undefined ? String(body.title).trim() : existing.title,
    founderName: body.founderName !== undefined ? String(body.founderName).trim() : existing.founderName,
    founderRole: body.founderRole !== undefined ? String(body.founderRole).trim() : existing.founderRole,
    company: body.company !== undefined ? String(body.company).trim() : existing.company,
    location: body.location !== undefined ? String(body.location).trim() : existing.location,
    fundingStage: body.fundingStage !== undefined ? String(body.fundingStage).trim() : existing.fundingStage,
    category: body.category !== undefined ? String(body.category).trim() : existing.category,
    videoUrl: body.videoUrl !== undefined ? String(body.videoUrl).trim() : existing.videoUrl,
    thumbnailUrl: body.thumbnailUrl !== undefined ? String(body.thumbnailUrl).trim() : existing.thumbnailUrl,
    duration: body.duration !== undefined ? String(body.duration).trim() : existing.duration,
    summary: body.summary !== undefined ? String(body.summary).trim() : existing.summary,
    keyTakeaways: body.keyTakeaways !== undefined ? parseListField(body.keyTakeaways) : existing.keyTakeaways,
    tags: body.tags !== undefined ? parseListField(body.tags) : existing.tags,
    featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
    status: body.status === "draft" || body.status === "published" ? body.status : existing.status,
    updatedAt: new Date().toISOString(),
  };

  if (!updated.title || !updated.founderName || !updated.company || !updated.videoUrl) {
    return res.status(400).json({
      error: "title, founderName, company, and videoUrl cannot be empty.",
    });
  }

  db.founders[idx] = updated;
  writeDb(db);
  res.json({ item: updated });
});

// Delete founder video story
app.delete("/api/founders/:id", requireAuth, (req, res) => {
  const db = readDb();
  const idx = db.founders.findIndex((f) => f.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "Founder story not found." });
  }
  const [removed] = db.founders.splice(idx, 1);
  writeDb(db);
  res.json({ deleted: removed.id });
});

// Newsletter subscribers
app.post("/api/subscribers", (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  const db = readDb();
  if (db.subscribers.some((s) => s.email === email)) {
    return res.json({ ok: true, alreadySubscribed: true });
  }
  const sub = { id: `sub-${crypto.randomBytes(4).toString("hex")}`, email, createdAt: new Date().toISOString() };
  db.subscribers.unshift(sub);
  writeDb(db);
  res.status(201).json({ ok: true, subscriber: sub });
});

app.get("/api/subscribers", requireAuth, (_req, res) => {
  const db = readDb();
  res.json({ items: db.subscribers, total: db.subscribers.length });
});

// Marketing Leads (public capture from external landing pages like zolvex-landing)
const LEAD_STATUSES = ["new", "contacted", "qualified", "closed"];

app.post("/api/leads", (req, res) => {
  const body = req.body || {};
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  const service = String(body.service || "").trim();
  const track = String(body.track || "form_submit").trim();
  const sourceSite = String(body.sourceSite || "zolvex-landing").trim();
  const sourceUrl = String(body.sourceUrl || req.headers.origin || req.headers.referer || "").trim();

  if (!name) {
    return res.status(400).json({ error: "Name is required." });
  }
  const hasValidEmail = email !== "" && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  const hasValidPhone = phone !== "" && phone.replace(/\D/g, "").length >= 8;
  if (!hasValidEmail && !hasValidPhone) {
    return res.status(400).json({ error: "Please provide a valid business email or phone number." });
  }
  if (email && !hasValidEmail) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (phone && !hasValidPhone) {
    return res.status(400).json({ error: "Please enter a valid phone number." });
  }

  const db = readDb();
  const now = new Date().toISOString();
  const lead = {
    id: `lead-${crypto.randomBytes(5).toString("hex")}`,
    name,
    email,
    phone,
    service: service || "General Enquiry",
    track,
    sourceSite,
    sourceUrl,
    status: "new",
    notes: "",
    createdAt: now,
    updatedAt: now,
  };

  db.leads.unshift(lead);
  writeDb(db);
  res.status(201).json({ ok: true, lead });
});

app.get("/api/leads", requireAuth, (req, res) => {
  const db = readDb();
  const statusFilter = typeof req.query.status === "string" ? req.query.status.trim() : "";
  let items = db.leads || [];
  if (statusFilter && statusFilter !== "all") {
    items = items.filter((l) => l.status === statusFilter);
  }
  items = [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json({ items, total: items.length });
});

app.patch("/api/leads/:id", requireAuth, (req, res) => {
  const db = readDb();
  const idx = (db.leads || []).findIndex((l) => l.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "Lead not found." });
  }
  const existing = db.leads[idx];
  const body = req.body || {};
  const nextStatus = LEAD_STATUSES.includes(body.status) ? body.status : existing.status;
  const nextNotes = body.notes !== undefined ? String(body.notes) : existing.notes;

  db.leads[idx] = {
    ...existing,
    status: nextStatus,
    notes: nextNotes,
    updatedAt: new Date().toISOString(),
  };
  writeDb(db);
  res.json({ lead: db.leads[idx] });
});

app.delete("/api/leads/:id", requireAuth, (req, res) => {
  const db = readDb();
  const idx = (db.leads || []).findIndex((l) => l.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "Lead not found." });
  }
  const [removed] = db.leads.splice(idx, 1);
  writeDb(db);
  res.json({ deleted: removed.id });
});

// Multer & general error handler
app.use((err, _req, res, _next) => {
  res.status(400).json({ error: err?.message || "Bad request" });
});

// Serve built frontend in production if dist exists
if (fs.existsSync(path.join(DIST_DIR, "index.html"))) {
  app.use(express.static(DIST_DIR));
  app.get(/^(?!\/api|\/uploads).*/, (_req, res) => {
    res.sendFile(path.join(DIST_DIR, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`Founder Story CMS server running on http://localhost:${PORT}`);
});
