import { useNavigate } from "react-router-dom";
import React, { useEffect, useRef, useState } from "react";

/* ---------- Mock data (replace with your API data) ---------- */

const JURISDICTIONS = [
  { id: "ks", name: "Kolkata South", station: "Lake Market PS" },
  { id: "kn", name: "Kolkata North", station: "Shyambazar PS" },
  { id: "ce", name: "Central Division", station: "Hare Street PS" },
  { id: "sl", name: "Salt Lake", station: "Bidhannagar PS" },
];

const NOTIFICATIONS = [
  { id: 1, type: "urgent", title: "Armed robbery reported", meta: "Kolkata South · 4 min ago", unread: true },
  { id: 2, type: "incident", title: "New incident registered", meta: "INC-24-1193 · 18 min ago", unread: true },
  { id: 3, type: "assignment", title: "Case assigned to you", meta: "CASE-24-0817 · 1 hr ago", unread: false },
];

const TAGS = {
  urgent: { label: "Urgent", color: "#f87171", bg: "rgba(248,113,113,0.12)" },
  incident: { label: "Incident", color: "#fbbf24", bg: "rgba(251,191,36,0.12)" },
  assignment: { label: "Assignment", color: "#86efac", bg: "rgba(134,239,172,0.12)" },
};

const TABS = ["Dashboard", "Incidents", "Cases", "Crime Map"];

const CREATE_ACTIONS = [
  { id: "incident", label: "Register incident", hint: "Log a new incident report" },
  { id: "case", label: "Create case", hint: "Open a case from incidents" },
  { id: "evidence", label: "Upload evidence", hint: "Attach files to a case" },
];

/* ---------- Icons ---------- */

const Icon = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);

const IconSearch = () => (
  <Icon size={16} d={<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>} />
);
const IconBell = () => (
  <Icon d={<><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></>} />
);
const IconPlus = () => <Icon d={<path d="M12 5v14M5 12h14" />} />;
const IconChevron = () => <Icon size={14} d={<path d="m6 9 6 6 6-6" />} />;
const IconPin = () => (
  <Icon size={16} d={<><path d="M12 21s-7-6.2-7-11.5a7 7 0 1 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>} />
);
const IconSettings = () => (
  <Icon size={16} d={<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></>} />
);
const IconLogout = () => (
  <Icon size={16} d={<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5M21 12H9" /></>} />
);

/* ---------- Helper: close dropdowns on outside click / Escape ---------- */

function useDismiss(ref, onDismiss) {
  useEffect(() => {
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onDismiss();
    };
    const onKey = (e) => e.key === "Escape" && onDismiss();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref, onDismiss]);
}

/* ---------- Navbar ---------- */

export default function Navbar({
  activeTab = "Dashboard",
  onTabChange = () => {},
  onCreate = () => {},
  onLogout = () => {},
  onSearch = () => {},
  isLoggedIn = false,
  officer = { name: "Officer Arjun Sen", designation: "Sub-Inspector", initials: "AS" },
}) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(null); // 'jur' | 'notif' | 'create' | 'profile' | null
  const [jurisdiction, setJurisdiction] = useState(JURISDICTIONS[0]);
  const [notifs, setNotifs] = useState(NOTIFICATIONS);
  const [query, setQuery] = useState("");

  const jurRef = useRef(null);
  const notifRef = useRef(null);
  const createRef = useRef(null);
  const profileRef = useRef(null);

  useDismiss(jurRef, () => open === "jur" && setOpen(null));
  useDismiss(notifRef, () => open === "notif" && setOpen(null));
  useDismiss(createRef, () => open === "create" && setOpen(null));
  useDismiss(profileRef, () => open === "profile" && setOpen(null));

  const unreadCount = notifs.filter((n) => n.unread).length;
  const toggle = (key) => setOpen((cur) => (cur === key ? null : key));
  const markAllRead = () => setNotifs((ns) => ns.map((n) => ({ ...n, unread: false })));

  return (
    <header className="kv-nav">
      <style>{CSS}</style>

      {/* Left: jurisdiction selector + tabs */}
      <div className="kv-left">
        <div className="kv-dropdown" ref={jurRef}>
          <button
            className="kv-pill"
            onClick={() => toggle("jur")}
            aria-haspopup="listbox"
            aria-expanded={open === "jur"}
          >
            <span className="kv-pill-icon"><IconPin /></span>
            <span className="kv-pill-text">
              <span className="kv-pill-label">Jurisdiction</span>
              <span className="kv-pill-value">{jurisdiction.name}</span>
            </span>
            <span className={`kv-chev ${open === "jur" ? "is-open" : ""}`}><IconChevron /></span>
          </button>

          {open === "jur" && (
            <div className="kv-menu kv-menu-jur" role="listbox">
              <div className="kv-menu-title">Switch station</div>
              {JURISDICTIONS.map((j) => (
                <button
                  key={j.id}
                  role="option"
                  aria-selected={j.id === jurisdiction.id}
                  className={`kv-item ${j.id === jurisdiction.id ? "is-selected" : ""}`}
                  onClick={() => { setJurisdiction(j); setOpen(null); }}
                >
                  <span>
                    <span className="kv-item-title">{j.name}</span>
                    <span className="kv-item-sub">{j.station}</span>
                  </span>
                  {j.id === jurisdiction.id && <span className="kv-check">●</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        <nav className="kv-tabs" aria-label="Primary">
          {TABS.map((tab) => (
            <button
              key={tab}
              className={`kv-tab ${activeTab === tab ? "is-active" : ""}`}
              onClick={() => onTabChange(tab)}
              aria-current={activeTab === tab ? "page" : undefined}
            >
              {tab}
              {activeTab === tab && <span className="kv-glow" aria-hidden="true" />}
            </button>
          ))}
        </nav>
      </div>

      {/* Search */}
      <form
        className="kv-search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (query.trim()) onSearch(query.trim());
        }}
      >
        <IconSearch />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search people, plates, evidence IDs"
          aria-label="Search people, plates, evidence IDs"
        />
      </form>

      {/* Right: auth or logged-in controls */}
      <div className="kv-right">
        {isLoggedIn ? (
          <>
            {/* Quick Create */}
            <div className="kv-dropdown" ref={createRef}>
              <button className="kv-icon-btn kv-create" onClick={() => toggle("create")} aria-label="Quick create">
                <IconPlus />
              </button>
              {open === "create" && (
                <div className="kv-menu kv-menu-right">
                  <div className="kv-menu-title">Quick create</div>
                  {CREATE_ACTIONS.map((a) => (
                    <button
                      key={a.id}
                      className="kv-item"
                      onClick={() => { onCreate(a.id); setOpen(null); }}
                    >
                      <span>
                        <span className="kv-item-title">{a.label}</span>
                        <span className="kv-item-sub">{a.hint}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="kv-dropdown" ref={notifRef}>
              <button className="kv-icon-btn" onClick={() => toggle("notif")} aria-label="Notifications">
                <IconBell />
                {unreadCount > 0 && <span className="kv-badge">{unreadCount}</span>}
              </button>
              {open === "notif" && (
                <div className="kv-menu kv-menu-right kv-menu-wide">
                  <div className="kv-menu-title kv-row-between">
                    <span>Notifications</span>
                    {unreadCount > 0 && (
                      <button className="kv-link" onClick={markAllRead}>Mark all read</button>
                    )}
                  </div>
                  {notifs.map((n) => (
                    <div key={n.id} className={`kv-notif ${n.unread ? "is-unread" : ""}`}>
                      <span className="kv-notif-dot" aria-hidden="true" />
                      <div className="kv-notif-body">
                        <div className="kv-notif-top">
                          <span className="kv-item-title">{n.title}</span>
                          <span
                            className="kv-tag"
                            style={{ color: TAGS[n.type].color, background: TAGS[n.type].bg }}
                          >
                            {TAGS[n.type].label}
                          </span>
                        </div>
                        <span className="kv-item-sub">{n.meta}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* User profile */}
            <div className="kv-dropdown" ref={profileRef}>
              <button
                className="kv-profile"
                onClick={() => toggle("profile")}
                aria-haspopup="menu"
                aria-expanded={open === "profile"}
              >
                <span className="kv-avatar">{officer.initials}</span>
                <span className="kv-profile-text">
                  <span className="kv-profile-name">{officer.name}</span>
                  <span className="kv-profile-role">{officer.designation}</span>
                </span>
                <span className={`kv-chev ${open === "profile" ? "is-open" : ""}`}><IconChevron /></span>
              </button>
              {open === "profile" && (
                <div className="kv-menu kv-menu-right" role="menu">
                  <div className="kv-menu-header">
                    <span className="kv-avatar kv-avatar-lg">{officer.initials}</span>
                    <div>
                      <div className="kv-item-title">{officer.name}</div>
                      <div className="kv-item-sub">{officer.designation} · {jurisdiction.station}</div>
                    </div>
                  </div>
                  <button className="kv-item kv-item-row" role="menuitem" onClick={() => setOpen(null)}>
                    <IconSettings /> <span className="kv-item-title">Account settings</span>
                  </button>
                  <button
                    className="kv-item kv-item-row kv-danger"
                    role="menuitem"
                    onClick={() => { setOpen(null); onLogout(); }}
                  >
                    <IconLogout /> <span className="kv-item-title">Log out</span>
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <button className="kv-auth kv-login" onClick={() => navigate("/login")}>Log in</button>
            <button className="kv-auth kv-register" onClick={() => navigate("/register")}>Register</button>
          </>
        )}
      </div>

      <span className="kv-bottom-glow" aria-hidden="true" />
    </header>
  );
}

/* ---------- Styles (matte black, subtle bottom glow) ---------- */

const CSS = `
.kv-nav {
  position: sticky;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 64px;
  padding: 0 20px;
  background: #0b0b0c;
  border-bottom: 1px solid #1a1a1d;
  color: #e4e4e7;
  font-family: inherit;
  box-sizing: border-box;
  top: 0;
  z-index: 30;
}
.kv-bottom-glow {
  position: absolute;
  left: 0; right: 0; bottom: -1px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.18) 50%, transparent);
  pointer-events: none;
}
.kv-left, .kv-right { display: flex; align-items: center; gap: 16px; height: 100%; }
.kv-right { gap: 10px; }

/* Jurisdiction pill */
.kv-pill, .kv-profile {
  display: flex; align-items: center; gap: 10px;
  height: 40px; padding: 0 12px;
  background: #141416; border: 1px solid #222226; border-radius: 10px;
  color: inherit; cursor: pointer; transition: border-color .2s, background .2s;
}
.kv-pill:hover, .kv-profile:hover { border-color: #33333a; background: #17171a; }
.kv-pill-icon { color: #a1a1aa; display: flex; }
.kv-pill-text, .kv-profile-text { display: flex; flex-direction: column; align-items: flex-start; line-height: 1.2; }
.kv-pill-label { font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: #71717a; }
.kv-pill-value { font-size: 13px; font-weight: 500; color: #f4f4f5; }
.kv-chev { display: flex; color: #71717a; transition: transform .2s; }
.kv-chev.is-open { transform: rotate(180deg); }

/* Tabs with glow */
.kv-tabs { display: flex; align-items: stretch; height: 100%; gap: 4px; }
.kv-tab {
  position: relative; background: none; border: 0; padding: 0 12px;
  color: #71717a; font-size: 13px; font-weight: 500; cursor: pointer;
  transition: color .2s;
}
.kv-tab:hover { color: #d4d4d8; }
.kv-tab.is-active { color: #fafafa; }
.kv-glow {
  position: absolute; left: 12px; right: 12px; bottom: -1px; height: 2px;
  background: #f4f4f5; border-radius: 2px;
  box-shadow: 0 0 10px 1px rgba(255,255,255,0.55), 0 6px 18px 2px rgba(255,255,255,0.18);
}

/* Search */
.kv-search {
  flex: 1;
  max-width: 480px;
  display: flex; align-items: center; gap: 10px;
  height: 40px; padding: 0 14px;
  background: #121214; border: 1px solid #222226; border-radius: 10px;
  color: #71717a; transition: border-color .2s, background .2s;
}
.kv-search:focus-within { border-color: #3f3f46; background: #151517; color: #a1a1aa; }
.kv-search input {
  flex: 1; min-width: 0; background: none; border: 0; outline: none;
  color: #f4f4f5; font-size: 13px; font-family: inherit;
}
.kv-search input::placeholder { color: #52525b; }

/* Auth buttons */
.kv-auth {
  height: 40px; padding: 0 16px; border-radius: 10px;
  font-size: 13px; font-weight: 600; font-family: inherit; cursor: pointer;
  transition: background .2s, border-color .2s, color .2s;
}
.kv-login { background: transparent; border: 1px solid #222226; color: #d4d4d8; }
.kv-login:hover { border-color: #3f3f46; color: #fafafa; }
.kv-register { background: #f4f4f5; border: 1px solid #f4f4f5; color: #0b0b0c; }
.kv-register:hover { background: #ffffff; }

/* Icon buttons */
.kv-icon-btn {
  position: relative; display: flex; align-items: center; justify-content: center;
  width: 40px; height: 40px; background: #141416; border: 1px solid #222226;
  border-radius: 10px; color: #d4d4d8; cursor: pointer; transition: background .2s, border-color .2s;
}
.kv-icon-btn:hover { background: #1b1b1e; border-color: #33333a; }
.kv-create { background: #f4f4f5; color: #0b0b0c; border-color: #f4f4f5; }
.kv-create:hover { background: #ffffff; }
.kv-badge {
  position: absolute; top: -5px; right: -5px; min-width: 18px; height: 18px; padding: 0 5px;
  border-radius: 9px; background: #ef4444; color: #fff; font-size: 10px; font-weight: 600;
  display: flex; align-items: center; justify-content: center; border: 2px solid #0b0b0c;
}

/* Profile */
.kv-profile { height: 40px; padding: 0 10px 0 6px; }
.kv-profile-name { font-size: 13px; font-weight: 500; color: #f4f4f5; }
.kv-profile-role { font-size: 11px; color: #71717a; }
.kv-avatar {
  width: 28px; height: 28px; border-radius: 50%; background: #27272a; color: #e4e4e7;
  font-size: 11px; font-weight: 600; display: flex; align-items: center; justify-content: center;
  border: 1px solid #3f3f46; flex-shrink: 0;
}
.kv-avatar-lg { width: 40px; height: 40px; font-size: 13px; }

/* Dropdowns */
.kv-dropdown { position: relative; height: 100%; display: flex; align-items: center; }
.kv-menu {
  position: absolute; top: calc(100% + 10px); left: 0; z-index: 50;
  min-width: 260px; padding: 6px; background: #0f0f11; border: 1px solid #222226;
  border-radius: 12px; box-shadow: 0 20px 40px -12px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.02);
  animation: kv-in .15s ease-out;
}
.kv-menu-right { left: auto; right: 0; }
.kv-menu-wide { min-width: 340px; }
.kv-menu-title { padding: 8px 10px 6px; font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: #71717a; }
.kv-menu-header { display: flex; align-items: center; gap: 12px; padding: 10px; border-bottom: 1px solid #1f1f23; margin-bottom: 4px; }
.kv-row-between { display: flex; justify-content: space-between; align-items: center; }
.kv-link { background: none; border: 0; color: #a1a1aa; font-size: 11px; cursor: pointer; text-transform: none; letter-spacing: 0; }
.kv-link:hover { color: #f4f4f5; }

.kv-item {
  width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 9px 10px; background: none; border: 0; border-radius: 8px; color: inherit;
  text-align: left; cursor: pointer; transition: background .15s;
}
.kv-item:hover { background: #1a1a1d; }
.kv-item-row { justify-content: flex-start; color: #d4d4d8; font-size: 13px; }
.kv-item-title { display: block; font-size: 13px; font-weight: 500; color: #f4f4f5; }
.kv-item-sub { display: block; font-size: 11px; color: #71717a; margin-top: 2px; }
.kv-item.is-selected { background: #1a1a1d; }
.kv-check { color: #f4f4f5; font-size: 9px; }
.kv-danger, .kv-danger .kv-item-title { color: #f87171; }

.kv-notif { display: flex; gap: 10px; padding: 10px; border-radius: 8px; }
.kv-notif:hover { background: #1a1a1d; }
.kv-notif-dot { width: 6px; height: 6px; border-radius: 50%; margin-top: 7px; background: transparent; flex-shrink: 0; }
.kv-notif.is-unread .kv-notif-dot { background: #f4f4f5; box-shadow: 0 0 6px rgba(255,255,255,0.6); }
.kv-notif-body { flex: 1; min-width: 0; }
.kv-notif-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.kv-tag { font-size: 10px; font-weight: 600; padding: 2px 7px; border-radius: 6px; letter-spacing: .02em; white-space: nowrap; }

@keyframes kv-in { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }

@media (max-width: 900px) {
  .kv-tabs, .kv-profile-text, .kv-pill-text { display: none; }
  .kv-pill, .kv-profile { padding: 0 8px; }
}
`;