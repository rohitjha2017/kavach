import { Link } from "react-router-dom";

const styles = `
  * { box-sizing: border-box; }

  .kv {
    min-height: 100vh;
    background: #0a0a0a;
    color: #f2f2f2;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    overflow-x: hidden;
  }

  .kv-nav {
    position: sticky;
    top: 0;
    z-index: 10;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 18px 48px;
    background: rgba(10, 10, 10, 0.8);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid #1c1c1c;
  }

  .kv-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 700;
    letter-spacing: 2px;
    font-size: 0.95rem;
  }

  .kv-mark {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: 1px solid #2a2a2a;
    background: #141414;
    display: grid;
    place-items: center;
  }

  .kv-nav-actions { display: flex; gap: 10px; }

  .kv-hero {
    position: relative;
    text-align: center;
    padding: 110px 24px 90px;
    background:
      radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.08), transparent 60%),
      radial-gradient(ellipse at 50% 100%, rgba(255,255,255,0.04), transparent 50%);
  }

  .kv-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 14px;
    border: 1px solid #2a2a2a;
    border-radius: 999px;
    font-size: 0.7rem;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: #a3a3a3;
    background: #111;
  }

  .kv-hero h1 {
    font-size: clamp(2.2rem, 5.5vw, 4rem);
    font-weight: 700;
    line-height: 1.1;
    margin: 24px auto 0;
    max-width: 880px;
    letter-spacing: -0.5px;
  }

  .kv-hero h1 span { color: #7a7a7a; }

  .kv-tagline {
    margin: 22px 0 0;
    font-size: 1.05rem;
    color: #a3a3a3;
    letter-spacing: 0.5px;
  }

  .kv-desc {
    max-width: 640px;
    margin: 20px auto 0;
    color: #8a8a8a;
    line-height: 1.7;
    font-size: 0.98rem;
  }

  .kv-glow {
    width: 76px;
    height: 76px;
    margin: 48px auto 0;
    border-radius: 18px;
    border: 1px solid #2a2a2a;
    background: #141414;
    display: grid;
    place-items: center;
    box-shadow: 0 0 60px rgba(255,255,255,0.12);
  }

  .kv-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 12px 26px;
    border-radius: 999px;
    font-size: 0.92rem;
    font-weight: 600;
    text-decoration: none;
    transition: all 0.2s ease;
    border: 1px solid transparent;
    cursor: pointer;
  }

  .kv-btn-solid { background: #f5f5f5; color: #0a0a0a; }
  .kv-btn-solid:hover { background: #ffffff; transform: translateY(-1px); }

  .kv-btn-ghost { border-color: #2a2a2a; color: #f2f2f2; background: transparent; }
  .kv-btn-ghost:hover { background: #151515; }

  .kv-cta { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-top: 32px; }

  .kv-section {
    padding: 96px 24px;
    text-align: center;
    border-top: 1px solid #161616;
  }

  .kv-section h2 {
    font-size: clamp(1.7rem, 3.5vw, 2.5rem);
    font-weight: 700;
    margin: 18px 0 0;
    letter-spacing: -0.3px;
  }

  .kv-sub {
    max-width: 620px;
    margin: 14px auto 0;
    color: #8a8a8a;
    line-height: 1.7;
    font-size: 0.95rem;
  }

  .kv-grid {
    max-width: 1080px;
    margin: 52px auto 0;
    display: grid;
    gap: 16px;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    text-align: left;
  }

  .kv-card {
    padding: 26px;
    border-radius: 16px;
    background: #111111;
    border: 1px solid #1e1e1e;
    transition: border-color 0.2s ease, transform 0.2s ease;
  }

  .kv-card:hover { border-color: #333; transform: translateY(-2px); }

  .kv-icon {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    background: #181818;
    border: 1px solid #2a2a2a;
    display: grid;
    place-items: center;
    margin-bottom: 18px;
  }

  .kv-card h3 { font-size: 1rem; margin: 0 0 8px; font-weight: 600; }
  .kv-card p { margin: 0; color: #8a8a8a; font-size: 0.9rem; line-height: 1.6; }

  .kv-objective {
    max-width: 760px;
    margin: 0 auto;
    padding: 28px 32px;
    border-radius: 16px;
    border: 1px solid #1e1e1e;
    background: #0e0e0e;
    color: #bdbdbd;
    line-height: 1.8;
    font-size: 0.98rem;
  }

  .kv-footer {
    padding: 40px 24px;
    text-align: center;
    border-top: 1px solid #161616;
    color: #6b6b6b;
    font-size: 0.85rem;
  }

  .kv-footer strong { color: #d4d4d4; letter-spacing: 1px; }

  @media (max-width: 640px) {
    .kv-nav { padding: 16px 20px; }
    .kv-hero { padding: 80px 20px 70px; }
  }
`;

const icons = {
  case: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4d4d4" strokeWidth="1.6">
      <rect x="3" y="5" width="18" height="15" rx="2" />
      <path d="M8 5V3h8v2M3 11h18" />
    </svg>
  ),
  ai: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4d4d4" strokeWidth="1.6">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
    </svg>
  ),
  records: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4d4d4" strokeWidth="1.6">
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </svg>
  ),
  map: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4d4d4" strokeWidth="1.6">
      <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  ),
  chart: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4d4d4" strokeWidth="1.6">
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </svg>
  ),
  shield: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4d4d4" strokeWidth="1.6">
      <path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
};

const capabilities = [
  { icon: "case", title: "Centralized Case Management", text: "One place to track crimes, cases and investigative progress." },
  { icon: "ai", title: "AI-Assisted Investigation", text: "Pattern recognition to surface links that support investigators." },
  { icon: "records", title: "Records & Evidence", text: "Structured criminal records and evidence management." },
  { icon: "map", title: "Geospatial Crime Mapping", text: "Map incidents and identify hotspots across regions." },
  { icon: "chart", title: "Crime Analytics", text: "Intelligence reports built from data-driven insights." },
  { icon: "shield", title: "Role-Based Access & Audit", text: "Controlled access and audit logging for every action." },
];

export default function Landing() {
  return (
    <div className="kv">
      <style>{styles}</style>

      <nav className="kv-nav">
        <div className="kv-brand">
          <span className="kv-mark">{icons.shield}</span>
          KAVACH
        </div>
        <div className="kv-nav-actions">
          <Link to="/login" className="kv-btn kv-btn-ghost">Login</Link>
          <Link to="/register" className="kv-btn kv-btn-solid">Register</Link>
        </div>
      </nav>

      <header className="kv-hero">
        <span className="kv-badge">Police Intelligence Platform</span>
        <h1>
          AI-Powered Police Intelligence <span>& Case Management</span>
        </h1>
        <p className="kv-tagline">Intelligence. Integrity. Justice.</p>
        <p className="kv-desc">
          KAVACH is an integrated law enforcement platform designed to centralize criminal
          records, streamline investigations, manage evidence and provide AI-assisted crime
          intelligence.
        </p>

        <div className="kv-glow">{icons.shield}</div>

        <div className="kv-cta">
          <Link to="/register" className="kv-btn kv-btn-solid">Get started</Link>
          <Link to="/login" className="kv-btn kv-btn-ghost">Login to KAVACH</Link>
        </div>
      </header>

      <section className="kv-section">
        <span className="kv-badge">Overview</span>
        <h2>What is KAVACH?</h2>
        <p className="kv-sub">
          KAVACH aims to enhance operational efficiency through data-driven insights,
          geospatial crime mapping, role-based access control and transparent investigative
          workflows, while keeping final decisions under human authority.
        </p>
      </section>

      <section className="kv-section">
        <span className="kv-badge">Core Capabilities</span>
        <h2>Designed for modern policing</h2>
        <p className="kv-sub">The intended scope of KAVACH.</p>

        <div className="kv-grid">
          {capabilities.map((c) => (
            <div className="kv-card" key={c.title}>
              <div className="kv-icon">{icons[c.icon]}</div>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="kv-section">
        <span className="kv-badge">Objective</span>
        <h2>Bridging policing and technology</h2>
        <p className="kv-sub" style={{ marginBottom: 36 }} />
        <div className="kv-objective">
          To bridge the gap between traditional policing and modern technology, enabling
          smarter, more efficient and accountable law enforcement.
        </div>
        <div className="kv-cta">
          <Link to="/register" className="kv-btn kv-btn-solid">Register now</Link>
          <Link to="/login" className="kv-btn kv-btn-ghost">Login</Link>
        </div>
      </section>

      <footer className="kv-footer">
        <strong>KAVACH</strong> &nbsp;·&nbsp; Intelligence. Integrity. Justice.
      </footer>
    </div>
  );
}