import React, { useMemo, useState } from "react";

/* ---------- Dates (UTC, so the roster is stable across time zones) ---------- */

const TODAY = "2026-12-27";
const dayIndex = (iso) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86400000);
const addDays = (iso, n) => new Date((dayIndex(iso) + n) * 86400000).toISOString().slice(0, 10);
const diffDays = (a, b) => dayIndex(a) - dayIndex(b);
const dayOfMonth = (iso) => iso.slice(8);
const fmtDay = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "UTC" });
const weekdayShort = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" });
const monthLabel = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const monthStart = (iso, delta = 0) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + delta);
  return d.toISOString().slice(0, 10);
};
const daysInMonth = (iso) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
};
const nowHHMM = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
const toMin = (t) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

/* ---------- Constants ---------- */

const VIEWS = ["Directory", "Roster", "Shifts", "Attendance", "Leave", "Workload"];
const STATUSES = ["Available", "Investigating", "Patrolling", "Off duty", "On leave"];
const LEAVE_TYPES = ["Annual", "Casual", "Sick", "Compassionate"];
const STATION = "Lake Market PS";
const BASE_SHIFT_IDS = ["M", "E", "N"];
const PATTERN = ["M", "M", "E", "E", "N", "N", "OFF"]; // weekly rotation

const STATUS_STYLE = {
  Available: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
  Investigating: "text-amber-300 bg-amber-500/10 border-amber-500/30",
  Patrolling: "text-sky-300 bg-sky-500/10 border-sky-500/30",
  "Off duty": "text-zinc-400 bg-zinc-800/60 border-zinc-700",
  "On leave": "text-rose-300 bg-rose-500/10 border-rose-500/30",
};
const WORK_STYLE = {
  Available: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
  Balanced: "text-sky-300 bg-sky-500/10 border-sky-500/30",
  Overburdened: "text-red-300 bg-red-500/10 border-red-500/30",
};
const LEAVE_STYLE = {
  Pending: "text-amber-300 bg-amber-500/10 border-amber-500/30",
  Approved: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
  Rejected: "text-red-300 bg-red-500/10 border-red-500/30",
};
const CODE_META = {
  M: { short: "M", chip: "text-sky-300 bg-sky-500/10 border-sky-500/30" },
  E: { short: "E", chip: "text-teal-300 bg-teal-500/10 border-teal-500/30" },
  N: { short: "N", chip: "text-indigo-300 bg-indigo-500/10 border-indigo-500/30" },
  OFF: { short: "Off", chip: "text-zinc-400 bg-zinc-800/60 border-zinc-700" },
  LEAVE: { short: "LV", chip: "text-rose-300 bg-rose-500/10 border-rose-500/30" },
};
const CUSTOM_CHIP = "text-violet-300 bg-violet-500/10 border-violet-500/30";

const INITIAL_SHIFTS = [
  { id: "M", name: "Morning", start: "06:00", end: "14:00", minStaff: 3 },
  { id: "E", name: "Evening", start: "14:00", end: "22:00", minStaff: 3 },
  { id: "N", name: "Night", start: "22:00", end: "06:00", minStaff: 2 },
];

/* ---------- Dummy data ---------- */

// phase shifts each officer's place in the weekly rotation
const SEED_OFFICERS = [
  { id: "o1", name: "Arjun Sen", rank: "Sub-Inspector", badge: "WB-KOL-20417", phone: "+91 98300 00000", phase: 0, status: "Investigating",
    assignments: [
      { id: "a1", type: "Investigation", ref: "CASE-24-0817", label: "Gariahat robbery lead" },
      { id: "a2", type: "Patrol", ref: "Gariahat belt", label: "Evening foot patrol" },
    ] },
  { id: "o2", name: "R. Banerjee", rank: "Inspector", badge: "WB-KOL-10203", phone: "+91 98300 00001", phase: 2, status: "Investigating",
    assignments: [
      { id: "a3", type: "Investigation", ref: "CASE-24-0817", label: "Co-lead" },
      { id: "a4", type: "Investigation", ref: "CASE-24-0790", label: "Court defence" },
      { id: "a5", type: "Patrol", ref: "Park Circus", label: "Supervision" },
    ] },
  { id: "o3", name: "M. Roy", rank: "Head Constable", badge: "WB-KOL-30815", phone: "+91 98300 00002", phase: 4, status: "Investigating",
    assignments: [{ id: "a6", type: "Investigation", ref: "CASE-24-0825", label: "Domestic assault" }] },
  { id: "o4", name: "S. Paul", rank: "Constable", badge: "WB-KOL-41192", phone: "+91 98300 00003", phase: 1, status: "Investigating",
    assignments: [{ id: "a7", type: "Investigation", ref: "CASE-24-0802", label: "UPI fraud" }] },
  { id: "o5", name: "R. Das", rank: "Constable", badge: "WB-KOL-40877", phone: "+91 98300 00004", phase: 3, status: "Patrolling",
    assignments: [{ id: "a8", type: "Patrol", ref: "Ballygunge circuit", label: "Night beat" }] },
  { id: "o6", name: "P. Ghosh", rank: "Constable", badge: "WB-KOL-41560", phone: "+91 98300 00005", phase: 5, status: "Off duty",
    assignments: [] },
  { id: "o7", name: "T. Mondal", rank: "Assistant Sub-Inspector", badge: "WB-KOL-21044", phone: "+91 98300 00006", phase: 6, status: "On leave",
    assignments: [] },
  { id: "o8", name: "K. Dey", rank: "Constable", badge: "WB-KOL-42019", phone: "+91 98300 00007", phase: 5, status: "Available",
    assignments: [] },
  { id: "o9", name: "A. Biswas", rank: "Constable", badge: "WB-KOL-42108", phone: "+91 98300 00008", phase: 4, status: "Patrolling",
    assignments: [{ id: "a9", type: "Patrol", ref: "Tollygunge night beat", label: "Night beat" }] },
];

const SEED_LEAVES = [
  { id: "l1", officerId: "o7", type: "Annual", from: "2026-12-26", to: "2027-01-02", reason: "Family event", status: "Approved" },
  { id: "l2", officerId: "o8", type: "Casual", from: "2027-01-05", to: "2027-01-07", reason: "Personal work", status: "Pending" },
  { id: "l3", officerId: "o6", type: "Sick", from: "2027-01-10", to: "2027-01-12", reason: "Medical follow-up", status: "Pending" },
  { id: "l4", officerId: "o4", type: "Casual", from: "2026-12-20", to: "2026-12-21", reason: "Court appearance", status: "Rejected" },
];

const SEED_ATTENDANCE = {
  o1: { in: "05:55", out: null, absent: false },
  o3: { in: "14:12", out: null, absent: false },
  o9: { in: null, out: null, absent: true },
};

/* ---------- Derived logic ---------- */

// Leave beats everything, then manual override for today, then the rotation.
function codeFor(officer, iso, { overrides, leaves }) {
  const onLeave = leaves.some(
    (l) => l.officerId === officer.id && l.status === "Approved" && iso >= l.from && iso <= l.to
  );
  if (onLeave) return "LEAVE";
  const override = overrides[`${officer.id}|${iso}`];
  if (override) return override;
  return PATTERN[((dayIndex(iso) + officer.phase) % 7 + 7) % 7];
}

const isWorking = (code, shifts) => shifts.some((s) => s.id === code);
const metaFor = (code, shifts) =>
  CODE_META[code] || { short: shifts.find((s) => s.id === code)?.name?.[0] ?? "?", chip: CUSTOM_CHIP };
const shiftNameFor = (code, shifts) =>
  code === "OFF" ? "Off" : code === "LEAVE" ? "On leave" : shifts.find((s) => s.id === code)?.name ?? code;

const loadOf = (o) => Math.min(100, o.assignments.length * 25 + (o.status === "Investigating" ? 15 : 0));
const workCategory = (o) => {
  if (o.status === "Off duty" || o.status === "On leave") return null;
  const l = loadOf(o);
  return l >= 75 ? "Overburdened" : l >= 40 ? "Balanced" : "Available";
};

function historyFor(officer, ctx, shifts) {
  const rows = [];
  for (let d = 1; d <= 14 && rows.length < 6; d++) {
    const iso = addDays(TODAY, -d);
    const code = codeFor(officer, iso, ctx);
    const shift = shifts.find((s) => s.id === code);
    if (shift) {
      rows.push({
        date: iso,
        shift: shift.name,
        time: `${shift.start}–${shift.end}`,
        duty: officer.assignments[0]?.label ?? "General duty",
      });
    }
  }
  return rows;
}

function attStatus(rec, shift) {
  if (rec?.absent) return "Absent";
  if (!rec?.in) return "Pending";
  const late = (toMin(rec.in) - toMin(shift.start) + 1440) % 1440;
  if (late > 10 && late < 720) return "Late";
  return rec.out ? "Completed" : "Present";
}
const ATT_STYLE = {
  Present: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
  Completed: "text-zinc-300 bg-zinc-800/60 border-zinc-700",
  Late: "text-amber-300 bg-amber-500/10 border-amber-500/30",
  Absent: "text-red-300 bg-red-500/10 border-red-500/30",
  Pending: "text-zinc-400 bg-zinc-800/60 border-zinc-700",
};

/* ---------- Shared styles ---------- */

const labelCls = "text-[11px] uppercase tracking-[0.12em] text-[#71717a]";
const panel = "rounded-xl border border-[#222226] bg-[#0f0f11]";
const input =
  "w-full h-10 rounded-[10px] bg-[#141416] border border-[#222226] px-3 text-sm text-[#f4f4f5] placeholder:text-[#52525b] outline-none focus:border-[#3f3f46]";
const btnPrimary =
  "h-10 px-4 rounded-[10px] bg-[#f4f4f5] text-[#0b0b0c] text-sm font-semibold hover:bg-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed";
const btnGhost =
  "h-8 px-3 rounded-[10px] border border-[#222226] bg-[#141416] text-xs font-medium text-[#d4d4d8] hover:border-[#3f3f46] hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

/* ---------- Small components ---------- */

const Badge = ({ children, className = "" }) => (
  <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${className}`}>
    {children}
  </span>
);

const Avatar = ({ name, size = "h-8 w-8 text-xs" }) => (
  <span className={`${size} shrink-0 rounded-full bg-[#27272a] border border-[#3f3f46] flex items-center justify-center font-semibold text-[#e4e4e7]`}>
    {name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase()}
  </span>
);

const Segmented = ({ options, value, onChange }) => (
  <div className="inline-flex gap-1 rounded-[10px] border border-[#222226] bg-[#141416] p-1">
    {options.map((o) => (
      <button
        key={o}
        onClick={() => onChange(o)}
        className={`h-7 px-3 rounded-[8px] text-xs font-medium transition-colors ${
          value === o ? "bg-[#f4f4f5] text-[#0b0b0c]" : "text-[#a1a1aa] hover:text-white"
        }`}
      >
        {o}
      </button>
    ))}
  </div>
);

const Field = ({ label, children }) => (
  <div className="space-y-1.5">
    <p className={labelCls}>{label}</p>
    {children}
  </div>
);

/* ---------- Drawer: officer detail ---------- */

function OfficerDrawer({ officer, shifts, ctx, overrides, history, onClose, onStatus, onOverride, onAddAssignment, onRemoveAssignment }) {
  const [draft, setDraft] = useState({ type: "Investigation", ref: "", label: "" });
  const todayCode = codeFor(officer, TODAY, ctx);
  const overrideKey = `${officer.id}|${TODAY}`;
  const overrideValue = overrides[overrideKey] || "auto";
  const cat = workCategory(officer);
  const load = loadOf(officer);
  const onLeaveToday = todayCode === "LEAVE";

  const submit = (e) => {
    e.preventDefault();
    if (!draft.ref.trim()) return;
    onAddAssignment({ type: draft.type, ref: draft.ref.trim(), label: draft.label.trim() || draft.ref.trim() });
    setDraft({ type: "Investigation", ref: "", label: "" });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50" onClick={onClose}>
      <aside
        onClick={(e) => e.stopPropagation()}
        className="h-full w-full max-w-[440px] overflow-y-auto border-l border-[#222226] bg-[#0b0b0c] p-6 space-y-7 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.8)]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar name={officer.name} size="h-11 w-11 text-sm" />
            <div className="min-w-0">
              <p className="text-lg font-semibold text-[#fafafa] truncate">{officer.name}</p>
              <p className="text-xs text-[#71717a]">{officer.rank} · {officer.badge}</p>
            </div>
          </div>
          <button onClick={onClose} className={btnGhost}>Close</button>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className={labelCls}>Station</p>
            <p className="text-[#f4f4f5] mt-1">{STATION}</p>
          </div>
          <div>
            <p className={labelCls}>Phone</p>
            <p className="text-[#f4f4f5] mt-1">{officer.phone}</p>
          </div>
        </div>

        {/* Status and today's shift */}
        <div className="grid grid-cols-2 gap-4">
          <Field label="Status">
            <select className={input} value={officer.status} onChange={(e) => onStatus(e.target.value)}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Shift today">
            <select className={input} value={overrideValue} onChange={(e) => onOverride(e.target.value)} disabled={onLeaveToday}>
              <option value="auto">Auto (rotation)</option>
              {shifts.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              <option value="OFF">Off</option>
            </select>
          </Field>
        </div>
        {onLeaveToday && (
          <p className="text-xs text-[#a1a1aa] border border-dashed border-[#222226] rounded-[10px] px-3 py-2.5">
            Approved leave covers today, so the shift override is ignored.
          </p>
        )}

        {/* Workload */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className={labelCls}>Workload</p>
            {cat ? <Badge className={WORK_STYLE[cat]}>{cat}</Badge> : <span className="text-xs text-[#52525b]">Unavailable</span>}
          </div>
          <div className="h-1.5 rounded-full bg-[#1f1f23] overflow-hidden">
            <div className="h-full rounded-full bg-[#f4f4f5]" style={{ width: `${load}%` }} />
          </div>
          <p className="text-xs text-[#71717a]">{officer.assignments.length} active assignment(s)</p>
        </div>

        {/* Current assignments */}
        <div className="space-y-3">
          <p className={labelCls}>Current assignments</p>
          {officer.assignments.length === 0 ? (
            <p className="text-sm text-[#52525b]">No investigations or patrols assigned.</p>
          ) : (
            <ul className="space-y-2">
              {officer.assignments.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 rounded-[10px] border border-[#222226] bg-[#141416] px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm text-[#f4f4f5] truncate">{a.label}</p>
                    <p className="text-xs text-[#71717a] font-mono truncate">{a.type} · {a.ref}</p>
                  </div>
                  <button onClick={() => onRemoveAssignment(a.id)} className={btnGhost}>Remove</button>
                </li>
              ))}
            </ul>
          )}
          <form onSubmit={submit} className="space-y-2 pt-2 border-t border-[#1f1f23]">
            <div className="grid grid-cols-2 gap-2">
              <select className={input} value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value })}>
                <option>Investigation</option>
                <option>Patrol</option>
              </select>
              <input className={input} placeholder="Case ID or beat" value={draft.ref} onChange={(e) => setDraft({ ...draft, ref: e.target.value })} />
            </div>
            <input className={input} placeholder="Short description (optional)" value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} />
            <button type="submit" className={`${btnPrimary} w-full`}>Assign duty</button>
          </form>
        </div>

        {/* Duty history */}
        <div className="space-y-3">
          <p className={labelCls}>Duty history (last 6 shifts)</p>
          {history.length === 0 ? (
            <p className="text-sm text-[#52525b]">No recorded shifts in the last two weeks.</p>
          ) : (
            <ul className="divide-y divide-[#1a1a1d]">
              {history.map((h) => (
                <li key={h.date} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm text-[#e4e4e7]">{fmtDay(h.date)} · {h.shift}</p>
                    <p className="text-xs text-[#71717a] truncate">{h.duty}</p>
                  </div>
                  <span className="font-mono text-xs text-[#a1a1aa] shrink-0">{h.time}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}

/* ---------- Roster views ---------- */

function DayRoster({ officers, shifts, ctx, anchor, onSelect }) {
  const cols = [
    ...shifts.map((s) => ({ code: s.id, title: s.name, sub: `${s.start}–${s.end}` })),
    { code: "OFF", title: "Off duty", sub: "" },
    { code: "LEAVE", title: "On leave", sub: "" },
  ];
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
      {cols.map((col) => {
        const list = officers.filter((o) => codeFor(o, anchor, ctx) === col.code);
        return (
          <div key={col.code} className={`${panel} p-3 space-y-2`}>
            <div className="flex items-start justify-between px-1 pt-1">
              <div>
                <p className="text-sm font-semibold text-[#fafafa]">{col.title}</p>
                <p className="text-[11px] text-[#71717a]">{col.sub || "\u00a0"}</p>
              </div>
              <span className="text-lg font-semibold text-white">{list.length}</span>
            </div>
            <div className="space-y-1">
              {list.length === 0 && <p className="text-xs text-[#52525b] px-1 py-3">No one scheduled</p>}
              {list.map((o) => (
                <button
                  key={o.id}
                  onClick={() => onSelect(o.id)}
                  className="w-full flex items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-left hover:bg-[#141416] transition-colors"
                >
                  <Avatar name={o.name} size="h-7 w-7 text-[10px]" />
                  <span className="min-w-0">
                    <span className="block text-sm text-[#f4f4f5] truncate">{o.name}</span>
                    <span className="block text-[11px] text-[#71717a] truncate">{o.rank}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function WeekRoster({ officers, shifts, ctx, anchor, onSelect }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(anchor, i));
  return (
    <div className={`${panel} overflow-x-auto`}>
      <table className="w-full min-w-[820px] text-sm">
        <thead>
          <tr className="border-b border-[#1f1f23]">
            <th className={`${labelCls} text-left font-normal px-4 py-3 w-56`}>Officer</th>
            {days.map((d) => (
              <th key={d} className={`${labelCls} font-normal py-3 text-center ${d === TODAY ? "text-white" : ""}`}>
                {weekdayShort(d)} {dayOfMonth(d)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {officers.map((o) => (
            <tr key={o.id} className="border-b border-[#1a1a1d] last:border-0">
              <td className="px-4 py-2.5">
                <button onClick={() => onSelect(o.id)} className="text-left">
                  <p className="text-sm text-[#f4f4f5] hover:underline">{o.name}</p>
                  <p className="text-xs text-[#71717a]">{o.rank}</p>
                </button>
              </td>
              {days.map((d) => {
                const code = codeFor(o, d, ctx);
                const m = metaFor(code, shifts);
                return (
                  <td key={d} className="p-1.5 text-center">
                    <span className={`inline-flex h-7 min-w-[36px] items-center justify-center rounded-md border px-1.5 text-[11px] font-semibold ${m.chip}`}>
                      {m.short}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MonthRoster({ officers, shifts, ctx, anchor, onPickDay }) {
  const first = monthStart(anchor);
  const total = daysInMonth(anchor);
  const lead = new Date(`${first}T00:00:00Z`).getUTCDay();
  const cells = [
    ...Array(lead).fill(null),
    ...Array.from({ length: total }, (_, i) => `${first.slice(0, 8)}${String(i + 1).padStart(2, "0")}`),
  ];

  return (
    <div className={`${panel} p-4`}>
      <div className="grid grid-cols-7 gap-1.5 mb-1.5">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <p key={d} className={`${labelCls} text-center py-1`}>{d}</p>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((iso, idx) => {
          if (!iso) return <div key={`b${idx}`} />;
          const working = officers.filter((o) => isWorking(codeFor(o, iso, ctx), shifts)).length;
          const leave = officers.filter((o) => codeFor(o, iso, ctx) === "LEAVE").length;
          return (
            <button
              key={iso}
              onClick={() => onPickDay(iso)}
              className={`min-h-[72px] rounded-[10px] border p-2 text-left transition-colors hover:border-[#3f3f46] hover:bg-[#141416] ${
                iso === TODAY ? "border-[#f4f4f5]" : "border-[#1f1f23]"
              }`}
            >
              <p className={`text-xs font-semibold ${iso === TODAY ? "text-white" : "text-[#a1a1aa]"}`}>{dayOfMonth(iso)}</p>
              <p className="mt-2 text-[11px] text-[#d4d4d8]">{working} on duty</p>
              {leave > 0 && <p className="text-[10px] text-rose-300">{leave} on leave</p>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Views ---------- */

function DirectoryView({ officers, shifts, ctx, onSelect }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const q = search.trim().toLowerCase();

  const list = officers.filter(
    (o) =>
      (status === "All" || o.status === status) &&
      (!q || [o.name, o.rank, o.badge].some((v) => v.toLowerCase().includes(q)))
  );

  return (
    <div className={`${panel} overflow-hidden`}>
      <div className="flex flex-col gap-3 p-4 border-b border-[#1f1f23] md:flex-row md:items-center md:justify-between">
        <input
          className={`${input} md:max-w-xs`}
          placeholder="Search name, rank or badge"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search officers"
        />
        <div className="flex flex-wrap gap-1.5">
          {["All", ...STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`h-7 px-2.5 rounded-[8px] border text-xs transition-colors ${
                status === s
                  ? "border-[#f4f4f5] text-white bg-[#1a1a1d]"
                  : "border-[#222226] text-[#a1a1aa] hover:text-white"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[760px]">
          <div className="grid grid-cols-[2.2fr_1.3fr_1.1fr_0.9fr_1.2fr] gap-4 px-5 py-3 border-b border-[#1f1f23]">
            <span className={labelCls}>Officer</span>
            <span className={labelCls}>Status</span>
            <span className={labelCls}>Shift today</span>
            <span className={labelCls}>Duties</span>
            <span className={labelCls}>Workload</span>
          </div>
          {list.length === 0 && <p className="text-sm text-[#52525b] text-center py-12">No officers match these filters.</p>}
          {list.map((o) => {
            const code = codeFor(o, TODAY, ctx);
            const cat = workCategory(o);
            return (
              <button
                key={o.id}
                onClick={() => onSelect(o.id)}
                className="grid w-full grid-cols-[2.2fr_1.3fr_1.1fr_0.9fr_1.2fr] items-center gap-4 border-b border-[#1a1a1d] px-5 py-3.5 text-left transition-colors hover:bg-[#141416]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={o.name} />
                  <div className="min-w-0">
                    <p className="text-sm text-[#f4f4f5] truncate">{o.name}</p>
                    <p className="text-xs text-[#71717a] truncate">{o.rank} · {o.badge}</p>
                  </div>
                </div>
                <div><Badge className={STATUS_STYLE[o.status]}>{o.status}</Badge></div>
                <div><Badge className={metaFor(code, shifts).chip}>{shiftNameFor(code, shifts)}</Badge></div>
                <div className="text-sm text-[#d4d4d8]">{o.assignments.length}</div>
                <div>
                  {cat ? <Badge className={WORK_STYLE[cat]}>{cat}</Badge> : <span className="text-xs text-[#52525b]">Unavailable</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function RosterView({ officers, shifts, ctx, onSelect }) {
  const [mode, setMode] = useState("Day");
  const [anchor, setAnchor] = useState(TODAY);

  const step = (dir) => {
    if (mode === "Day") setAnchor(addDays(anchor, dir));
    else if (mode === "Week") setAnchor(addDays(anchor, 7 * dir));
    else setAnchor(monthStart(anchor, dir));
  };

  const range =
    mode === "Day"
      ? fmtDay(anchor)
      : mode === "Week"
      ? `${fmtDay(anchor)} – ${fmtDay(addDays(anchor, 6))}`
      : monthLabel(anchor);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented options={["Day", "Week", "Month"]} value={mode} onChange={setMode} />
        <div className="flex items-center gap-2">
          <button onClick={() => step(-1)} className={btnGhost} aria-label="Previous">←</button>
          <span className="min-w-[180px] text-center text-sm font-medium text-[#f4f4f5]">{range}</span>
          <button onClick={() => step(1)} className={btnGhost} aria-label="Next">→</button>
          <button onClick={() => setAnchor(TODAY)} className={btnGhost}>Today</button>
        </div>
      </div>

      {mode === "Day" && <DayRoster officers={officers} shifts={shifts} ctx={ctx} anchor={anchor} onSelect={onSelect} />}
      {mode === "Week" && <WeekRoster officers={officers} shifts={shifts} ctx={ctx} anchor={anchor} onSelect={onSelect} />}
      {mode === "Month" && (
        <MonthRoster
          officers={officers}
          shifts={shifts}
          ctx={ctx}
          anchor={anchor}
          onPickDay={(iso) => { setAnchor(iso); setMode("Day"); }}
        />
      )}
    </div>
  );
}

function ShiftsView({ shifts, setShifts, officers, ctx }) {
  const [draft, setDraft] = useState({ name: "", start: "09:00", end: "17:00", minStaff: 2 });

  const update = (id, patch) =>
    setShifts((list) => list.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const remove = (id) => setShifts((list) => list.filter((s) => s.id !== id));
  const add = (e) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    setShifts((list) => [...list, { id: `S${Date.now()}`, ...draft, name: draft.name.trim(), minStaff: Number(draft.minStaff) }]);
    setDraft({ name: "", start: "09:00", end: "17:00", minStaff: 2 });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {shifts.map((s) => {
          const count = officers.filter((o) => codeFor(o, TODAY, ctx) === s.id).length;
          const short = count < s.minStaff;
          return (
            <div key={s.id} className={`${panel} p-5 space-y-4`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#fafafa]">{s.name}</p>
                  <p className="text-xs text-[#71717a] font-mono mt-0.5">{s.start} – {s.end}</p>
                </div>
                <Badge className={short ? "text-red-300 bg-red-500/10 border-red-500/30" : "text-emerald-300 bg-emerald-500/10 border-emerald-500/30"}>
                  {short ? "Understaffed" : "Covered"}
                </Badge>
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <p className={labelCls}>On duty today</p>
                  <p className="text-2xl font-semibold text-white mt-1">{count}</p>
                </div>
                <div className="text-right">
                  <p className={labelCls}>Minimum</p>
                  <p className="text-2xl font-semibold text-[#a1a1aa] mt-1">{s.minStaff}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <input className={input} value={s.start} onChange={(e) => update(s.id, { start: e.target.value })} aria-label={`${s.name} start`} />
                <input className={input} value={s.end} onChange={(e) => update(s.id, { end: e.target.value })} aria-label={`${s.name} end`} />
                <input
                  type="number"
                  min="0"
                  className={input}
                  value={s.minStaff}
                  onChange={(e) => update(s.id, { minStaff: Number(e.target.value) })}
                  aria-label={`${s.name} minimum staff`}
                />
              </div>

              {!BASE_SHIFT_IDS.includes(s.id) && (
                <button onClick={() => remove(s.id)} className={btnGhost}>Delete shift</button>
              )}
            </div>
          );
        })}
      </div>

      <form onSubmit={add} className={`${panel} p-5 space-y-4`}>
        <div>
          <p className="text-sm font-semibold text-[#fafafa]">Create shift</p>
          <p className="text-xs text-[#71717a] mt-0.5">Custom shifts can be assigned to an officer for today from their profile.</p>
        </div>
        <div className="grid gap-3 md:grid-cols-4">
          <input className={input} placeholder="Shift name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          <input className={input} placeholder="Start (HH:MM)" value={draft.start} onChange={(e) => setDraft({ ...draft, start: e.target.value })} />
          <input className={input} placeholder="End (HH:MM)" value={draft.end} onChange={(e) => setDraft({ ...draft, end: e.target.value })} />
          <input type="number" min="0" className={input} placeholder="Minimum staff" value={draft.minStaff} onChange={(e) => setDraft({ ...draft, minStaff: e.target.value })} />
        </div>
        <div className="flex justify-end">
          <button type="submit" className={btnPrimary}>Create shift</button>
        </div>
      </form>
    </div>
  );
}

function AttendanceView({ officers, shifts, ctx, attendance, setAttendance, onSelect }) {
  const rostered = officers
    .map((o) => ({ o, code: codeFor(o, TODAY, ctx) }))
    .filter((r) => isWorking(r.code, shifts))
    .map((r) => {
      const shift = shifts.find((s) => s.id === r.code);
      const rec = attendance[r.o.id];
      return { ...r, shift, rec, status: attStatus(rec, shift) };
    });

  const tally = (keys) => rostered.filter((r) => keys.includes(r.status)).length;

  const checkIn = (id) =>
    setAttendance((a) => ({ ...a, [id]: { ...(a[id] || {}), in: nowHHMM(), absent: false } }));
  const checkOut = (id) =>
    setAttendance((a) => ({ ...a, [id]: { ...(a[id] || {}), out: nowHHMM() } }));
  const markAbsent = (id) =>
    setAttendance((a) => ({ ...a, [id]: { in: null, out: null, absent: true } }));

  const tiles = [
    { label: "Rostered today", value: rostered.length },
    { label: "Present", value: tally(["Present", "Completed", "Late"]) },
    { label: "Late", value: tally(["Late"]), accent: "text-amber-300" },
    { label: "Absent", value: tally(["Absent"]), accent: "text-red-300" },
    { label: "Not yet checked in", value: tally(["Pending"]), accent: "text-[#a1a1aa]" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-px bg-[#1f1f23] rounded-xl overflow-hidden border border-[#222226]">
        {tiles.map((t) => (
          <div key={t.label} className="bg-[#0f0f11] p-4">
            <p className={labelCls}>{t.label}</p>
            <p className={`text-2xl font-semibold mt-1.5 ${t.accent || "text-white"}`}>{t.value}</p>
          </div>
        ))}
      </div>

      <div className={`${panel} overflow-hidden`}>
        <div className="overflow-x-auto">
          <div className="min-w-[760px]">
            <div className="grid grid-cols-[2fr_1fr_0.8fr_0.8fr_1fr_1.6fr] gap-4 px-5 py-3 border-b border-[#1f1f23]">
              <span className={labelCls}>Officer</span>
              <span className={labelCls}>Shift</span>
              <span className={labelCls}>Check-in</span>
              <span className={labelCls}>Check-out</span>
              <span className={labelCls}>Status</span>
              <span className={labelCls}>Actions</span>
            </div>
            {rostered.length === 0 && <p className="text-sm text-[#52525b] text-center py-12">No one is rostered on a shift today.</p>}
            {rostered.map((r) => (
              <div
                key={r.o.id}
                className="grid grid-cols-[2fr_1fr_0.8fr_0.8fr_1fr_1.6fr] items-center gap-4 border-b border-[#1a1a1d] px-5 py-3.5"
              >
                <button onClick={() => onSelect(r.o.id)} className="flex items-center gap-3 min-w-0 text-left">
                  <Avatar name={r.o.name} />
                  <span className="min-w-0">
                    <span className="block text-sm text-[#f4f4f5] truncate">{r.o.name}</span>
                    <span className="block text-xs text-[#71717a] truncate">{r.o.rank}</span>
                  </span>
                </button>
                <span className="text-sm text-[#d4d4d8]">{r.shift.name}</span>
                <span className="font-mono text-xs text-[#a1a1aa]">{r.rec?.in || "—"}</span>
                <span className="font-mono text-xs text-[#a1a1aa]">{r.rec?.out || "—"}</span>
                <div><Badge className={ATT_STYLE[r.status]}>{r.status}</Badge></div>
                <div className="flex gap-2">
                  {(r.status === "Pending") && (
                    <>
                      <button onClick={() => checkIn(r.o.id)} className={btnGhost}>Check in</button>
                      <button onClick={() => markAbsent(r.o.id)} className={btnGhost}>Mark absent</button>
                    </>
                  )}
                  {(r.status === "Present" || r.status === "Late") && (
                    <button onClick={() => checkOut(r.o.id)} className={btnGhost}>Check out</button>
                  )}
                  {(r.status === "Completed" || r.status === "Absent") && (
                    <span className="text-xs text-[#52525b] py-2">No action</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LeaveView({ officers, leaves, setLeaves }) {
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    officerId: officers[0]?.id || "",
    type: "Annual",
    from: TODAY,
    to: TODAY,
    reason: "",
  });

  const nameOf = (id) => officers.find((o) => o.id === id)?.name || "Unknown";
  const list = leaves.filter((l) => filter === "All" || l.status === filter);

  const submit = (e) => {
    e.preventDefault();
    if (!form.from || !form.to || form.to < form.from) return setError("Choose a valid date range.");
    if (!form.reason.trim()) return setError("Add a reason for the request.");
    setError("");
    setLeaves((ls) => [{ id: `l${Date.now()}`, ...form, reason: form.reason.trim(), status: "Pending" }, ...ls]);
    setForm({ ...form, reason: "" });
  };

  const decide = (id, status) =>
    setLeaves((ls) => ls.map((l) => (l.id === id ? { ...l, status } : l)));

  return (
    <div className="grid gap-6 xl:grid-cols-[360px_1fr] items-start">
      <form onSubmit={submit} className={`${panel} p-5 space-y-4`}>
        <div>
          <p className="text-sm font-semibold text-[#fafafa]">Request leave</p>
          <p className="text-xs text-[#71717a] mt-0.5">Approved leave removes the officer from the roster for those dates.</p>
        </div>
        <Field label="Officer">
          <select className={input} value={form.officerId} onChange={(e) => setForm({ ...form, officerId: e.target.value })}>
            {officers.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </Field>
        <Field label="Leave type">
          <select className={input} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {LEAVE_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="From">
            <input type="date" className={input} value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} />
          </Field>
          <Field label="To">
            <input type="date" className={input} value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} />
          </Field>
        </div>
        <Field label="Reason">
          <textarea
            rows={3}
            className="w-full rounded-[10px] bg-[#141416] border border-[#222226] px-3 py-2 text-sm text-[#f4f4f5] placeholder:text-[#52525b] outline-none focus:border-[#3f3f46]"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            placeholder="Briefly describe the reason"
          />
        </Field>
        {error && <p role="alert" className="text-sm text-[#f87171]">{error}</p>}
        <button type="submit" className={`${btnPrimary} w-full`}>Submit request</button>
      </form>

      <div className={`${panel} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-[#1f1f23]">
          <p className="text-sm font-semibold text-[#fafafa]">Requests</p>
          <Segmented options={["All", "Pending", "Approved", "Rejected"]} value={filter} onChange={setFilter} />
        </div>
        {list.length === 0 ? (
          <p className="text-sm text-[#52525b] text-center py-12">No requests in this view.</p>
        ) : (
          <ul className="divide-y divide-[#1a1a1d]">
            {list.map((l) => (
              <li key={l.id} className="p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm text-[#f4f4f5]">{nameOf(l.officerId)}</p>
                    <Badge className="text-[#a1a1aa] bg-zinc-800/60 border-zinc-700">{l.type}</Badge>
                    <Badge className={LEAVE_STYLE[l.status]}>{l.status}</Badge>
                  </div>
                  <p className="text-xs text-[#71717a] mt-1 font-mono">
                    {fmtDay(l.from)} → {fmtDay(l.to)} · {diffDays(l.to, l.from) + 1} day(s)
                  </p>
                  <p className="text-xs text-[#a1a1aa] mt-1">{l.reason}</p>
                </div>
                {l.status === "Pending" && (
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => decide(l.id, "Approved")} className={btnPrimary + " h-8 text-xs px-3"}>Approve</button>
                    <button onClick={() => decide(l.id, "Rejected")} className={btnGhost}>Reject</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function WorkloadView({ officers, onSelect }) {
  const eligible = officers.filter((o) => workCategory(o) !== null);
  const unavailable = officers.filter((o) => workCategory(o) === null);
  const byLoad = [...eligible].sort((a, b) => loadOf(b) - loadOf(a));
  const available = byLoad.filter((o) => workCategory(o) === "Available");
  const over = byLoad.filter((o) => workCategory(o) === "Overburdened");

  const counts = {
    Available: eligible.filter((o) => workCategory(o) === "Available").length,
    Balanced: eligible.filter((o) => workCategory(o) === "Balanced").length,
    Overburdened: over.length,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-[#1f1f23] rounded-xl overflow-hidden border border-[#222226]">
        <div className="bg-[#0f0f11] p-4"><p className={labelCls}>Available</p><p className="text-2xl font-semibold text-emerald-300 mt-1.5">{counts.Available}</p></div>
        <div className="bg-[#0f0f11] p-4"><p className={labelCls}>Balanced</p><p className="text-2xl font-semibold text-sky-300 mt-1.5">{counts.Balanced}</p></div>
        <div className="bg-[#0f0f11] p-4"><p className={labelCls}>Overburdened</p><p className="text-2xl font-semibold text-red-300 mt-1.5">{counts.Overburdened}</p></div>
        <div className="bg-[#0f0f11] p-4"><p className={labelCls}>Unavailable</p><p className="text-2xl font-semibold text-[#a1a1aa] mt-1.5">{unavailable.length}</p></div>
      </div>

      {over.length > 0 && available.length > 0 && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-5 py-4">
          <p className="text-sm text-amber-200">
            {over[0].name} carries {over[0].assignments.length} assignments. Available officers:{" "}
            {available.map((o) => o.name).join(", ")}.
          </p>
          <p className="text-xs text-[#71717a] mt-1">Suggestion only. Reassign from the officer's profile.</p>
        </div>
      )}

      <div className={`${panel} divide-y divide-[#1a1a1d] overflow-hidden`}>
        {byLoad.map((o) => {
          const cat = workCategory(o);
          const load = loadOf(o);
          return (
            <button
              key={o.id}
              onClick={() => onSelect(o.id)}
              className="w-full grid grid-cols-[2fr_1fr] md:grid-cols-[2fr_2fr_1fr] items-center gap-4 px-5 py-4 text-left hover:bg-[#141416] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Avatar name={o.name} />
                <div className="min-w-0">
                  <p className="text-sm text-[#f4f4f5] truncate">{o.name}</p>
                  <p className="text-xs text-[#71717a] truncate">{o.rank} · {o.assignments.length} duties</p>
                </div>
              </div>
              <div className="hidden md:block">
                <div className="h-1.5 rounded-full bg-[#1f1f23] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${cat === "Overburdened" ? "bg-red-400" : cat === "Balanced" ? "bg-sky-400" : "bg-emerald-400"}`}
                    style={{ width: `${load}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#71717a] mt-1.5">{load}% load</p>
              </div>
              <div className="justify-self-end"><Badge className={WORK_STYLE[cat]}>{cat}</Badge></div>
            </button>
          );
        })}
        {unavailable.length > 0 && (
          <div className="px-5 py-4">
            <p className={labelCls}>Unavailable</p>
            <p className="text-sm text-[#71717a] mt-1">{unavailable.map((o) => `${o.name} (${o.status})`).join(" · ")}</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Page ---------- */

export default function Officers() {
  const [officers, setOfficers] = useState(SEED_OFFICERS);
  const [shifts, setShifts] = useState(INITIAL_SHIFTS);
  const [leaves, setLeaves] = useState(SEED_LEAVES);
  const [overrides, setOverrides] = useState({});
  const [attendance, setAttendance] = useState(SEED_ATTENDANCE);
  const [view, setView] = useState("Directory");
  const [selectedId, setSelectedId] = useState(null);

  const ctx = { overrides, leaves };
  const selected = officers.find((o) => o.id === selectedId) || null;

  const updateOfficer = (id, patch) =>
    setOfficers((list) => list.map((o) => (o.id === id ? { ...o, ...patch } : o)));

  const setOverride = (id, value) =>
    setOverrides((prev) => {
      const next = { ...prev };
      const key = `${id}|${TODAY}`;
      if (value === "auto") delete next[key];
      else next[key] = value;
      return next;
    });

  const stats = {
    total: officers.length,
    onDuty: officers.filter((o) => o.status !== "Off duty" && o.status !== "On leave").length,
    off: officers.filter((o) => o.status === "Off duty").length,
    patrol: officers.filter((o) => o.status === "Patrolling").length,
    leave: officers.filter((o) => o.status === "On leave").length,
  };

  const history = useMemo(
    () => (selected ? historyFor(selected, ctx, shifts) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selected, overrides, leaves, shifts]
  );

  return (
    <div className="px-6 py-8 md:px-10 space-y-6">
      {/* Header */}
      <div>
        <p className={labelCls}>Administration</p>
        <h1 className="text-3xl font-bold text-white mt-1">Officers</h1>
        <p className="text-sm text-[#71717a] mt-1.5">
          Status, shifts, attendance and leave for officers at {STATION}.
        </p>
      </div>

      {/* Overview strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-px bg-[#1f1f23] rounded-xl overflow-hidden border border-[#222226]">
        {[
          { label: "Total officers", value: stats.total },
          { label: "On duty", value: stats.onDuty },
          { label: "Off duty", value: stats.off },
          { label: "On patrol", value: stats.patrol, accent: "text-sky-300" },
          { label: "On leave", value: stats.leave, accent: "text-rose-300" },
        ].map((s) => (
          <div key={s.label} className="bg-[#0f0f11] p-4">
            <p className={labelCls}>{s.label}</p>
            <p className={`text-2xl font-semibold mt-1.5 ${s.accent || "text-white"}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* View tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-[#1f1f23]">
        {VIEWS.map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`shrink-0 px-3 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
              view === v ? "border-[#f4f4f5] text-white" : "border-transparent text-[#71717a] hover:text-[#d4d4d8]"
            }`}
          >
            {v}
          </button>
        ))}
      </div>

      {view === "Directory" && <DirectoryView officers={officers} shifts={shifts} ctx={ctx} onSelect={setSelectedId} />}
      {view === "Roster" && <RosterView officers={officers} shifts={shifts} ctx={ctx} onSelect={setSelectedId} />}
      {view === "Shifts" && <ShiftsView shifts={shifts} setShifts={setShifts} officers={officers} ctx={ctx} />}
      {view === "Attendance" && (
        <AttendanceView
          officers={officers}
          shifts={shifts}
          ctx={ctx}
          attendance={attendance}
          setAttendance={setAttendance}
          onSelect={setSelectedId}
        />
      )}
      {view === "Leave" && <LeaveView officers={officers} leaves={leaves} setLeaves={setLeaves} />}
      {view === "Workload" && <WorkloadView officers={officers} onSelect={setSelectedId} />}

      {selected && (
        <OfficerDrawer
          officer={selected}
          shifts={shifts}
          ctx={ctx}
          overrides={overrides}
          history={history}
          onClose={() => setSelectedId(null)}
          onStatus={(status) => updateOfficer(selected.id, { status })}
          onOverride={(code) => setOverride(selected.id, code)}
          onAddAssignment={(a) =>
            updateOfficer(selected.id, {
              assignments: [...selected.assignments, { id: `a${Date.now()}`, ...a }],
            })
          }
          onRemoveAssignment={(aid) =>
            updateOfficer(selected.id, { assignments: selected.assignments.filter((x) => x.id !== aid) })
          }
        />
      )}
    </div>
  );
}