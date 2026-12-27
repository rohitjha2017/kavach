import React, { useMemo, useState } from "react";

/* ---------- Constants ---------- */

const OFFICERS = [
  "Inspector R. Banerjee",
  "Sub-Inspector A. Sen",
  "Head Constable M. Roy",
  "Constable S. Paul",
  "Constable R. Das",
];
const TEAMS = ["Crime Branch – Team A", "Crime Branch – Team B", "Cyber Cell", "Local Station Unit"];
const CASE_STATUSES = ["Open", "Investigating", "Charge sheet filed", "In court", "Closed"];
const PRIORITIES = ["Low", "Medium", "High", "Critical"];
const PERSON_ROLES = ["Suspect", "Victim", "Witness"];
const EVIDENCE_TYPES = ["Photo", "Video", "Document", "Physical item", "Digital"];
const LEGAL_STATUSES = ["Filed", "Pending", "Missing"];
const CLOSURE_REASONS = ["Charge sheet filed", "Case resolved", "Referred to other unit", "Unfounded"];
const TABS = ["Overview", "People", "Evidence", "Tasks", "Findings", "Legal", "AI insights", "Audit", "Closure"];

const TODAY = "2026-12-27";
const CURRENT_OFFICER = "Officer Arjun Sen";

const STATUS_STYLE = {
  Open: "text-sky-300 bg-sky-500/10 border-sky-500/30",
  Investigating: "text-amber-300 bg-amber-500/10 border-amber-500/30",
  "Charge sheet filed": "text-violet-300 bg-violet-500/10 border-violet-500/30",
  "In court": "text-indigo-300 bg-indigo-500/10 border-indigo-500/30",
  Closed: "text-zinc-500 bg-zinc-900 border-zinc-800",
};
const PRIORITY_STYLE = {
  Low: "text-zinc-300 bg-zinc-800/60 border-zinc-700",
  Medium: "text-sky-300 bg-sky-500/10 border-sky-500/30",
  High: "text-amber-300 bg-amber-500/10 border-amber-500/30",
  Critical: "text-red-300 bg-red-500/10 border-red-500/30",
};
const LEGAL_STYLE = {
  Filed: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
  Pending: "text-amber-300 bg-amber-500/10 border-amber-500/30",
  Missing: "text-red-300 bg-red-500/10 border-red-500/30",
};

const inputClass =
  "w-full h-10 rounded-[10px] bg-[#141416] border border-[#222226] px-3 text-sm text-[#f4f4f5] placeholder:text-[#52525b] outline-none transition-colors focus:border-[#3f3f46] focus:bg-[#151517]";
const selectClass =
  "w-full h-10 rounded-[10px] bg-[#141416] border border-[#222226] px-3 text-sm text-[#f4f4f5] outline-none focus:border-[#3f3f46]";
const textareaClass =
  "w-full rounded-[10px] bg-[#141416] border border-[#222226] px-3 py-2 text-sm text-[#f4f4f5] placeholder:text-[#52525b] outline-none focus:border-[#3f3f46]";
const labelClass = "text-[11px] uppercase tracking-[0.12em] text-[#71717a]";
const panelClass = "rounded-xl border border-[#222226] bg-[#0f0f11]";
const btnPrimary =
  "h-10 px-4 rounded-[10px] bg-[#f4f4f5] text-[#0b0b0c] text-sm font-semibold hover:bg-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed";
const btnGhost =
  "h-9 px-3 rounded-[10px] border border-[#222226] bg-[#141416] text-xs font-medium text-[#d4d4d8] hover:border-[#3f3f46] hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

/* ---------- Dummy data ---------- */

const SEED_CASES = [
  {
    id: "CASE-24-0817",
    title: "Armed robbery at Gariahat Road jewellery shop",
    incidentId: "INC-24-1193",
    type: "Robbery",
    priority: "Critical",
    status: "Investigating",
    progress: 40,
    lead: "Inspector R. Banerjee",
    team: "Crime Branch – Team A",
    openedAt: "2026-12-27",
    dueAt: "2027-01-10",
    closedAt: null,
    closureReason: "",
    closureApproved: false,
    timeline: [
      { at: "2026-12-27 23:10", text: "Case opened from INC-24-1193" },
      { at: "2026-12-27 23:40", text: "CCTV seized from shop DVR" },
    ],
    people: [
      { id: "p1", name: "Unidentified suspect 1", role: "Suspect", notes: "Tall, black motorcycle" },
      { id: "p2", name: "Unidentified suspect 2", role: "Suspect", notes: "Helmet worn" },
      { id: "p3", name: "Mr. S. Dey (shop owner)", role: "Victim", notes: "Minor injury" },
      { id: "p4", name: "Shop assistant", role: "Witness", notes: "Statement recorded 23:10" },
    ],
    evidence: [
      {
        id: "e1", name: "CCTV_0142.mp4", type: "Video", custodian: "Sub-Inspector A. Sen",
        log: [{ at: "2026-12-27 23:40", to: "Sub-Inspector A. Sen", reason: "Seized from shop DVR" }],
      },
      {
        id: "e2", name: "Shop entry photo", type: "Photo", custodian: "Constable R. Das",
        log: [{ at: "2026-12-27 22:50", to: "Constable R. Das", reason: "Collected at scene" }],
      },
    ],
    tasks: [
      { id: "t1", title: "Obtain CCTV from nearby shops", assignee: "Constable R. Das", due: "2026-12-29", done: true },
      { id: "t2", title: "Trace motorcycle registration", assignee: "Sub-Inspector A. Sen", due: "2026-12-28", done: false },
      { id: "t3", title: "Record shop owner's full statement", assignee: "Head Constable M. Roy", due: "2026-12-30", done: false },
    ],
    findings: [
      { id: "f1", at: "2026-12-27 23:55", author: "Inspector R. Banerjee", text: "Modus operandi resembles two robberies in Ballygunge last month." },
    ],
    legal: [
      { id: "l1", name: "FIR copy", status: "Filed" },
      { id: "l2", name: "Medical report", status: "Pending" },
      { id: "l3", name: "Search warrant", status: "Missing" },
    ],
    insights: [
      { id: "i1", title: "Pattern match", detail: "Suspect description and getaway route match two prior robberies within 3 km.", confidence: 78 },
      { id: "i2", title: "Witness follow-up", detail: "Shop assistant may have seen the second suspect's face; a re-interview is suggested.", confidence: 64 },
    ],
    audit: [{ at: "2026-12-27 23:10", by: "Officer Arjun Sen", action: "Case created from INC-24-1193" }],
  },
  {
    id: "CASE-24-0825",
    title: "Domestic assault – Tollygunge",
    incidentId: "INC-24-1190",
    type: "Assault",
    priority: "High",
    status: "Investigating",
    progress: 55,
    lead: "Head Constable M. Roy",
    team: "Local Station Unit",
    openedAt: "2026-12-27",
    dueAt: "2027-01-05",
    closedAt: null,
    closureReason: "",
    closureApproved: false,
    timeline: [
      { at: "2026-12-27 01:20", text: "Case opened from INC-24-1190" },
      { at: "2026-12-27 09:00", text: "Medical examination completed" },
    ],
    people: [
      { id: "p5", name: "Accused (spouse)", role: "Suspect", notes: "Bail not yet decided" },
      { id: "p6", name: "Mrs. P. Ghosh", role: "Victim", notes: "Medical report attached" },
      { id: "p7", name: "Neighbour (Ms. R. Sen)", role: "Witness", notes: "Heard the incident" },
      { id: "p8", name: "Family friend", role: "Witness", notes: "Statement pending" },
    ],
    evidence: [
      {
        id: "e3", name: "medical_report.pdf", type: "Document", custodian: "Head Constable M. Roy",
        log: [{ at: "2026-12-27 09:00", to: "Head Constable M. Roy", reason: "Received from hospital" }],
      },
    ],
    tasks: [
      { id: "t4", title: "Record family friend's statement", assignee: "Constable S. Paul", due: "2026-12-28", done: false },
      { id: "t5", title: "Verify medical report with hospital", assignee: "Head Constable M. Roy", due: "2026-12-29", done: true },
    ],
    findings: [],
    legal: [
      { id: "l4", name: "FIR copy", status: "Filed" },
      { id: "l5", name: "Witness statements", status: "Pending" },
    ],
    insights: [
      { id: "i3", title: "Statement consistency", detail: "Victim's account is consistent with the medical report on timing and injuries.", confidence: 85 },
    ],
    audit: [{ at: "2026-12-27 01:20", by: "Officer Arjun Sen", action: "Case created from INC-24-1190" }],
  },
  {
    id: "CASE-24-0802",
    title: "UPI fraud – fake call scam",
    incidentId: "INC-24-1187",
    type: "Fraud",
    priority: "Medium",
    status: "Charge sheet filed",
    progress: 85,
    lead: "Constable S. Paul",
    team: "Cyber Cell",
    openedAt: "2026-12-25",
    dueAt: "2026-12-31",
    closedAt: null,
    closureReason: "",
    closureApproved: false,
    timeline: [
      { at: "2026-12-25 09:30", text: "Case opened from INC-24-1187" },
      { at: "2026-12-26 16:00", text: "Charge sheet drafted" },
    ],
    people: [
      { id: "p9", name: "Unknown account holder", role: "Suspect", notes: "Account frozen" },
      { id: "p10", name: "Complainant (Mr. A. Mitra)", role: "Victim", notes: "Lost ₹42,000" },
    ],
    evidence: [
      {
        id: "e4", name: "transaction_screenshots.zip", type: "Digital", custodian: "Constable S. Paul",
        log: [{ at: "2026-12-25 10:10", to: "Constable S. Paul", reason: "Received from complainant" }],
      },
    ],
    tasks: [
      { id: "t6", title: "Get bank freeze confirmation", assignee: "Constable S. Paul", due: "2026-12-26", done: true },
    ],
    findings: [
      { id: "f2", at: "2026-12-26 15:40", author: "Constable S. Paul", text: "Funds routed through two mule accounts; both are now frozen." },
    ],
    legal: [
      { id: "l6", name: "FIR copy", status: "Filed" },
      { id: "l7", name: "Charge sheet", status: "Filed" },
    ],
    insights: [
      { id: "i4", title: "Mule account link", detail: "Both receiving accounts were opened with the same phone number.", confidence: 91 },
    ],
    audit: [{ at: "2026-12-25 09:30", by: "Officer Arjun Sen", action: "Case created from INC-24-1187" }],
  },
  {
    id: "CASE-24-0790",
    title: "Fraud investigation – disputed transfers",
    incidentId: "INC-24-1158",
    type: "Fraud",
    priority: "Low",
    status: "In court",
    progress: 100,
    lead: "Inspector R. Banerjee",
    team: "Cyber Cell",
    openedAt: "2026-12-10",
    dueAt: "2027-01-20",
    closedAt: null,
    closureReason: "",
    closureApproved: false,
    timeline: [{ at: "2026-12-10 11:00", text: "Case opened" }],
    people: [{ id: "p11", name: "Defendant (Mr. K. Saha)", role: "Suspect", notes: "Disputes transfer records" }],
    evidence: [],
    tasks: [{ id: "t7", title: "Prepare defence response", assignee: "Inspector R. Banerjee", due: "2026-12-30", done: false }],
    findings: [{ id: "f3", at: "2026-12-15 14:00", author: "Inspector R. Banerjee", text: "Bank records confirm the disputed transfers." }],
    legal: [
      { id: "l8", name: "Charge sheet", status: "Filed" },
      { id: "l9", name: "Court order", status: "Missing" },
    ],
    insights: [],
    audit: [{ at: "2026-12-10 11:00", by: "Officer Arjun Sen", action: "Case created" }],
  },
];

/* ---------- Helpers ---------- */

const pad = (n) => String(n).padStart(2, "0");
const nowStamp = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const Badge = ({ children, className = "" }) => (
  <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${className}`}>
    {children}
  </span>
);

const Field = ({ label, children }) => (
  <div className="space-y-2">
    <p className={labelClass}>{label}</p>
    {children}
  </div>
);

/* ---------- Tabs ---------- */

function OverviewTab({ c, onUpdate }) {
  const setStatus = (status) =>
    onUpdate(
      {
        status,
        timeline: [{ at: nowStamp(), text: `Status changed to ${status}` }, ...c.timeline],
      },
      `Status changed to ${status}`
    );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Status">
          <select className={selectClass} value={c.status} onChange={(e) => setStatus(e.target.value)}>
            {CASE_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Priority">
          <select className={selectClass} value={c.priority} onChange={(e) => onUpdate({ priority: e.target.value }, `Priority set to ${e.target.value}`)}>
            {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </select>
        </Field>
        <Field label="Lead investigating officer">
          <select className={selectClass} value={c.lead} onChange={(e) => onUpdate({ lead: e.target.value }, `Lead officer changed to ${e.target.value}`)}>
            {OFFICERS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </Field>
        <Field label="Assigned team">
          <select className={selectClass} value={c.team} onChange={(e) => onUpdate({ team: e.target.value }, `Team assigned: ${e.target.value}`)}>
            {TEAMS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Opened">
          <p className="text-sm text-[#f4f4f5] h-10 flex items-center">{c.openedAt}</p>
        </Field>
        <Field label="Due date">
          <input type="date" className={inputClass} value={c.dueAt} onChange={(e) => onUpdate({ dueAt: e.target.value }, `Due date set to ${e.target.value}`)} />
        </Field>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className={labelClass}>Investigation progress</p>
          <p className="text-sm font-semibold text-white">{c.progress}%</p>
        </div>
        <input
          type="range" min="0" max="100" step="5" value={c.progress}
          onChange={(e) => onUpdate({ progress: Number(e.target.value) })}
          className="w-full accent-[#f4f4f5]"
          aria-label="Investigation progress"
        />
      </div>

      <div className="space-y-3">
        <p className={labelClass}>Timeline</p>
        {c.timeline.length === 0 ? (
          <p className="text-sm text-[#52525b]">No milestones yet.</p>
        ) : (
          <ol className="space-y-3 border-l border-[#222226] pl-4">
            {c.timeline.map((t, i) => (
              <li key={`${t.at}-${i}`} className="relative">
                <span className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-[#f4f4f5]" />
                <p className="text-xs text-[#71717a] font-mono">{t.at}</p>
                <p className="text-sm text-[#e4e4e7]">{t.text}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

function PeopleTab({ c, onUpdate }) {
  const [form, setForm] = useState({ name: "", role: "Witness", notes: "" });

  const add = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const person = { id: `p${Date.now()}`, name: form.name.trim(), role: form.role, notes: form.notes.trim() };
    onUpdate({ people: [...c.people, person] }, `${person.role} added: ${person.name}`);
    setForm({ name: "", role: "Witness", notes: "" });
  };

  const remove = (p) => onUpdate({ people: c.people.filter((x) => x.id !== p.id) }, `${p.role} removed: ${p.name}`);

  return (
    <div className="space-y-6">
      {PERSON_ROLES.map((role) => {
        const list = c.people.filter((p) => p.role === role);
        return (
          <div key={role} className="space-y-2">
            <p className={labelClass}>{role}s ({list.length})</p>
            {list.length === 0 ? (
              <p className="text-sm text-[#52525b]">None recorded.</p>
            ) : (
              list.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-[10px] border border-[#222226] bg-[#141416] px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-sm text-[#f4f4f5] truncate">{p.name}</p>
                    <p className="text-xs text-[#71717a] truncate">{p.notes || "No notes"}</p>
                  </div>
                  <button onClick={() => remove(p)} className={btnGhost}>Remove</button>
                </div>
              ))
            )}
          </div>
        );
      })}

      <form onSubmit={add} className="space-y-3 border-t border-[#1f1f23] pt-5">
        <p className={labelClass}>Add person</p>
        <div className="grid grid-cols-2 gap-3">
          <input className={inputClass} placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <select className={selectClass} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            {PERSON_ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
        <input className={inputClass} placeholder="Notes (description, contact, statement status)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        <button type="submit" className={btnPrimary}>Add person</button>
      </form>
    </div>
  );
}

function EvidenceTab({ c, onUpdate }) {
  const [form, setForm] = useState({ name: "", type: "Photo" });
  const [transfer, setTransfer] = useState({});

  const add = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const item = {
      id: `e${Date.now()}`,
      name: form.name.trim(),
      type: form.type,
      custodian: c.lead,
      log: [{ at: nowStamp(), to: c.lead, reason: "Collected" }],
    };
    onUpdate({ evidence: [...c.evidence, item] }, `Evidence added: ${item.name}`);
    setForm({ name: "", type: "Photo" });
  };

  const moveCustody = (ev) => {
    const t = transfer[ev.id] || {};
    if (!t.to || !t.reason || !t.reason.trim()) return;
    onUpdate(
      {
        evidence: c.evidence.map((x) =>
          x.id !== ev.id
            ? x
            : { ...x, custodian: t.to, log: [{ at: nowStamp(), to: t.to, reason: t.reason.trim() }, ...x.log] }
        ),
      },
      `Custody of ${ev.name} transferred to ${t.to}`
    );
    setTransfer((s) => ({ ...s, [ev.id]: { to: "", reason: "" } }));
  };

  return (
    <div className="space-y-6">
      {c.evidence.length === 0 ? (
        <p className="text-sm text-[#52525b] border border-dashed border-[#222226] rounded-[10px] p-4 text-center">No evidence registered yet</p>
      ) : (
        c.evidence.map((ev) => {
          const t = transfer[ev.id] || { to: "", reason: "" };
          return (
            <div key={ev.id} className="rounded-[10px] border border-[#222226] bg-[#141416] p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-[#f4f4f5] truncate">{ev.name}</p>
                <Badge className="text-[#a1a1aa] bg-zinc-800/60 border-zinc-700">{ev.type}</Badge>
              </div>
              <p className="text-xs text-[#71717a]">Custodian: <span className="text-[#e4e4e7]">{ev.custodian}</span></p>

              <div>
                <p className={`${labelClass} mb-1`}>Chain of custody</p>
                <ul className="space-y-1">
                  {ev.log.slice(0, 3).map((l, i) => (
                    <li key={i} className="text-xs text-[#a1a1aa] font-mono">
                      {l.at} → {l.to} ({l.reason})
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
                <select className={selectClass} value={t.to} onChange={(e) => setTransfer((s) => ({ ...s, [ev.id]: { ...t, to: e.target.value } }))}>
                  <option value="">Transfer to…</option>
                  {OFFICERS.map((o) => <option key={o}>{o}</option>)}
                </select>
                <input className={inputClass} placeholder="Reason" value={t.reason} onChange={(e) => setTransfer((s) => ({ ...s, [ev.id]: { ...t, reason: e.target.value } }))} />
                <button onClick={() => moveCustody(ev)} disabled={!t.to || !t.reason} className={btnGhost}>Transfer</button>
              </div>
            </div>
          );
        })
      )}

      <form onSubmit={add} className="space-y-3 border-t border-[#1f1f23] pt-5">
        <p className={labelClass}>Register evidence</p>
        <div className="grid grid-cols-2 gap-3">
          <input className={inputClass} placeholder="File or item name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <select className={selectClass} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {EVIDENCE_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <button type="submit" className={btnPrimary}>Register evidence</button>
      </form>
    </div>
  );
}

function TasksTab({ c, onUpdate }) {
  const [form, setForm] = useState({ title: "", assignee: OFFICERS[0], due: "" });

  const add = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.due) return;
    const task = { id: `t${Date.now()}`, title: form.title.trim(), assignee: form.assignee, due: form.due, done: false };
    onUpdate({ tasks: [...c.tasks, task] }, `Task assigned to ${task.assignee}: ${task.title}`);
    setForm({ title: "", assignee: OFFICERS[0], due: "" });
  };

  const toggle = (task) =>
    onUpdate(
      { tasks: c.tasks.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)) },
      `Task ${task.done ? "reopened" : "completed"}: ${task.title}`
    );

  return (
    <div className="space-y-6">
      {c.tasks.length === 0 ? (
        <p className="text-sm text-[#52525b]">No tasks assigned.</p>
      ) : (
        <ul className="space-y-2">
          {c.tasks.map((t) => {
            const overdue = !t.done && t.due < TODAY;
            return (
              <li key={t.id} className="flex items-center gap-3 rounded-[10px] border border-[#222226] bg-[#141416] px-3 py-3">
                <input type="checkbox" checked={t.done} onChange={() => toggle(t)} className="accent-[#f4f4f5] w-4 h-4" aria-label={`Mark ${t.title} done`} />
                <div className="min-w-0 flex-1">
                  <p className={`text-sm truncate ${t.done ? "line-through text-[#52525b]" : "text-[#f4f4f5]"}`}>{t.title}</p>
                  <p className="text-xs text-[#71717a]">{t.assignee}</p>
                </div>
                <Badge className={overdue ? "text-red-300 bg-red-500/10 border-red-500/30" : "text-[#a1a1aa] bg-zinc-800/60 border-zinc-700"}>
                  {overdue ? "Overdue" : t.due}
                </Badge>
              </li>
            );
          })}
        </ul>
      )}

      <form onSubmit={add} className="space-y-3 border-t border-[#1f1f23] pt-5">
        <p className={labelClass}>Assign task</p>
        <input className={inputClass} placeholder="Task description" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <div className="grid grid-cols-2 gap-3">
          <select className={selectClass} value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })}>
            {OFFICERS.map((o) => <option key={o}>{o}</option>)}
          </select>
          <input type="date" className={inputClass} value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} />
        </div>
        <button type="submit" className={btnPrimary}>Assign task</button>
      </form>
    </div>
  );
}

function FindingsTab({ c, onUpdate }) {
  const [text, setText] = useState("");

  const add = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const finding = { id: `f${Date.now()}`, at: nowStamp(), author: CURRENT_OFFICER, text: text.trim() };
    onUpdate({ findings: [finding, ...c.findings] }, "Finding recorded");
    setText("");
  };

  return (
    <div className="space-y-6">
      {c.findings.length === 0 ? (
        <p className="text-sm text-[#52525b]">No findings recorded yet.</p>
      ) : (
        <ul className="space-y-3">
          {c.findings.map((f) => (
            <li key={f.id} className="rounded-[10px] border border-[#222226] bg-[#141416] p-4">
              <p className="text-xs text-[#71717a] font-mono">{f.at} · {f.author}</p>
              <p className="text-sm text-[#e4e4e7] mt-2 leading-relaxed">{f.text}</p>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={add} className="space-y-3 border-t border-[#1f1f23] pt-5">
        <p className={labelClass}>Record finding</p>
        <textarea rows={3} className={textareaClass} placeholder="What did the investigation establish?" value={text} onChange={(e) => setText(e.target.value)} />
        <button type="submit" className={btnPrimary}>Record finding</button>
      </form>
    </div>
  );
}

function LegalTab({ c, onUpdate }) {
  const [form, setForm] = useState({ name: "", status: "Pending" });

  const setDocStatus = (doc, status) =>
    onUpdate(
      { legal: c.legal.map((d) => (d.id === doc.id ? { ...d, status } : d)) },
      `${doc.name} marked ${status}`
    );

  const add = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const doc = { id: `l${Date.now()}`, name: form.name.trim(), status: form.status };
    onUpdate({ legal: [...c.legal, doc] }, `Legal document added: ${doc.name}`);
    setForm({ name: "", status: "Pending" });
  };

  return (
    <div className="space-y-6">
      <ul className="space-y-2">
        {c.legal.map((d) => (
          <li key={d.id} className="flex items-center justify-between gap-3 rounded-[10px] border border-[#222226] bg-[#141416] px-3 py-3">
            <p className="text-sm text-[#f4f4f5] truncate">{d.name}</p>
            <div className="flex items-center gap-2">
              <Badge className={LEGAL_STYLE[d.status]}>{d.status}</Badge>
              <select className="h-8 rounded-[8px] bg-[#0f0f11] border border-[#222226] px-2 text-xs text-[#e4e4e7] outline-none" value={d.status} onChange={(e) => setDocStatus(d, e.target.value)}>
                {LEGAL_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </li>
        ))}
      </ul>

      <form onSubmit={add} className="space-y-3 border-t border-[#1f1f23] pt-5">
        <p className={labelClass}>Add legal document</p>
        <div className="grid grid-cols-2 gap-3">
          <input className={inputClass} placeholder="Document name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <select className={selectClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            {LEGAL_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <button type="submit" className={btnPrimary}>Add document</button>
      </form>
    </div>
  );
}

function InsightsTab({ c, onUpdate }) {
  const addToFindings = (ins) => {
    const finding = {
      id: `f${Date.now()}`,
      at: nowStamp(),
      author: `AI assistant (reviewed by ${CURRENT_OFFICER})`,
      text: `${ins.title}: ${ins.detail}`,
    };
    onUpdate({ findings: [finding, ...c.findings] }, `AI insight added to findings: ${ins.title}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-[#71717a]">Suggestions only. Verify before acting on them.</p>
        <button onClick={() => onUpdate({}, "AI insights refreshed")} className={btnGhost}>Refresh insights</button>
      </div>

      {c.insights.length === 0 ? (
        <p className="text-sm text-[#52525b] border border-dashed border-[#222226] rounded-[10px] p-4 text-center">No insights generated yet</p>
      ) : (
        c.insights.map((ins) => (
          <div key={ins.id} className="rounded-[10px] border border-violet-500/20 bg-violet-500/5 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-violet-200">{ins.title}</p>
              <Badge className="text-violet-200 bg-violet-500/10 border-violet-500/30">{ins.confidence}% confidence</Badge>
            </div>
            <p className="text-sm text-[#d4d4d8] leading-relaxed">{ins.detail}</p>
            <button onClick={() => addToFindings(ins)} className={btnGhost}>Add to findings</button>
          </div>
        ))
      )}
    </div>
  );
}

function AuditTab({ c }) {
  return (
    <div className="space-y-2">
      <p className="text-xs text-[#71717a] mb-3">Every change to this case is recorded here.</p>
      <ul className="divide-y divide-[#1f1f23]">
        {c.audit.map((a, i) => (
          <li key={`${a.at}-${i}`} className="py-3">
            <p className="text-xs text-[#71717a] font-mono">{a.at} · {a.by}</p>
            <p className="text-sm text-[#e4e4e7] mt-1">{a.action}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ClosureTab({ c, onUpdate }) {
  const [reason, setReason] = useState(c.closureReason || "");

  const checks = [
    { label: "All tasks completed", ok: c.tasks.every((t) => t.done) },
    { label: "Every evidence item has a custodian", ok: c.evidence.every((e) => e.custodian) },
    { label: "All legal documents filed", ok: c.legal.every((d) => d.status === "Filed") },
    { label: "At least one finding recorded", ok: c.findings.length > 0 },
    { label: "Closure approved by supervisor", ok: c.closureApproved },
  ];
  const ready = checks.every((x) => x.ok) && reason;

  const close = () =>
    onUpdate(
      {
        status: "Closed",
        closedAt: nowStamp(),
        closureReason: reason,
        timeline: [{ at: nowStamp(), text: `Case closed: ${reason}` }, ...c.timeline],
      },
      `Case closed: ${reason}`
    );

  const reopen = () =>
    onUpdate(
      {
        status: "Investigating",
        closedAt: null,
        closureReason: "",
        timeline: [{ at: nowStamp(), text: "Case reopened" }, ...c.timeline],
      },
      "Case reopened"
    );

  if (c.status === "Closed") {
    return (
      <div className="space-y-4">
        <div className="rounded-[10px] border border-zinc-800 bg-zinc-900 p-4">
          <p className="text-sm text-zinc-300">Case closed on {c.closedAt}</p>
          <p className="text-sm text-zinc-500 mt-1">Reason: {c.closureReason}</p>
        </div>
        <button onClick={reopen} className={btnGhost}>Reopen case</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className={labelClass}>Closure checklist</p>
        <ul className="space-y-2">
          {checks.map((x) => (
            <li key={x.label} className="flex items-center gap-3 text-sm">
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${x.ok ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-800 text-zinc-500"}`}>
                {x.ok ? "✓" : "–"}
              </span>
              <span className={x.ok ? "text-[#e4e4e7]" : "text-[#71717a]"}>{x.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <label className="flex items-center gap-2 text-sm text-[#a1a1aa] cursor-pointer">
        <input
          type="checkbox"
          checked={c.closureApproved}
          onChange={(e) => onUpdate({ closureApproved: e.target.checked }, e.target.checked ? "Supervisor approval given" : "Supervisor approval withdrawn")}
          className="accent-[#f4f4f5] w-4 h-4"
        />
        Supervisor approval given
      </label>

      <Field label="Closure reason">
        <select className={selectClass} value={reason} onChange={(e) => setReason(e.target.value)}>
          <option value="">Select a reason</option>
          {CLOSURE_REASONS.map((r) => <option key={r}>{r}</option>)}
        </select>
      </Field>

      <button onClick={close} disabled={!ready} className={btnPrimary}>Close case</button>
      {!ready && <p className="text-xs text-[#52525b]">Complete every checklist item and choose a reason to close this case.</p>}
    </div>
  );
}

/* ---------- Case detail ---------- */

function CaseDetail({ c, onUpdate }) {
  const [tab, setTab] = useState("Overview");

  const tabContent = {
    Overview: <OverviewTab c={c} onUpdate={onUpdate} />,
    People: <PeopleTab c={c} onUpdate={onUpdate} />,
    Evidence: <EvidenceTab c={c} onUpdate={onUpdate} />,
    Tasks: <TasksTab c={c} onUpdate={onUpdate} />,
    Findings: <FindingsTab c={c} onUpdate={onUpdate} />,
    Legal: <LegalTab c={c} onUpdate={onUpdate} />,
    "AI insights": <InsightsTab c={c} onUpdate={onUpdate} />,
    Audit: <AuditTab c={c} />,
    Closure: <ClosureTab c={c} onUpdate={onUpdate} />,
  };

  return (
    <div className={`${panelClass} overflow-hidden`}>
      <div className="p-5 border-b border-[#1f1f23] space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-mono text-xs text-[#71717a]">{c.id}</p>
          <span className="text-[#3f3f46]">·</span>
          <p className="font-mono text-xs text-[#71717a]">Linked {c.incidentId}</p>
        </div>
        <h2 className="text-lg font-semibold text-[#fafafa]">{c.title}</h2>
        <div className="flex flex-wrap gap-2">
          <Badge className={PRIORITY_STYLE[c.priority]}>{c.priority}</Badge>
          <Badge className={STATUS_STYLE[c.status]}>{c.status}</Badge>
          <Badge className="text-[#a1a1aa] bg-zinc-800/60 border-zinc-700">{c.type}</Badge>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto px-3 border-b border-[#1f1f23]">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`shrink-0 px-3 py-3 text-xs font-medium border-b-2 -mb-px transition-colors ${
              tab === t ? "border-[#f4f4f5] text-white" : "border-transparent text-[#71717a] hover:text-[#d4d4d8]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="p-5">{tabContent[tab]}</div>
    </div>
  );
}

/* ---------- Main page ---------- */

export default function CaseManagement() {
  const [cases, setCases] = useState(SEED_CASES);
  const [selectedId, setSelectedId] = useState(SEED_CASES[0].id);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cases.filter((c) => {
      const matchesText =
        !q || [c.id, c.title, c.incidentId, c.lead].some((v) => v.toLowerCase().includes(q));
      return matchesText && (statusFilter === "All" || c.status === statusFilter);
    });
  }, [cases, search, statusFilter]);

  const selected = cases.find((c) => c.id === selectedId) || null;

  const updateCase = (id, patch, msg) =>
    setCases((list) =>
      list.map((c) =>
        c.id !== id
          ? c
          : {
              ...c,
              ...patch,
              audit: msg ? [{ at: nowStamp(), by: CURRENT_OFFICER, action: msg }, ...c.audit] : c.audit,
            }
      )
    );

  const stats = {
    total: cases.length,
    active: cases.filter((c) => c.status !== "Closed").length,
    critical: cases.filter((c) => c.priority === "Critical" && c.status !== "Closed").length,
    overdueTasks: cases.reduce((n, c) => n + c.tasks.filter((t) => !t.done && t.due < TODAY).length, 0),
  };

  return (
    <div className="px-6 py-8 md:px-10 space-y-6">
      {/* Header */}
      <div>
        <p className={labelClass}>Operations</p>
        <h1 className="text-3xl font-bold text-white mt-1">Case Management</h1>
        <p className="text-sm text-[#71717a] mt-1.5">Track investigations, evidence, tasks, and case closure in one place.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total cases", value: stats.total },
          { label: "Active", value: stats.active },
          { label: "Critical (active)", value: stats.critical, accent: "text-red-300" },
          { label: "Overdue tasks", value: stats.overdueTasks, accent: "text-amber-300" },
        ].map((s) => (
          <div key={s.label} className={`${panelClass} p-4`}>
            <p className={labelClass}>{s.label}</p>
            <p className={`text-2xl font-semibold mt-2 ${s.accent || "text-white"}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className={`${panelClass} p-4 grid gap-3 md:grid-cols-3`}>
        <input
          className={`${inputClass} md:col-span-2`}
          placeholder="Search by case ID, title, incident, or lead officer"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search cases"
        />
        <select className={selectClass} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
          <option value="All">All statuses</option>
          {CASE_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* List + detail */}
      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <div className={`${panelClass} overflow-hidden self-start`}>
          {visible.length === 0 ? (
            <p className="text-sm text-[#52525b] text-center py-12">No cases match these filters.</p>
          ) : (
            <ul>
              {visible.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => setSelectedId(c.id)}
                    className={`w-full text-left px-5 py-4 border-b border-[#1a1a1d] space-y-2 transition-colors hover:bg-[#141416] ${
                      selectedId === c.id ? "bg-[#141416]" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-xs text-[#71717a]">{c.id}</p>
                      <Badge className={PRIORITY_STYLE[c.priority]}>{c.priority}</Badge>
                    </div>
                    <p className="text-sm font-medium text-[#f4f4f5]">{c.title}</p>
                    <div className="flex items-center justify-between gap-2">
                      <Badge className={STATUS_STYLE[c.status]}>{c.status}</Badge>
                      <p className="text-xs text-[#71717a]">{c.progress}%</p>
                    </div>
                    <div className="h-1 rounded-full bg-[#1f1f23] overflow-hidden">
                      <div className="h-full bg-[#f4f4f5]" style={{ width: `${c.progress}%` }} />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          {selected ? (
            <CaseDetail
              key={selected.id}
              c={selected}
              onUpdate={(patch, msg) => updateCase(selected.id, patch, msg)}
            />
          ) : (
            <div className={`${panelClass} p-8 text-center text-sm text-[#52525b]`}>Select a case to view details.</div>
          )}
        </div>
      </div>
    </div>
  );
}