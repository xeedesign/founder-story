import { useCallback, useEffect, useState } from "react";
import { cmsApi, type FounderPayload, type FounderStory, type Lead, type LeadStatus, type Subscriber } from "../api/cms";
import { Icon } from "./Icons";

const CATEGORIES = ["AI", "Startups", "Space Tech", "Agritech", "Fintech", "Climate", "Leadership", "Her Story"];

const emptyForm: FounderPayload = {
  title: "",
  founderName: "",
  founderRole: "Co-founder & CEO",
  company: "",
  location: "Bengaluru, India",
  fundingStage: "Seed",
  category: "Startups",
  videoUrl: "",
  thumbnailUrl: "",
  duration: "08:30",
  summary: "",
  keyTakeaways: [],
  tags: [],
  featured: false,
  status: "published",
};

export default function CmsAdmin() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<"videos" | "leads" | "subscribers">("videos");
  const [items, setItems] = useState<FounderStory[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FounderPayload>(emptyForm);
  const [takeawaysText, setTakeawaysText] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [fRes, lRes, sRes] = await Promise.all([
        cmsApi.listFounders({ includeDrafts: true }),
        cmsApi.listLeads(),
        cmsApi.listSubscribers(),
      ]);
      setItems(fRes.items);
      setLeads(lRes.items);
      setSubscribers(sRes.items);
    } catch (err) {
      setBanner({ type: "err", text: err instanceof Error ? err.message : "Failed to load CMS data." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cmsApi
      .checkAuth()
      .then((res) => {
        setAuthenticated(res.authenticated);
        if (res.authenticated) loadData();
      })
      .catch(() => setAuthenticated(false))
      .finally(() => setAuthChecked(true));
  }, [loadData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setAuthError(null);
    try {
      await cmsApi.login(password);
      setAuthenticated(true);
      setPassword("");
      await loadData();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await cmsApi.logout();
    setAuthenticated(false);
    setItems([]);
    setLeads([]);
    setSubscribers([]);
  };

  const handleLeadStatus = async (lead: Lead, status: LeadStatus) => {
    try {
      const res = await cmsApi.updateLead(lead.id, { status });
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? res.lead : l)));
    } catch (err) {
      setBanner({ type: "err", text: err instanceof Error ? err.message : "Could not update lead status." });
    }
  };

  const handleDeleteLead = async (lead: Lead) => {
    if (!window.confirm(`Delete lead from ${lead.name}?`)) return;
    try {
      await cmsApi.deleteLead(lead.id);
      setLeads((prev) => prev.filter((l) => l.id !== lead.id));
    } catch (err) {
      setBanner({ type: "err", text: err instanceof Error ? err.message : "Could not delete lead." });
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setTakeawaysText("");
    setTagsText("");
    setShowForm(true);
    setBanner(null);
  };

  const openEdit = (item: FounderStory) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      founderName: item.founderName,
      founderRole: item.founderRole,
      company: item.company,
      location: item.location,
      fundingStage: item.fundingStage,
      category: item.category,
      videoUrl: item.videoUrl,
      thumbnailUrl: item.thumbnailUrl,
      duration: item.duration,
      summary: item.summary,
      keyTakeaways: item.keyTakeaways,
      tags: item.tags,
      featured: item.featured,
      status: item.status,
    });
    setTakeawaysText((item.keyTakeaways || []).join("\n"));
    setTagsText((item.tags || []).join(", "));
    setShowForm(true);
    setBanner(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFileUpload = async (file: File, target: "video" | "thumb") => {
    if (target === "video") setUploadingVideo(true);
    else setUploadingThumb(true);
    setBanner(null);
    try {
      const res = await cmsApi.uploadMedia(file);
      if (target === "video") {
        setForm((prev) => ({ ...prev, videoUrl: res.url }));
      } else {
        setForm((prev) => ({ ...prev, thumbnailUrl: res.url }));
      }
      setBanner({ type: "ok", text: `Uploaded ${file.name} successfully.` });
    } catch (err) {
      setBanner({ type: "err", text: err instanceof Error ? err.message : "Upload failed." });
    } finally {
      if (target === "video") setUploadingVideo(false);
      else setUploadingThumb(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setBanner(null);

    const payload: FounderPayload = {
      ...form,
      keyTakeaways: takeawaysText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      tags: tagsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      if (editingId) {
        const res = await cmsApi.updateFounder(editingId, payload);
        setItems((prev) => prev.map((it) => (it.id === editingId ? res.item : it)));
        setBanner({ type: "ok", text: `Updated "${res.item.title}".` });
      } else {
        const res = await cmsApi.createFounder(payload);
        setItems((prev) => [res.item, ...prev]);
        setBanner({ type: "ok", text: `Published "${res.item.title}" to Founder Videos.` });
      }
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      setBanner({ type: "err", text: err instanceof Error ? err.message : "Could not save founder story." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: FounderStory) => {
    if (!window.confirm(`Delete "${item.title}" by ${item.founderName}?`)) return;
    try {
      await cmsApi.deleteFounder(item.id);
      setItems((prev) => prev.filter((it) => it.id !== item.id));
      setBanner({ type: "ok", text: `Deleted "${item.title}".` });
    } catch (err) {
      setBanner({ type: "err", text: err instanceof Error ? err.message : "Delete failed." });
    }
  };

  const toggleStatus = async (item: FounderStory) => {
    const nextStatus = item.status === "published" ? "draft" : "published";
    try {
      const res = await cmsApi.updateFounder(item.id, { status: nextStatus });
      setItems((prev) => prev.map((it) => (it.id === item.id ? res.item : it)));
    } catch (err) {
      setBanner({ type: "err", text: err instanceof Error ? err.message : "Status update failed." });
    }
  };

  if (!authChecked) {
    return (
      <section className="mx-auto max-w-5xl px-6 pb-24 pt-36">
        <div className="h-48 animate-pulse rounded-3xl border border-zinc-200 bg-white" />
      </section>
    );
  }

  if (!authenticated) {
    return (
      <section className="mx-auto max-w-md px-6 pb-28 pt-36">
        <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-xl shadow-zinc-900/5">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-fuchsia-50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-fuchsia-700">
              CMS Studio
            </span>
            <a href="#" className="text-xs font-medium text-zinc-500 hover:text-zinc-900">
              ← Back to site
            </a>
          </div>

          <h1 className="mt-5 font-display text-3xl font-semibold text-zinc-900">
            Founder Story CMS
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Sign in to add founder videos, edit startup details, and manage published stories.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Admin Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter CMS password"
                className="mt-1.5 h-12 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-zinc-900 outline-none transition focus:border-fuchsia-400 focus:bg-white"
              />
            </div>

            {authError && (
              <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">{authError}</p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-white transition hover:bg-fuchsia-700 disabled:opacity-60"
            >
              {loggingIn ? "Signing in..." : "Sign in to CMS"}
            </button>
          </form>

          <p className="mt-5 rounded-xl bg-zinc-50 p-3 text-xs text-zinc-500">
            Default local password: <code className="font-semibold text-zinc-800">founder2026</code> (override with{" "}
            <code>CMS_ADMIN_PASSWORD</code> env var).
          </p>
        </div>
      </section>
    );
  }

  const publishedCount = items.filter((i) => i.status === "published").length;
  const totalViews = items.reduce((acc, i) => acc + (i.views || 0), 0);

  return (
    <section className="mx-auto max-w-7xl px-6 pb-28 pt-32">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-fuchsia-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-fuchsia-700">
              CMS Studio
            </span>
            <a href="#" className="text-xs font-semibold text-zinc-500 hover:text-zinc-900">
              ← View Public Site
            </a>
          </div>
          <h1 className="mt-3 font-display text-3xl font-semibold text-zinc-900 sm:text-4xl">
            Founder Videos &amp; Details
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/20 transition hover:opacity-95"
          >
            + Add Founder Video
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-900"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Total Videos</p>
          <p className="mt-1 font-display text-2xl font-semibold text-zinc-900">{items.length}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Published</p>
          <p className="mt-1 font-display text-2xl font-semibold text-emerald-600">{publishedCount}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Total Views</p>
          <p className="mt-1 font-display text-2xl font-semibold text-zinc-900">{totalViews.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Marketing Leads</p>
          <p className="mt-1 font-display text-2xl font-semibold text-violet-600">{leads.length}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Subscribers</p>
          <p className="mt-1 font-display text-2xl font-semibold text-fuchsia-600">{subscribers.length}</p>
        </div>
      </div>

      {banner && (
        <div
          className={`mt-6 flex items-center justify-between rounded-2xl border px-4 py-3 text-sm ${
            banner.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <span>{banner.text}</span>
          <button type="button" onClick={() => setBanner(null)} className="ml-4 font-semibold opacity-70 hover:opacity-100">
            ×
          </button>
        </div>
      )}

      {/* Create / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="mt-8 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl shadow-zinc-900/5 sm:p-8"
        >
          <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
            <h2 className="font-display text-2xl font-semibold text-zinc-900">
              {editingId ? "Edit Founder Video" : "Add New Founder Video"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 hover:text-zinc-900"
            >
              <Icon name="close" className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Story Headline / Video Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. How we scaled India's fastest EV charging network"
                className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-sm text-zinc-900 outline-none focus:border-fuchsia-400 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Founder Name *
              </label>
              <input
                type="text"
                required
                value={form.founderName}
                onChange={(e) => setForm({ ...form, founderName: e.target.value })}
                placeholder="e.g. Ananya Sharma"
                className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-sm text-zinc-900 outline-none focus:border-fuchsia-400 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Founder Role
              </label>
              <input
                type="text"
                value={form.founderRole}
                onChange={(e) => setForm({ ...form, founderRole: e.target.value })}
                placeholder="Co-founder & CEO"
                className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-sm text-zinc-900 outline-none focus:border-fuchsia-400 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Company / Startup *
              </label>
              <input
                type="text"
                required
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                placeholder="e.g. VoltGrid"
                className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-sm text-zinc-900 outline-none focus:border-fuchsia-400 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Funding Stage
              </label>
              <input
                type="text"
                value={form.fundingStage}
                onChange={(e) => setForm({ ...form, fundingStage: e.target.value })}
                placeholder="e.g. Series A • $12M"
                className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-sm text-zinc-900 outline-none focus:border-fuchsia-400 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Location
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Bengaluru, India"
                className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-sm text-zinc-900 outline-none focus:border-fuchsia-400 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-900 outline-none focus:border-fuchsia-400 focus:bg-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Duration
                </label>
                <input
                  type="text"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  placeholder="12:40"
                  className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-900 outline-none focus:border-fuchsia-400 focus:bg-white"
                />
              </div>
            </div>

            {/* Video URL or Upload */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Founder Video (Paste YouTube / Vimeo / MP4 URL or Upload File) *
              </label>
              <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  required
                  value={form.videoUrl}
                  onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                  placeholder="https://youtube.com/watch?v=... or /uploads/video.mp4"
                  className="h-11 flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-sm text-zinc-900 outline-none focus:border-fuchsia-400 focus:bg-white"
                />
                <label className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-fuchsia-200 bg-fuchsia-50 px-4 text-xs font-semibold text-fuchsia-700 transition hover:bg-fuchsia-100">
                  {uploadingVideo ? "Uploading..." : "Upload Video File"}
                  <input
                    type="file"
                    accept="video/*"
                    disabled={uploadingVideo}
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileUpload(f, "video");
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Thumbnail URL or Upload */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Thumbnail Image (URL or Upload)
              </label>
              <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={form.thumbnailUrl}
                  onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/... or /uploads/thumb.jpg"
                  className="h-11 flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-sm text-zinc-900 outline-none focus:border-fuchsia-400 focus:bg-white"
                />
                <label className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100">
                  {uploadingThumb ? "Uploading..." : "Upload Thumbnail"}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingThumb}
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileUpload(f, "thumb");
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Founder Story Summary
              </label>
              <textarea
                rows={3}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                placeholder="Brief overview of the founder's journey, business model, and key insights..."
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-sm text-zinc-900 outline-none focus:border-fuchsia-400 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Key Takeaways (one per line)
              </label>
              <textarea
                rows={3}
                value={takeawaysText}
                onChange={(e) => setTakeawaysText(e.target.value)}
                placeholder={"Unit economics improved 2x in year two\nBuilt distribution before raising Series A"}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-sm text-zinc-900 outline-none focus:border-fuchsia-400 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="AI, SaaS, Bengaluru, Series A"
                className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-sm text-zinc-900 outline-none focus:border-fuchsia-400 focus:bg-white"
              />

              <div className="mt-4 flex flex-wrap items-center gap-6">
                <label className="flex items-center gap-2 text-sm text-zinc-700">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 accent-fuchsia-600"
                  />
                  Featured story
                </label>

                <label className="flex items-center gap-2 text-sm text-zinc-700">
                  <span>Status:</span>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value === "draft" ? "draft" : "published" })
                    }
                    className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </label>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3 border-t border-zinc-100 pt-5">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              className="rounded-xl border border-zinc-200 px-5 py-2.5 text-sm font-medium text-zinc-600 hover:text-zinc-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-fuchsia-700 disabled:opacity-60"
            >
              {saving ? "Saving..." : editingId ? "Save Changes" : "Create Founder Video"}
            </button>
          </div>
        </form>
      )}

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("videos")}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              tab === "videos"
                ? "border-fuchsia-600 text-fuchsia-700"
                : "border-transparent text-zinc-500 hover:text-zinc-900"
            }`}
          >
            Founder Videos ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("leads")}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              tab === "leads"
                ? "border-fuchsia-600 text-fuchsia-700"
                : "border-transparent text-zinc-500 hover:text-zinc-900"
            }`}
          >
            Marketing Leads ({leads.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("subscribers")}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              tab === "subscribers"
                ? "border-fuchsia-600 text-fuchsia-700"
                : "border-transparent text-zinc-500 hover:text-zinc-900"
            }`}
          >
            Newsletter Subscribers ({subscribers.length})
          </button>
        </div>

        <button
          type="button"
          onClick={loadData}
          className="mb-1 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-900"
        >
          Refresh
        </button>
      </div>

      {/* Content list */}
      {tab === "videos" ? (
        <div className="mt-6 space-y-4">
          {loading && <p className="text-sm text-zinc-500">Loading founder videos...</p>}
          {!loading && items.length === 0 && (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500">
              No founder videos yet. Click <strong>+ Add Founder Video</strong> to create your first entry.
            </div>
          )}
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                <div className="h-20 w-32 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500">
                  {item.thumbnailUrl && (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.founderName}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold ${
                        item.status === "published"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {item.status}
                    </span>
                    <span className="rounded-full bg-fuchsia-50 px-2.5 py-0.5 font-semibold text-fuchsia-700">
                      {item.category}
                    </span>
                    <span className="text-zinc-400">{item.duration}</span>
                    <span className="text-zinc-400">• {item.views} views</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-zinc-900">
                    {item.title}
                  </h3>
                  <p className="text-sm text-zinc-500">
                    <strong className="text-zinc-700">{item.founderName}</strong> ({item.founderRole}) •{" "}
                    {item.company} • {item.fundingStage}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleStatus(item)}
                  className="rounded-xl border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-900"
                >
                  {item.status === "published" ? "Move to Draft" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="rounded-xl border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-700 transition hover:border-fuchsia-300 hover:text-fuchsia-700"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : tab === "leads" ? (
        <div className="mt-6 space-y-4">
          <div className="rounded-2xl border border-violet-200/80 bg-violet-50/60 p-4 text-xs text-violet-900">
            <strong>External Website Lead Endpoint:</strong>{" "}
            <code className="rounded bg-white px-2 py-0.5 font-semibold text-violet-700">
              POST {window.location.origin}/api/leads
            </code>{" "}
            (or your deployed API URL + <code>/api/leads</code>). Any submission from{" "}
            <strong>zolvex-landing</strong> or another external site appears here automatically.
          </div>

          {leads.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500">
              No marketing leads yet. When someone submits the form on <strong>zolvex-landing</strong>, their details will appear here.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="px-4 py-3">Lead</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Service</th>
                    <th className="px-4 py-3">Source</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Submitted</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {leads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-zinc-50/70">
                      <td className="px-4 py-3 font-semibold text-zinc-900">{lead.name}</td>
                      <td className="px-4 py-3 text-zinc-600">
                        {lead.email && <div>{lead.email}</div>}
                        {lead.phone && <div className="text-xs text-zinc-500">{lead.phone}</div>}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-fuchsia-50 px-2.5 py-0.5 text-xs font-semibold text-fuchsia-700">
                          {lead.service || "General"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-500">
                        <div className="font-medium text-zinc-700">{lead.sourceSite}</div>
                        {lead.sourceUrl && (
                          <div className="max-w-[200px] truncate" title={lead.sourceUrl}>
                            {lead.sourceUrl}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={lead.status}
                          onChange={(e) => handleLeadStatus(lead, e.target.value as LeadStatus)}
                          className="rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1 text-xs font-semibold text-zinc-700"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="qualified">Qualified</option>
                          <option value="closed">Closed</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-500">
                        {new Date(lead.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteLead(lead)}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-200 bg-white">
          {subscribers.length === 0 ? (
            <p className="p-8 text-center text-sm text-zinc-500">No newsletter subscribers yet.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Subscribed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {subscribers.map((s) => (
                  <tr key={s.id}>
                    <td className="px-5 py-3 font-medium text-zinc-900">{s.email}</td>
                    <td className="px-5 py-3 text-zinc-500">
                      {new Date(s.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </section>
  );
}
