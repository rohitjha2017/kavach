import React, { useRef, useState } from "react";

/* ---------- Constants ---------- */

const NAV = [
  {
    group: "Account",
    items: [
      { id: "profile", label: "Profile" },
      { id: "security", label: "Account security" },
      { id: "sessions", label: "Sessions & login history" },
    ],
  },
  {
    group: "Preferences",
    items: [
      { id: "notifications", label: "Notifications" },
      { id: "appearance", label: "Appearance" },
    ],
  },
  {
    group: "Administration",
    items: [
      { id: "jurisdiction", label: "Jurisdiction" },
      { id: "roles", label: "Roles & permissions", adminOnly: true },
      { id: "privacy", label: "Data & privacy" },
      { id: "audit", label: "Audit logs" },
    ],
  },
  {
    group: "System",
    items: [
      { id: "system", label: "System preferences" },
      { id: "info", label: "System information" },
    ],
  },
];

const CURRENT_USER = {
  name: "Arjun Sen",
  officerId: "WB-KOL-20417",
  rank: "Sub-Inspector",
  station: "Lake Market PS",
  district: "Kolkata South",
  email: "arjun.sen@kolkatapolice.gov.in",
  phone: "+91 98300 00000",
};

const RANKS = [
  "Constable",
  "Head Constable",
  "Assistant Sub-Inspector",
  "Sub-Inspector",
  "Inspector",
  "Administrator",
];
const PERMISSIONS = [
  "View incidents",
  "Register incidents",
  "Verify reports",
  "Manage cases",
  "Assign tasks",
  "Handle evidence",
  "Export data",
  "Manage user accounts",
  "Assign roles",
];
const INITIAL_PERMS = {
  Constable: ["View incidents", "Register incidents"],
  "Head Constable": ["View incidents", "Register incidents", "Assign tasks"],
  "Assistant Sub-Inspector": ["View incidents", "Register incidents", "Assign tasks", "Handle evidence"],
  "Sub-Inspector": ["View incidents", "Register incidents", "Verify reports", "Manage cases", "Assign tasks", "Handle evidence"],
  Inspector: PERMISSIONS.filter((p) => !["Manage user accounts", "Assign roles"].includes(p)),
  Administrator: PERMISSIONS,
};

const STATIONS = ["Lake Market PS", "Shyambazar PS", "Hare Street PS", "Bidhannagar PS", "Tollygunge PS", "Jadavpur PS"];
const DISTRICTS = ["Kolkata South", "Kolkata North", "Central Division", "Salt Lake"];

const SESSIONS = [
  { id: 1, device: "MacBook Air · Chrome", location: "Kolkata, IN", lastActive: "Active now", current: true },
  { id: 2, device: "iPhone 15 · Safari", location: "Kolkata, IN", lastActive: "2 hours ago", current: false },
  { id: 3, device: "Windows 11 · Edge", location: "Howrah, IN", lastActive: "3 days ago", current: false },
];

const LOGIN_HISTORY = [
  { at: "2026-12-27 09:02", device: "MacBook Air · Chrome", result: "Success" },
  { at: "2026-12-26 21:48", device: "iPhone 15 · Safari", result: "Success" },
  { at: "2026-12-26 21:40", device: "Unknown browser", result: "Failed (wrong password)" },
  { at: "2026-12-24 08:15", device: "Windows 11 · Edge", result: "Success" },
];

const NOTIF_ITEMS = [
  { key: "cases", label: "Case updates", desc: "Status changes and new findings on cases you lead or are assigned to." },
  { key: "incidents", label: "New incidents", desc: "Newly registered incidents in your jurisdiction." },
  { key: "urgent", label: "Urgent alerts", desc: "High-priority and critical events. Cannot be turned off.", locked: true },
  { key: "tasks", label: "Task reminders", desc: "Reminders before a task deadline." },
];

const AUDIT_EVENTS = [
  { at: "2026-12-27 09:14", by: "Arjun Sen", action: "Viewed record INC-24-1193", type: "Record access" },
  { at: "2026-12-27 09:02", by: "Arjun Sen", action: "Logged in from Chrome on MacBook Air", type: "Login" },
  { at: "2026-12-26 18:40", by: "Arjun Sen", action: "Changed status of CASE-24-0817 to Investigating", type: "Modification" },
  { at: "2026-12-26 17:05", by: "Constable R. Das", action: "Uploaded CCTV_0142.mp4 to INC-24-1193", type: "Modification" },
  { at: "2026-12-26 11:30", by: "Inspector R. Banerjee", action: "Exported case file CASE-24-0790 (PDF)", type: "Export" },
  { at: "2026-12-25 16:12", by: "Administrator S. Ghosh", action: "Changed role permissions for Sub-Inspector", type: "Administration" },
  { at: "2026-12-25 08:55", by: "Constable S. Paul", action: "Failed login attempt (wrong password)", type: "Login" },
];

const SYSTEM = {
  version: "3.4.1",
  build: "2026.12.20.1",
  environment: "Development",
  server: "Operational",
  database: "Connected · 14 ms",
  lastBackup: "2026-12-27 02:00",
  uptime: "12 days, 4 hours",
};

/* ---------- Shared styles ---------- */

const labelCls = "text-[11px] uppercase tracking-[0.12em] text-[#71717a]";
const panel = "rounded-xl border border-[#222226] bg-[#0f0f11]";
const input =
  "w-full h-10 rounded-[10px] bg-[#141416] border border-[#222226] px-3 text-sm text-[#f4f4f5] placeholder:text-[#52525b] outline-none focus:border-[#3f3f46] disabled:opacity-50 disabled:cursor-not-allowed";
const btnPrimary =
  "h-10 px-4 rounded-[10px] bg-[#f4f4f5] text-[#0b0b0c] text-sm font-semibold hover:bg-white transition-colors disabled:opacity-40";
const btnGhost =
  "h-9 px-3 rounded-[10px] border border-[#222226] bg-[#141416] text-xs font-medium text-[#d4d4d8] hover:border-[#3f3f46] hover:text-white transition-colors";

/* ---------- Small components ---------- */

function Toggle({ checked, onChange, disabled = false, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
        checked ? "bg-[#f4f4f5]" : "bg-[#27272a]"
      }`}
    >
      <span
        className={`absolute top-0.5 h-4 w-4 rounded-full transition-transform ${
          checked ? "translate-x-4 bg-[#0b0b0c]" : "translate-x-0.5 bg-[#71717a]"
        }`}
      />
    </button>
  );
}

function Segmented({ options, value, onChange }) {
  return (
    <div className="inline-flex gap-1 rounded-[10px] border border-[#222226] bg-[#141416] p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`h-7 px-3 rounded-[8px] text-xs font-medium transition-colors ${
            value === o.value ? "bg-[#f4f4f5] text-[#0b0b0c]" : "text-[#a1a1aa] hover:text-white"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="space-y-2">
      <p className={labelCls}>{label}</p>
      {children}
    </div>
  );
}

function Section({ title, description, children }) {
  return (
    <div className={`${panel} p-6 space-y-6`}>
      <div>
        <h2 className="text-lg font-semibold text-[#fafafa]">{title}</h2>
        <p className="text-sm text-[#71717a] mt-1">{description}</p>
      </div>
      {children}
    </div>
  );
}

function InfoRow({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-[#1a1a1d] last:border-0">
      <span className={labelCls}>{label}</span>
      <span className="text-sm text-[#f4f4f5] text-right">{children}</span>
    </div>
  );
}

function LockedNote({ children }) {
  return (
    <p className="text-xs text-[#a1a1aa] border border-dashed border-[#222226] rounded-[10px] px-3 py-2.5">
      {children}
    </p>
  );
}

/* ---------- Sections ---------- */

function ProfileSection({ onSaved }) {
  const [form, setForm] = useState({ name: CURRENT_USER.name, phone: CURRENT_USER.phone, email: CURRENT_USER.email });
  const [photo, setPhoto] = useState(null);
  const fileRef = useRef(null);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const initials = form.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const pickPhoto = (e) => {
    const file = e.target.files?.[0];
    if (file) setPhoto(URL.createObjectURL(file));
    e.target.value = "";
  };

  const save = (e) => {
    e.preventDefault();
    onSaved("Profile updated");
  };

  return (
    <Section title="Profile" description="Your contact details. Officer ID, rank and station are managed by administrators.">
      <div className="flex items-center gap-5">
        <div className="h-16 w-16 rounded-full overflow-hidden border border-[#3f3f46] bg-[#27272a] flex items-center justify-center text-lg font-semibold text-[#e4e4e7]">
          {photo ? <img src={photo} alt="Profile" className="h-full w-full object-cover" /> : initials}
        </div>
        <div className="space-y-2">
          <div className="flex gap-2">
            <button type="button" onClick={() => fileRef.current?.click()} className={btnGhost}>Upload photo</button>
            {photo && <button type="button" onClick={() => setPhoto(null)} className={btnGhost}>Remove</button>}
          </div>
          <p className="text-xs text-[#52525b]">JPG or PNG, up to 2 MB.</p>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pickPhoto} />
        </div>
      </div>

      <form onSubmit={save} className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Full name">
            <input className={input} value={form.name} onChange={set("name")} />
          </Field>
          <Field label="Phone">
            <input className={input} value={form.phone} onChange={set("phone")} />
          </Field>
          <Field label="Official email">
            <input className={input} type="email" value={form.email} onChange={set("email")} />
          </Field>
          <Field label="Officer ID">
            <input className={input} value={CURRENT_USER.officerId} disabled />
          </Field>
          <Field label="Rank">
            <input className={input} value={CURRENT_USER.rank} disabled />
          </Field>
          <Field label="Station">
            <input className={input} value={CURRENT_USER.station} disabled />
          </Field>
        </div>
        <div className="flex justify-end">
          <button type="submit" className={btnPrimary}>Save changes</button>
        </div>
      </form>
    </Section>
  );
}

function SecuritySection({ onSaved }) {
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");
  const [twoFA, setTwoFA] = useState(true);
  const [method, setMethod] = useState("Authenticator app");

  const submit = (e) => {
    e.preventDefault();
    if (!pw.current) return setError("Enter your current password.");
    if (pw.next.length < 8 || !/\d/.test(pw.next)) return setError("New password needs 8+ characters and one number.");
    if (pw.next === pw.current) return setError("New password must differ from the current one.");
    if (pw.next !== pw.confirm) return setError("Passwords do not match.");
    setError("");
    setPw({ current: "", next: "", confirm: "" });
    onSaved("Password changed");
  };

  const toggle2FA = (v) => {
    setTwoFA(v);
    onSaved(`Two-factor authentication ${v ? "enabled" : "disabled"}`);
  };

  return (
    <div className="space-y-6">
      <Section title="Change password" description="Last changed 42 days ago. Use at least 8 characters with a number.">
        <form onSubmit={submit} className="space-y-4 max-w-md">
          <Field label="Current password">
            <input type="password" autoComplete="current-password" className={input} value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
          </Field>
          <Field label="New password">
            <input type="password" autoComplete="new-password" className={input} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
          </Field>
          <Field label="Confirm new password">
            <input type="password" autoComplete="new-password" className={input} value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
          </Field>
          {error && <p role="alert" className="text-sm text-[#f87171]">{error}</p>}
          <button type="submit" className={btnPrimary}>Update password</button>
        </form>
      </Section>

      <Section title="Two-factor authentication" description="Require a verification code every time you sign in.">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-[#f4f4f5]">{twoFA ? "Enabled" : "Disabled"}</p>
            <p className="text-xs text-[#71717a] mt-0.5">Method: {method}</p>
          </div>
          <Toggle checked={twoFA} onChange={toggle2FA} label="Two-factor authentication" />
        </div>
        {twoFA && (
          <Field label="Verification method">
            <Segmented
              value={method}
              onChange={(v) => { setMethod(v); onSaved(`Verification method set to ${v}`); }}
              options={[
                { value: "Authenticator app", label: "Authenticator app" },
                { value: "SMS", label: "SMS" },
              ]}
            />
          </Field>
        )}
      </Section>
    </div>
  );
}

function SessionsSection({ onSaved }) {
  const [sessions, setSessions] = useState(SESSIONS);

  const revoke = (s) => {
    setSessions((list) => list.filter((x) => x.id !== s.id));
    onSaved(`Signed out ${s.device}`);
  };

  const revokeOthers = () => {
    setSessions((list) => list.filter((x) => x.current));
    onSaved("Signed out all other devices");
  };

  return (
    <div className="space-y-6">
      <Section title="Active sessions" description="Devices currently signed in to your account.">
        <ul className="space-y-2">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-4 rounded-[10px] border border-[#222226] bg-[#141416] px-4 py-3">
              <div className="min-w-0">
                <p className="text-sm text-[#f4f4f5] truncate">
                  {s.device} {s.current && <span className="ml-2 text-[11px] text-emerald-300">This device</span>}
                </p>
                <p className="text-xs text-[#71717a]">{s.location} · {s.lastActive}</p>
              </div>
              {!s.current && <button onClick={() => revoke(s)} className={btnGhost}>Sign out</button>}
            </li>
          ))}
        </ul>
        {sessions.length > 1 && (
          <button onClick={revokeOthers} className={btnGhost}>Sign out all other devices</button>
        )}
      </Section>

      <Section title="Login history" description="Recent sign-in attempts. Review anything you do not recognise.">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-[#1f1f23]">
                <th className={`${labelCls} py-2 font-normal`}>Time</th>
                <th className={`${labelCls} py-2 font-normal`}>Device</th>
                <th className={`${labelCls} py-2 font-normal`}>Result</th>
              </tr>
            </thead>
            <tbody>
              {LOGIN_HISTORY.map((h, i) => (
                <tr key={i} className="border-b border-[#1a1a1d] last:border-0">
                  <td className="py-3 font-mono text-xs text-[#a1a1aa]">{h.at}</td>
                  <td className="py-3 text-[#d4d4d8]">{h.device}</td>
                  <td className={`py-3 ${h.result === "Success" ? "text-emerald-300" : "text-red-300"}`}>{h.result}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}

function NotificationsSection({ onSaved }) {
  const [prefs, setPrefs] = useState({
    cases: { inApp: true, email: false },
    incidents: { inApp: true, email: false },
    urgent: { inApp: true, email: true },
    tasks: { inApp: true, email: true },
  });

  const setChannel = (key, channel, value) =>
    setPrefs((p) => ({ ...p, [key]: { ...p[key], [channel]: value } }));

  return (
    <Section title="Notifications" description="Choose what you hear about and how it reaches you.">
      <div className="space-y-1">
        <div className="grid grid-cols-[1fr_72px_72px] gap-4 px-3 pb-2">
          <span />
          <span className={`${labelCls} text-center`}>In app</span>
          <span className={`${labelCls} text-center`}>Email</span>
        </div>
        {NOTIF_ITEMS.map((n) => (
          <div key={n.key} className="grid grid-cols-[1fr_72px_72px] items-center gap-4 rounded-[10px] px-3 py-3 hover:bg-[#141416]">
            <div>
              <p className="text-sm text-[#f4f4f5]">{n.label}</p>
              <p className="text-xs text-[#71717a] mt-0.5">{n.desc}</p>
            </div>
            <div className="flex justify-center">
              <Toggle
                label={`${n.label} in app`}
                checked={prefs[n.key].inApp}
                disabled={n.locked}
                onChange={(v) => setChannel(n.key, "inApp", v)}
              />
            </div>
            <div className="flex justify-center">
              <Toggle
                label={`${n.label} by email`}
                checked={prefs[n.key].email}
                disabled={n.locked}
                onChange={(v) => setChannel(n.key, "email", v)}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-end">
        <button onClick={() => onSaved("Notification preferences saved")} className={btnPrimary}>Save changes</button>
      </div>
    </Section>
  );
}

function AppearanceSection({ onSaved }) {
  const [theme, setTheme] = useState("dark");
  const [sidebar, setSidebar] = useState("expanded");
  const [textSize, setTextSize] = useState("medium");

  const sizes = { small: 14, medium: 16, large: 18 };

  return (
    <Section title="Appearance" description="Adjust how KAVACH looks on this device.">
      <Field label="Theme">
        <Segmented
          value={theme}
          onChange={setTheme}
          options={[
            { value: "dark", label: "Dark" },
            { value: "light", label: "Light" },
            { value: "system", label: "System" },
          ]}
        />
        {theme === "light" && (
          <p className="text-xs text-[#52525b]">Light theme is saved to your profile. The interface currently renders in dark only.</p>
        )}
      </Field>

      <Field label="Sidebar on load">
        <Segmented
          value={sidebar}
          onChange={setSidebar}
          options={[
            { value: "expanded", label: "Expanded" },
            { value: "collapsed", label: "Collapsed" },
          ]}
        />
      </Field>

      <Field label="Text size">
        <Segmented
          value={textSize}
          onChange={setTextSize}
          options={[
            { value: "small", label: "Small" },
            { value: "medium", label: "Medium" },
            { value: "large", label: "Large" },
          ]}
        />
        <div className="mt-3 rounded-[10px] border border-[#222226] bg-[#0b0b0c] p-4">
          <p className="font-semibold text-[#fafafa]" style={{ fontSize: sizes[textSize] + 2 }}>Preview heading</p>
          <p className="text-[#a1a1aa] mt-1" style={{ fontSize: sizes[textSize] }}>
            Case updates and incident details will look like this.
          </p>
        </div>
      </Field>

      <div className="flex justify-end">
        <button
          onClick={() => onSaved("Appearance saved")}
          className={btnPrimary}
        >
          Save changes
        </button>
      </div>
    </Section>
  );
}

function JurisdictionSection({ isAdmin, onSaved }) {
  const [form, setForm] = useState({
    station: CURRENT_USER.station,
    district: CURRENT_USER.district,
    operational: "Kolkata South – Ballygunge & Gariahat belt",
  });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  if (!isAdmin) {
    return (
      <Section title="Jurisdiction" description="Your assigned station and area of operation.">
        <div>
          <InfoRow label="Assigned station">{form.station}</InfoRow>
          <InfoRow label="District">{form.district}</InfoRow>
          <InfoRow label="Operational area">{form.operational}</InfoRow>
        </div>
        <LockedNote>Jurisdiction is assigned by an administrator. Contact your station admin to request a change.</LockedNote>
      </Section>
    );
  }

  return (
    <Section title="Jurisdiction" description="Assign this officer's station, district and operational area.">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Assigned station">
          <select className={input} value={form.station} onChange={set("station")}>
            {STATIONS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="District">
          <select className={input} value={form.district} onChange={set("district")}>
            {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </Field>
        <div className="md:col-span-2">
          <Field label="Operational area">
            <input className={input} value={form.operational} onChange={set("operational")} />
          </Field>
        </div>
      </div>
      <div className="flex justify-end">
        <button onClick={() => onSaved("Jurisdiction assignment saved")} className={btnPrimary}>Save assignment</button>
      </div>
    </Section>
  );
}

function RolesSection({ onSaved }) {
  const [perms, setPerms] = useState(INITIAL_PERMS);

  const toggle = (rank, perm) =>
    setPerms((p) => ({
      ...p,
      [rank]: p[rank].includes(perm) ? p[rank].filter((x) => x !== perm) : [...p[rank], perm],
    }));

  return (
    <Section title="Roles & permissions" description="Set what each rank can access. Changes apply on the officer's next sign-in.">
      <div className="overflow-x-auto -mx-2">
        <table className="w-full min-w-[900px] text-sm">
          <thead>
            <tr className="border-b border-[#1f1f23]">
              <th className={`${labelCls} text-left font-normal py-2 px-2 w-44`}>Rank</th>
              {PERMISSIONS.map((p) => (
                <th key={p} className="px-2 py-2 text-[11px] font-normal text-[#a1a1aa] align-bottom">{p}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {RANKS.map((rank) => {
              const locked = rank === "Administrator";
              return (
                <tr key={rank} className="border-b border-[#1a1a1d] last:border-0">
                  <td className="py-3 px-2 text-[#f4f4f5]">{rank}</td>
                  {PERMISSIONS.map((perm) => (
                    <td key={perm} className="text-center px-2">
                      <input
                        type="checkbox"
                        aria-label={`${rank}: ${perm}`}
                        checked={perms[rank].includes(perm)}
                        disabled={locked}
                        onChange={() => toggle(rank, perm)}
                        className="accent-[#f4f4f5] w-4 h-4 disabled:opacity-40"
                      />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <LockedNote>The Administrator row is fixed and cannot be reduced, so at least one account can always manage access.</LockedNote>
      <div className="flex justify-end">
        <button onClick={() => onSaved("Role permissions updated")} className={btnPrimary}>Save permissions</button>
      </div>
    </Section>
  );
}

function PrivacySection({ isAdmin, onSaved }) {
  const [retention, setRetention] = useState("3 years");
  const [allowExport, setAllowExport] = useState(true);
  const [requireApproval, setRequireApproval] = useState(true);
  const [format, setFormat] = useState("PDF");

  return (
    <Section title="Data & privacy" description="Retention policy and how records may be exported.">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Data retention period">
          <select className={input} value={retention} onChange={(e) => setRetention(e.target.value)} disabled={!isAdmin}>
            {["90 days", "1 year", "3 years", "7 years"].map((r) => <option key={r}>{r}</option>)}
          </select>
        </Field>
        <Field label="Default export format">
          <select className={input} value={format} onChange={(e) => setFormat(e.target.value)}>
            {["PDF", "CSV", "XLSX"].map((f) => <option key={f}>{f}</option>)}
          </select>
        </Field>
      </div>

      <div className="divide-y divide-[#1a1a1d]">
        <div className="flex items-center justify-between gap-4 py-4">
          <div>
            <p className="text-sm text-[#f4f4f5]">Allow exporting records</p>
            <p className="text-xs text-[#71717a] mt-0.5">Lets you download case files and incident reports.</p>
          </div>
          <Toggle label="Allow exporting records" checked={allowExport} onChange={setAllowExport} />
        </div>
        <div className="flex items-center justify-between gap-4 py-4">
          <div>
            <p className="text-sm text-[#f4f4f5]">Require supervisor approval for exports</p>
            <p className="text-xs text-[#71717a] mt-0.5">Exports wait for approval before they are released.</p>
          </div>
          <Toggle
            label="Require supervisor approval"
            checked={requireApproval}
            disabled={!isAdmin}
            onChange={setRequireApproval}
          />
        </div>
      </div>

      {!isAdmin && <LockedNote>Retention and approval rules are set by administrators.</LockedNote>}

      <div className="flex justify-end">
        <button onClick={() => onSaved("Privacy preferences saved")} className={btnPrimary}>Save changes</button>
      </div>
    </Section>
  );
}

function AuditSection({ isAdmin }) {
  const [scope, setScope] = useState("own");
  const [search, setSearch] = useState("");

  const visible = AUDIT_EVENTS.filter((e) => {
    const inScope = !isAdmin || scope === "all" ? (isAdmin ? true : e.by === CURRENT_USER.name) : e.by === CURRENT_USER.name;
    const q = search.trim().toLowerCase();
    return inScope && (!q || e.action.toLowerCase().includes(q) || e.by.toLowerCase().includes(q));
  });

  return (
    <Section
      title="Audit logs"
      description={isAdmin
        ? "Login activity, record access and modifications across all officers."
        : "Your login activity, record access and changes."}
    >
      <div className="grid gap-3 md:grid-cols-[1fr_200px]">
        <input
          className={input}
          placeholder="Search actions or officers"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search audit logs"
        />
        {isAdmin ? (
          <select className={input} value={scope} onChange={(e) => setScope(e.target.value)} aria-label="Scope">
            <option value="all">All officers</option>
            <option value="own">My activity</option>
          </select>
        ) : (
          <input className={input} value="My activity" disabled aria-label="Scope" />
        )}
      </div>

      {visible.length === 0 ? (
        <p className="text-sm text-[#52525b] text-center py-8">No matching events.</p>
      ) : (
        <ul className="divide-y divide-[#1a1a1d]">
          {visible.map((e, i) => (
            <li key={i} className="py-3 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm text-[#e4e4e7]">{e.action}</p>
                <p className="text-xs text-[#71717a] font-mono mt-1">{e.at} · {e.by}</p>
              </div>
              <span className="shrink-0 rounded-md border border-zinc-700 bg-zinc-800/60 px-2 py-0.5 text-[11px] font-semibold text-[#a1a1aa]">
                {e.type}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

function SystemPrefsSection({ onSaved }) {
  const [prefs, setPrefs] = useState({
    date: "DD MMM YYYY",
    time: "24-hour",
    language: "English",
    timezone: "Asia/Kolkata (IST, UTC+5:30)",
  });
  const set = (k) => (e) => setPrefs((p) => ({ ...p, [k]: e.target.value }));

  return (
    <Section title="System preferences" description="How dates, times and text are shown to you.">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Date format">
          <select className={input} value={prefs.date} onChange={set("date")}>
            {["DD MMM YYYY", "DD/MM/YYYY", "YYYY-MM-DD"].map((d) => <option key={d}>{d}</option>)}
          </select>
        </Field>
        <Field label="Time format">
          <select className={input} value={prefs.time} onChange={set("time")}>
            {["24-hour", "12-hour"].map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Language">
          <select className={input} value={prefs.language} onChange={set("language")}>
            {["English", "বাংলা (Bengali)", "हिन्दी (Hindi)"].map((l) => <option key={l}>{l}</option>)}
          </select>
        </Field>
        <Field label="Timezone">
          <select className={input} value={prefs.timezone} onChange={set("timezone")}>
            {["Asia/Kolkata (IST, UTC+5:30)", "UTC"].map((z) => <option key={z}>{z}</option>)}
          </select>
        </Field>
      </div>
      <div className="flex justify-end">
        <button onClick={() => onSaved("System preferences saved")} className={btnPrimary}>Save changes</button>
      </div>
    </Section>
  );
}

function SystemInfoSection({ onSaved }) {
  const rows = [
    { label: "Application version", value: `${SYSTEM.version} (build ${SYSTEM.build})` },
    { label: "Environment", value: SYSTEM.environment },
    { label: "Server status", value: SYSTEM.server, dot: "bg-emerald-400" },
    { label: "Database", value: SYSTEM.database, dot: "bg-emerald-400" },
    { label: "Last backup", value: SYSTEM.lastBackup },
    { label: "Uptime", value: SYSTEM.uptime },
  ];

  return (
    <Section title="System information" description="Version and health of the KAVACH platform.">
      <div>
        {rows.map((r) => (
          <InfoRow key={r.label} label={r.label}>
            <span className="inline-flex items-center gap-2">
              {r.dot && <span className={`h-1.5 w-1.5 rounded-full ${r.dot}`} />}
              {r.value}
            </span>
          </InfoRow>
        ))}
      </div>
      <div className="flex justify-end">
        <button onClick={() => onSaved("System status refreshed")} className={btnGhost}>Refresh status</button>
      </div>
    </Section>
  );
}

/* ---------- Page ---------- */

export default function Setting() {
  const [role, setRole] = useState("Officer");
  const [active, setActive] = useState("profile");
  const [notice, setNotice] = useState("");
  const isAdmin = role === "Administrator";

  const visibleNav = NAV.map((g) => ({
    ...g,
    items: g.items.filter((i) => !i.adminOnly || isAdmin),
  })).filter((g) => g.items.length);

  const allowedIds = visibleNav.flatMap((g) => g.items.map((i) => i.id));
  const current = allowedIds.includes(active) ? active : "profile";

  const saved = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 2500);
  };

  const content = {
    profile: <ProfileSection onSaved={saved} />,
    security: <SecuritySection onSaved={saved} />,
    sessions: <SessionsSection onSaved={saved} />,
    notifications: <NotificationsSection onSaved={saved} />,
    appearance: <AppearanceSection onSaved={saved} />,
    jurisdiction: <JurisdictionSection isAdmin={isAdmin} onSaved={saved} />,
    roles: isAdmin ? <RolesSection onSaved={saved} /> : null,
    privacy: <PrivacySection isAdmin={isAdmin} onSaved={saved} />,
    audit: <AuditSection isAdmin={isAdmin} />,
    system: <SystemPrefsSection onSaved={saved} />,
    info: <SystemInfoSection onSaved={saved} />,
  };

  return (
    <div className="px-6 py-8 md:px-10 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={labelCls}>Account</p>
          <h1 className="text-3xl font-bold text-white mt-1">Settings</h1>
          <p className="text-sm text-[#71717a] mt-1.5">Manage your profile, security, preferences and system configuration.</p>
        </div>
        <div className="space-y-1.5">
          <p className={labelCls}>Viewing as (demo)</p>
          <Segmented
            value={role}
            onChange={(r) => { setRole(r); setActive("profile"); }}
            options={[
              { value: "Officer", label: "Officer" },
              { value: "Administrator", label: "Administrator" },
            ]}
          />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[220px_1fr] items-start">
        {/* Vertical menu */}
        <nav className={`${panel} p-2 md:sticky md:top-24`} aria-label="Settings sections">
          {visibleNav.map((g) => (
            <div key={g.group} className="mb-2 last:mb-0">
              <p className={`${labelCls} px-3 pt-3 pb-1.5`}>{g.group}</p>
              {g.items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActive(item.id)}
                  aria-current={current === item.id ? "page" : undefined}
                  className={`w-full flex items-center justify-between h-9 px-3 rounded-[8px] text-sm text-left transition-colors ${
                    current === item.id
                      ? "bg-[#1a1a1d] text-white"
                      : "text-[#a1a1aa] hover:text-white hover:bg-[#141416]"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.adminOnly && <span className="text-[10px] uppercase tracking-wide text-[#52525b]">Admin</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>

        {/* Content */}
        <div className="min-w-0">{content[current]}</div>
      </div>

      {notice && (
        <div className="fixed bottom-6 right-6 z-[60] rounded-[10px] border border-[#222226] bg-[#141416] px-4 py-2.5 text-sm text-[#f4f4f5] shadow-[0_20px_40px_-12px_rgba(0,0,0,0.8)]">
          ✓ {notice}
        </div>
      )}
    </div>
  );
}