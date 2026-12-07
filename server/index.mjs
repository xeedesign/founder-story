import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import multer from "multer";
import {
  UPLOADS_DIR,
  makeSlug,
  initStore,
  getStorageMode,
  createSession,
  isValidSession,
  deleteSession,
  listFounders,
  getFounderByIdOrSlug,
  incrementFounderView,
  createFounder,
  updateFounder,
  deleteFounder,
  addSubscriber,
  listSubscribers,
  createLead,
  listLeads,
  updateLead,
  deleteLead,
} from "./store.mjs";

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

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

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
  limits: { fileSize: 250 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = file.mimetype.startsWith("video/") || file.mimetype.startsWith("image/");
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

const requireAuth = wrap(async (req, res, next) => {
  const token = getToken(req);
  if (!(await isValidSession(token))) {
    return res.status(401).json({ error: "Authentication required. Please sign in to the CMS." });
  }
  next();
});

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
  res.json({
    ok: true,
    service: "founder-story-cms",
    storage: getStorageMode(),
    timestamp: new Date().toISOString(),
  });
});

// Auth routes
app.post(
  "/api/auth/login",
  wrap(async (req, res) => {
    const { password } = req.body || {};
    if (!password || password !== ADMIN_PASSWORD) {
      return res.status(401).json({ error: "Invalid CMS password." });
    }
    const session = await createSession(SESSION_TTL_MS);
    res.json({ token: session.token, expiresAt: session.expiresAt });
  })
);

app.post(
  "/api/auth/logout",
  wrap(async (req, res) => {
    await deleteSession(getToken(req));
    res.json({ ok: true });
  })
);

app.get(
  "/api/auth/me",
  wrap(async (req, res) => {
    const authenticated = await isValidSession(getToken(req));
    res.json({ authenticated });
  })
);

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
app.get(
  "/api/founders",
  wrap(async (req, res) => {
    const includeDrafts = req.query.includeDrafts === "1" && (await isValidSession(getToken(req)));
    const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const featuredOnly = req.query.featured === "1";

    const items = await listFounders({ includeDrafts, category, search, featuredOnly });
    res.json({ items, total: items.length });
  })
);

// Get single founder video story
app.get(
  "/api/founders/:id",
  wrap(async (req, res) => {
    const item = await getFounderByIdOrSlug(req.params.id);
    if (!item) {
      return res.status(404).json({ error: "Founder story not found." });
    }
    if (item.status !== "published" && !(await isValidSession(getToken(req)))) {
      return res.status(404).json({ error: "Founder story not found." });
    }
    res.json({ item });
  })
);

// Increment view count
app.post(
  "/api/founders/:id/view",
  wrap(async (req, res) => {
    const views = await incrementFounderView(req.params.id);
    if (views === null) return res.status(404).json({ error: "Not found" });
    res.json({ views });
  })
);

// Create founder video story
app.post(
  "/api/founders",
  requireAuth,
  wrap(async (req, res) => {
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

    const newItem = await createFounder({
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
    });

    res.status(201).json({ item: newItem });
  })
);

// Update founder video story
app.put(
  "/api/founders/:id",
  requireAuth,
  wrap(async (req, res) => {
    const existing = await getFounderByIdOrSlug(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: "Founder story not found." });
    }

    const body = req.body || {};
    const patch = {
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
    };

    if (!patch.title || !patch.founderName || !patch.company || !patch.videoUrl) {
      return res.status(400).json({
        error: "title, founderName, company, and videoUrl cannot be empty.",
      });
    }

    const updated = await updateFounder(existing.id, patch);
    res.json({ item: updated });
  })
);

// Delete founder video story
app.delete(
  "/api/founders/:id",
  requireAuth,
  wrap(async (req, res) => {
    const deleted = await deleteFounder(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Founder story not found." });
    }
    res.json({ deleted: req.params.id });
  })
);

// Newsletter subscribers
app.post(
  "/api/subscribers",
  wrap(async (req, res) => {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    const result = await addSubscriber(email);
    if (result.alreadySubscribed) {
      return res.json({ ok: true, alreadySubscribed: true });
    }
    res.status(201).json({ ok: true, subscriber: result.subscriber });
  })
);

app.get(
  "/api/subscribers",
  requireAuth,
  wrap(async (_req, res) => {
    const items = await listSubscribers();
    res.json({ items, total: items.length });
  })
);

// Marketing Leads (public capture from external landing pages like zolvex-landing)
const LEAD_STATUSES = ["new", "contacted", "qualified", "closed"];

app.post(
  "/api/leads",
  wrap(async (req, res) => {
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

    const lead = await createLead({
      name,
      email,
      phone,
      service: service || "General Enquiry",
      track,
      sourceSite,
      sourceUrl,
    });
    res.status(201).json({ ok: true, lead });
  })
);

app.get(
  "/api/leads",
  requireAuth,
  wrap(async (req, res) => {
    const statusFilter = typeof req.query.status === "string" ? req.query.status.trim() : "";
    const items = await listLeads(statusFilter);
    res.json({ items, total: items.length });
  })
);

app.patch(
  "/api/leads/:id",
  requireAuth,
  wrap(async (req, res) => {
    const body = req.body || {};
    const patch = {};
    if (LEAD_STATUSES.includes(body.status)) patch.status = body.status;
    if (body.notes !== undefined) patch.notes = String(body.notes);

    const updated = await updateLead(req.params.id, patch);
    if (!updated) {
      return res.status(404).json({ error: "Lead not found." });
    }
    res.json({ lead: updated });
  })
);

app.delete(
  "/api/leads/:id",
  requireAuth,
  wrap(async (req, res) => {
    const deleted = await deleteLead(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Lead not found." });
    }
    res.json({ deleted: req.params.id });
  })
);

// Error handler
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

initStore()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Founder Story CMS server running on http://localhost:${PORT} (${getStorageMode()})`);
    });
  })
  .catch((err) => {
    console.error("Failed to initialize storage:", err);
    process.exit(1);
  });
