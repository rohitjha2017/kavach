import React, { useMemo, useState } from "react";

/* ---------- Constants ---------- */

const CATEGORIES = ["Theft", "Robbery", "Assault", "Fraud", "Burglary", "Vandalism", "Cyber crime"];
const PRIORITIES = ["Low", "Medium", "High", "Critical"];
const STATUSES = ["Reported", "Under review", "Verified", "Linked to case", "Closed"];

const PRIORITY_STYLE = {
  Low: "text-zinc-300 bg-zinc-800/60 border-zinc-700",
  Medium: "text-sky-300 bg-sky-500/10 border-sky-500/30",
  High: "text-amber-300 bg-amber-500/10 border-amber-500/30",
  Critical: "text-red-300 bg-red-500/10 border-red-500/30",
};

const STATUS_STYLE = {
  Reported: "text-zinc-300 bg-zinc-800/60 border-zinc-700",
  "Under review": "text-amber-300 bg-amber-500/10 border-amber-500/30",
  Verified: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
  "Linked to case": "text-violet-300 bg-violet-500/10 border-violet-500/30",
  Closed: "text-zinc-500 bg-zinc-900 border-zinc-800",
};

const VERIFY_STYLE = {
  Pending: "text-zinc-400 bg-zinc-800/60 border-zinc-700",
  Verified: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
  Rejected: "text-red-300 bg-red-500/10 border-red-500/30",
};

const inputClass =
  "w-full h-10 rounded-[10px] bg-[#141416] border border-[#222226] px-3 text-sm text-[#f4f4f5] placeholder:text-[#52525b] outline-none transition-colors focus:border-[#3f3f46] focus:bg-[#151517]";
const selectClass =
  "w-full h-10 rounded-[10px] bg-[#141416] border border-[#222226] px-3 text-sm text-[#f4f4f5] outline-none focus:border-[#3f3f46]";
const labelClass = "text-[11px] uppercase tracking-[0.12em] text-[#71717a]";
const panelClass = "rounded-xl border border-[#222226] bg-[#0f0f11]";
const btnPrimary =
  "h-10 px-4 rounded-[10px] bg-[#f4f4f5] text-[#0b0b0c] text-sm font-semibold hover:bg-white transition-colors";
const btnGhost =
  "h-9 px-3 rounded-[10px] border border-[#222226] bg-[#141416] text-xs font-medium text-[#d4d4d8] hover:border-[#3f3f46] hover:text-white transition-colors";

/* ---------- Dummy data ---------- */

const SEED_INCIDENTS = [
  {
    id: "INC-24-1193",
    title: "Armed robbery at jewellery shop",
    category: "Robbery",
    priority: "Critical",
    status: "Under review",
    verification: "Pending",
    location: "Gariahat Road, Kolkata South",
    occurredAt: "2026-12-27 22:10",
    reportedAt: "2026-12-27 22:28",
    reportedBy: "Constable R. Das",
    persons: "2 unidentified suspects, 1 victim (shop owner)",
    description:
      "Two masked men entered the shop during closing time and threatened staff with a firearm. Cash and gold items were taken. Suspects fled on a black motorcycle towards Ballygunge.",
    evidence: [
      { name: "CCTV_0142.mp4", kind: "Video" },
      { name: "shop_entry_photo.jpg", kind: "Photo" },
      { name: "victim_statement.pdf", kind: "Document" },
    ],
    linkedCase: null,
  },
  {
    id: "INC-24-1192",
    title: "Two-wheeler snatching",
    category: "Theft",
    priority: "High",
    status: "Reported",
    verification: "Pending",
    location: "Lake Market, Kolkata South",
    occurredAt: "2026-12-27 19:45",
    reportedAt: "2026-12-27 20:05",
    reportedBy: "Sub-Inspector A. Sen",
    persons: "1 suspect (described as tall, helmet worn)",
    description: "Complainant reports a mobile phone snatched from a scooter at a signal. Suspect escaped on foot.",
    evidence: [{ name: "complaint_form.pdf", kind: "Document" }],
    linkedCase: null,
  },
  {
    id: "INC-24-1190",
    title: "Domestic assault reported",
    category: "Assault",
    priority: "High",
    status: "Linked to case",
    verification: "Verified",
    location: "Tollygunge, Kolkata South",
    occurredAt: "2026-12-26 23:30",
    reportedAt: "2026-12-27 01:15",
    reportedBy: "Head Constable M. Roy",
    persons: "1 accused (spouse), 1 victim, 2 witnesses",
    description: "Victim reports physical assault by spouse. Medical report attached. Witness statements recorded.",
    evidence: [
      { name: "medical_report.pdf", kind: "Document" },
      { name: "witness_statement_1.pdf", kind: "Statement" },
      { name: "witness_statement_2.pdf", kind: "Statement" },
    ],
    linkedCase: "CASE-24-0817",
  },
  {
    id: "INC-24-1187",
    title: "UPI fraud complaint",
    category: "Fraud",
    priority: "Medium",
    status: "Linked to case",
    verification: "Verified",
    location: "Online / Kolkata North",
    occurredAt: "2026-12-24 11:20",
    reportedAt: "2026-12-25 09:00",
    reportedBy: "Constable S. Paul",
    persons: "Unknown account holder, 1 complainant",
    description: "Complainant transferred money after a fake call. Transaction IDs and screenshots provided.",
    evidence: [
      { name: "transaction_screenshots.zip", kind: "Document" },
      { name: "call_log.png", kind: "Photo" },
    ],
    linkedCase: "CASE-24-0802",
  },
  {
    id: "INC-24-1181",
    title: "Overnight shop break-in",
    category: "Burglary",
    priority: "Medium",
    status: "Closed",
    verification: "Verified",
    location: "Ballygunge Phari, Kolkata South",
    occurredAt: "2026-12-20 03:00",
    reportedAt: "2026-12-20 07:40",
    reportedBy: "Constable R. Das",
    persons: "Unknown",
    description: "Shutter forced open. Cash drawer emptied. Recovered CCTV footage did not show a clear face.",
    evidence: [{ name: "shutter_damage.jpg", kind: "Photo" }],
    linkedCase: null,
  },
  {
    id: "INC-24-1176",
    title: "Defaced bus shelter",
    category: "Vandalism",
    priority: "Low",
    status: "Closed",
    verification: "Rejected",
    location: "Park Circus, Kolkata North",
    occurredAt: "2026-12-15 16:00",
    reportedAt: "2026-12-15 17:30",
    reportedBy: "Constable P. Ghosh",
    persons: "Unknown",
    description: "Reported graffiti on a bus shelter. Report rejected after review: no damage beyond paint, handled by municipal office.",
    evidence: [],
    linkedCase: null,
  },
];

/* ---------- Small helpers ---------- */

const Badge = ({ children, className = "" }) => (
  <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${className}`}>
    {children}
  </span>
);

const kindFromFile = (file) => {
  if (file.type.startsWith("image/")) return "Photo";
  if (file.type.startsWith("video/")) return "Video";
  return "Document";
};

const nowStamp = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/* ---------- Register incident modal ---------- */

function RegisterIncidentModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    title: "",
    category: CATEGORIES[0],
    priority: "Medium",
    occurredAt: "",
    location: "",
    reportedBy: "",
    persons: "",
    description: "",
  });
  const [error, setError] = useState("");

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const required = ["title", "occurredAt", "location", "reportedBy", "description"];
    if (required.some((k) => !form[k].trim())) {
      setError("Fill in all required fields.");
      return;
    }
    onSubmit({ ...form, occurredAt: form.occurredAt.replace("T", " ") });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        noValidate
        className={`${panelClass} w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.8)]`}
      >
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-[#fafafa]">Register incident</h2>
            <p className="text-sm text-[#71717a] mt-1">Record a newly reported crime or event. It will be marked for verification.</p>
          </div>
          <button type="button" onClick={onClose} className={btnGhost} aria-label="Close">Close</button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 md:col-span-2">
            <label className={labelClass} htmlFor="title">Incident title *</label>
            <input id="title" className={inputClass} value={form.title} onChange={update("title")} placeholder="e.g. Shop theft reported" />
          </div>

          <div className="space-y-2">
            <label className={labelClass} htmlFor="category">Category</label>
            <select id="category" className={selectClass} value={form.category} onChange={update("category")}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div className="space-y-2">
            <label className={labelClass} htmlFor="priority">Priority</label>
            <select id="priority" className={selectClass} value={form.priority} onChange={update("priority")}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>

          <div className="space-y-2">
            <label className={labelClass} htmlFor="occurredAt">When it happened *</label>
            <input id="occurredAt" type="datetime-local" className={inputClass} value={form.occurredAt} onChange={update("occurredAt")} />
          </div>

          <div className="space-y-2">
            <label className={labelClass} htmlFor="location">Where *</label>
            <input id="location" className={inputClass} value={form.location} onChange={update("location")} placeholder="Street, area, station" />
          </div>

          <div className="space-y-2">
            <label className={labelClass} htmlFor="reportedBy">Reported by *</label>
            <input id="reportedBy" className={inputClass} value={form.reportedBy} onChange={update("reportedBy")} placeholder="Officer name / complainant" />
          </div>

          <div className="space-y-2">
            <label className={labelClass} htmlFor="persons">People involved</label>
            <input id="persons" className={inputClass} value={form.persons} onChange={update("persons")} placeholder="Suspects, victims, witnesses" />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className={labelClass} htmlFor="description">What happened *</label>
            <textarea
              id="description"
              rows={4}
              value={form.description}
              onChange={update("description")}
              placeholder="Describe the event in detail"
              className="w-full rounded-[10px] bg-[#141416] border border-[#222226] px-3 py-2 text-sm text-[#f4f4f5] placeholder:text-[#52525b] outline-none focus:border-[#3f3f46]"
            />
          </div>
        </div>

        {error && <p role="alert" className="text-sm text-[#f87171] mt-4">{error}</p>}

        <div className="flex justify-end gap-3 mt-6">
          <button type="button" onClick={onClose} className={btnGhost}>Cancel</button>
          <button type="submit" className={btnPrimary}>Register incident</button>
        </div>
      </form>
    </div>
  );
}

/* ---------- Detail panel ---------- */

function IncidentDetail({ incident, onUpdate, onCreateCase, onUnlinkCase }) {
  const handleFiles = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const added = files.map((f) => ({ name: f.name, kind: kindFromFile(f) }));
    onUpdate({ evidence: [...incident.evidence, ...added] });
    e.target.value = "";
  };

  const verify = () =>
    onUpdate({
      verification: "Verified",
      status: incident.status === "Reported" || incident.status === "Under review" ? "Verified" : incident.status,
    });

  const reject = () => onUpdate({ verification: "Rejected", status: "Closed" });

  return (
    <div className={`${panelClass} p-5 space-y-6`}>
      {/* Header */}
      <div>
        <p className="font-mono text-xs text-[#71717a]">{incident.id}</p>
        <h2 className="text-lg font-semibold text-[#fafafa] mt-1">{incident.title}</h2>
        <div className="flex flex-wrap gap-2 mt-3">
          <Badge className={PRIORITY_STYLE[incident.priority]}>{incident.priority}</Badge>
          <Badge className={STATUS_STYLE[incident.status]}>{incident.status}</Badge>
          <Badge className={VERIFY_STYLE[incident.verification]}>{incident.verification}</Badge>
        </div>
      </div>

      {/* Facts */}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        <div><dt className={labelClass}>Category</dt><dd className="text-[#f4f4f5] mt-1">{incident.category}</dd></div>
        <div><dt className={labelClass}>Occurred</dt><dd className="text-[#f4f4f5] mt-1">{incident.occurredAt}</dd></div>
        <div><dt className={labelClass}>Location</dt><dd className="text-[#f4f4f5] mt-1">{incident.location}</dd></div>
        <div><dt className={labelClass}>Reported</dt><dd className="text-[#f4f4f5] mt-1">{incident.reportedAt}</dd></div>
        <div><dt className={labelClass}>Reported by</dt><dd className="text-[#f4f4f5] mt-1">{incident.reportedBy}</dd></div>
        <div><dt className={labelClass}>People involved</dt><dd className="text-[#f4f4f5] mt-1">{incident.persons}</dd></div>
      </dl>

      <div>
        <p className={labelClass}>What happened</p>
        <p className="text-sm text-[#d4d4d8] leading-relaxed mt-2">{incident.description}</p>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <label className={labelClass} htmlFor="detail-priority">Priority</label>
          <select id="detail-priority" className={selectClass} value={incident.priority} onChange={(e) => onUpdate({ priority: e.target.value })}>
            {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label className={labelClass} htmlFor="detail-status">Status</label>
          <select id="detail-status" className={selectClass} value={incident.status} onChange={(e) => onUpdate({ status: e.target.value })}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Verification */}
      <div className="space-y-2">
        <p className={labelClass}>Verification</p>
        <div className="flex gap-2">
          <button onClick={verify} disabled={incident.verification === "Verified"} className={`${btnGhost} disabled:opacity-40`}>
            Verify report
          </button>
          <button onClick={reject} disabled={incident.verification === "Rejected"} className={`${btnGhost} disabled:opacity-40`}>
            Reject report
          </button>
        </div>
      </div>

      {/* Evidence */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className={labelClass}>Evidence ({incident.evidence.length})</p>
          <label className={`${btnGhost} cursor-pointer`}>
            Add files
            <input type="file" multiple className="hidden" onChange={handleFiles} />
          </label>
        </div>
        {incident.evidence.length === 0 ? (
          <p className="text-sm text-[#52525b] border border-dashed border-[#222226] rounded-[10px] p-4 text-center">
            No evidence attached yet
          </p>
        ) : (
          <ul className="space-y-2">
            {incident.evidence.map((ev, idx) => (
              <li key={`${ev.name}-${idx}`} className="flex items-center justify-between rounded-[10px] border border-[#222226] bg-[#141416] px-3 py-2">
                <span className="text-sm text-[#e4e4e7] truncate">{ev.name}</span>
                <Badge className="text-[#a1a1aa] bg-zinc-800/60 border-zinc-700 ml-3">{ev.kind}</Badge>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Case linking */}
      <div className="space-y-2">
        <p className={labelClass}>Linked case</p>
        {incident.linkedCase ? (
          <div className="flex items-center justify-between rounded-[10px] border border-violet-500/30 bg-violet-500/10 px-3 py-2">
            <span className="text-sm text-violet-200 font-mono">{incident.linkedCase}</span>
            <button onClick={onUnlinkCase} className={btnGhost}>Unlink</button>
          </div>
        ) : (
          <button onClick={onCreateCase} className={`${btnPrimary} w-full`}>Create formal case</button>
        )}
      </div>
    </div>
  );
}

/* ---------- Main page ---------- */

export default function Incidents() {
  const [incidents, setIncidents] = useState(SEED_INCIDENTS);
  const [selectedId, setSelectedId] = useState(SEED_INCIDENTS[0].id);
  const [showRegister, setShowRegister] = useState(false);
  const [filters, setFilters] = useState({ q: "", status: "All", priority: "All", category: "All" });

  const setFilter = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value }));

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return incidents.filter((i) => {
      const matchesText =
        !q || [i.id, i.title, i.location, i.reportedBy].some((v) => v.toLowerCase().includes(q));
      return (
        matchesText &&
        (filters.status === "All" || i.status === filters.status) &&
        (filters.priority === "All" || i.priority === filters.priority) &&
        (filters.category === "All" || i.category === filters.category)
      );
    });
  }, [incidents, filters]);

  const selected = incidents.find((i) => i.id === selectedId) || null;

  const updateIncident = (id, patch) =>
    setIncidents((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const addIncident = (data) => {
    const id = `INC-24-${1200 + incidents.length}`;
    const newIncident = {
      id,
      title: data.title.trim(),
      category: data.category,
      priority: data.priority,
      status: "Reported",
      verification: "Pending",
      location: data.location.trim(),
      occurredAt: data.occurredAt,
      reportedAt: nowStamp(),
      reportedBy: data.reportedBy.trim(),
      persons: data.persons.trim() || "Not specified",
      description: data.description.trim(),
      evidence: [],
      linkedCase: null,
    };
    setIncidents((list) => [newIncident, ...list]);
    setSelectedId(id);
    setShowRegister(false);
  };

  const createCase = () => {
    if (!selected) return;
    const caseId = `CASE-24-${800 + incidents.length}`;
    updateIncident(selected.id, { linkedCase: caseId, status: "Linked to case" });
  };

  const unlinkCase = () => {
    if (!selected) return;
    updateIncident(selected.id, {
      linkedCase: null,
      status: selected.verification === "Verified" ? "Verified" : "Under review",
    });
  };

  const stats = {
    total: incidents.length,
    open: incidents.filter((i) => i.status !== "Closed").length,
    critical: incidents.filter((i) => i.priority === "Critical" && i.status !== "Closed").length,
    pending: incidents.filter((i) => i.verification === "Pending").length,
  };

  return (
    <div className="px-6 py-8 md:px-10 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={labelClass}>Operations</p>
          <h1 className="text-3xl font-bold text-white mt-1">Incidents</h1>
          <p className="text-sm text-[#71717a] mt-1.5">Record, verify and track reported criminal activity and police events.</p>
        </div>
        <button onClick={() => setShowRegister(true)} className={btnPrimary}>Register incident</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total incidents", value: stats.total },
          { label: "Open", value: stats.open },
          { label: "Critical (open)", value: stats.critical, accent: "text-red-300" },
          { label: "Awaiting verification", value: stats.pending, accent: "text-amber-300" },
        ].map((s) => (
          <div key={s.label} className={`${panelClass} p-4`}>
            <p className={labelClass}>{s.label}</p>
            <p className={`text-2xl font-semibold mt-2 ${s.accent || "text-white"}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className={`${panelClass} p-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5`}>
        <input
          className={`${inputClass} xl:col-span-2`}
          placeholder="Search by ID, title, location, or officer"
          value={filters.q}
          onChange={setFilter("q")}
          aria-label="Search incidents"
        />
        <select className={selectClass} value={filters.status} onChange={setFilter("status")} aria-label="Filter by status">
          <option value="All">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className={selectClass} value={filters.priority} onChange={setFilter("priority")} aria-label="Filter by priority">
          <option value="All">All priorities</option>
          {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>
        <select className={selectClass} value={filters.category} onChange={setFilter("category")} aria-label="Filter by category">
          <option value="All">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* List + detail */}
      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <div className={`${panelClass} overflow-hidden`}>
          <div className="hidden md:grid grid-cols-[1.2fr_2fr_1fr_1fr] gap-4 px-5 py-3 border-b border-[#1f1f23]">
            <span className={labelClass}>Incident</span>
            <span className={labelClass}>Details</span>
            <span className={labelClass}>Priority</span>
            <span className={labelClass}>Status</span>
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm text-[#52525b] text-center py-12">No incidents match these filters.</p>
          ) : (
            <ul>
              {filtered.map((i) => (
                <li key={i.id}>
                  <button
                    onClick={() => setSelectedId(i.id)}
                    className={`w-full text-left grid gap-2 md:grid-cols-[1.2fr_2fr_1fr_1fr] md:gap-4 px-5 py-4 border-b border-[#1a1a1d] transition-colors hover:bg-[#141416] ${
                      selectedId === i.id ? "bg-[#141416]" : ""
                    }`}
                  >
                    <div>
                      <p className="font-mono text-xs text-[#71717a]">{i.id}</p>
                      <p className="text-sm font-medium text-[#f4f4f5] mt-0.5">{i.title}</p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-[#d4d4d8]">{i.category}</p>
                      <p className="text-xs text-[#71717a] truncate">{i.location} · {i.occurredAt}</p>
                    </div>
                    <div><Badge className={PRIORITY_STYLE[i.priority]}>{i.priority}</Badge></div>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge className={STATUS_STYLE[i.status]}>{i.status}</Badge>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          {selected ? (
            <IncidentDetail
              incident={selected}
              onUpdate={(patch) => updateIncident(selected.id, patch)}
              onCreateCase={createCase}
              onUnlinkCase={unlinkCase}
            />
          ) : (
            <div className={`${panelClass} p-8 text-center text-sm text-[#52525b]`}>
              Select an incident to view details.
            </div>
          )}
        </div>
      </div>

      {showRegister && (
        <RegisterIncidentModal onClose={() => setShowRegister(false)} onSubmit={addIncident} />
      )}
    </div>
  );
}