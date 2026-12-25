import { Search, Bell, ArrowUpRight, Users, FolderOpen, ShieldCheck } from "lucide-react";
import statue from "../symbol2.jpeg";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];

const metrics = [
  { label: "Active cases", value: "128", icon: FolderOpen },
  { label: "Officers on duty", value: "46", icon: Users },
  { label: "Verified evidence", value: "1,204", icon: ShieldCheck },
];

const recentCases = [
  { id: "CASE-24-0817", title: "kolkata south robbery", status: "Active", tone: "text-amber-300 bg-amber-300/10" },
  { id: "CASE-24-0802", title: "kolkata north, Sector 9", status: "Closed", tone: "text-emerald-300 bg-emerald-300/10" },
  { id: "CASE-24-0790", title: "Fraud investigation", status: "Disputed", tone: "text-red-300 bg-red-300/10" },
];

export default function Dashboard() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black text-white">
      {/* Background statue */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <img
          src={statue}
          alt=""
          className="absolute left-1/2 top-1/2 h-[120vh] w-64 h-auto object-contain -translate-x-1/2 -translate-y-1/2 object-contain opacity-[0.22]"
          style={{
          filter: "grayscale(1) contrast(1.15) brightness(2)",
          mixBlendMode: "screen",
          }}
        />
        {/* Soft silver glow behind the statue, matching the site's ambient light */}
        <div className="absolute left-1/2 top-1/3 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-zinc-300/10 blur-[130px]" />
        {/* Vignette: fades the statue into black at the edges */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.85) 70%, #000 100%)",
          }}
        />
      </div>

      {/* Top bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-6 pb-4 pt-6 md:px-10">
        {/* <div className="flex w-full max-w-md items-center gap-2 rounded-xl border border-zinc-800/80 bg-black/50 px-4 py-2.5 backdrop-blur-md">
          <Search size={16} className="text-zinc-500" />
          <input
            placeholder="Search people, plates, evidence IDs"
            className="w-full bg-transparent text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none"
          />
        </div> */}

        <div className="flex items-center gap-3">
          <button
            className="relative rounded-xl border border-zinc-800/80 bg-black/50 p-2.5 text-zinc-400 backdrop-blur-md transition hover:text-white"
            aria-label="Notifications"
          >
            <Bell size={16} />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-red-500" />
          </button>
          {/* <button className="rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-zinc-200">
            Login / Register
          </button> */}
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-[1440px] space-y-8 px-6 pb-12 md:px-10">
        {/* Hero */}
        <section className="flex flex-col gap-8 pt-12 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-4xl font-semibold uppercase tracking-tight md:whitespace-nowrap md:text-6xl">
              Case overview <span className="text-zinc-500">you can trust</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400">
              Track active investigations, verified evidence, and officer activity in one place.
            </p>
          </div>

          <div className="flex items-end gap-8 border-l border-zinc-800/80 pl-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.25em] text-zinc-500">Justice</p>
              <p className="mt-1 text-sm text-zinc-300">Verified and accountable</p>
            </div>
            <div>
              <p
                className="text-4xl font-semibold tracking-tight"
                style={{ textShadow: "0 0 20px rgba(226,232,240,0.25)" }}
              >
              </p>
              <p className="text-xs text-zinc-500">Satisfied clients</p>
            </div>
            <button
              className="rounded-full bg-white p-3 text-black transition hover:bg-zinc-200"
              aria-label="Open details"
            >
              <ArrowUpRight size={16} />
            </button>
          </div>
        </section>

        {/* Metric cards */}
        <section className="grid gap-4 sm:grid-cols-3">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-2xl border border-zinc-800/80 bg-black/50 p-5 backdrop-blur-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-[0.2em] text-zinc-500">{label}</span>
                <Icon size={16} className="text-zinc-600" />
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
            </div>
          ))}
        </section>

        {/* Chart and recent cases */}
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          {/* Closure statistics */}
          <div className="rounded-2xl border border-zinc-800/80 bg-black/50 p-6 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-200">Closure statistics</p>
                <p className="text-xs text-zinc-500">Cases closed per month</p>
              </div>
              <select className="rounded-lg border border-zinc-800 bg-black px-3 py-1.5 text-xs text-zinc-300 focus:outline-none">
                <option>Yearly</option>
                <option>Monthly</option>
              </select>
            </div>

            <svg viewBox="0 0 600 180" className="mt-6 w-full">
              <defs>
                <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e4e4e7" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#e4e4e7" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0 110 C 80 30, 140 30, 200 100 S 320 170, 400 90 S 520 20, 600 70 L600 180 L0 180 Z"
                fill="url(#fade)"
              />
              <path
                d="M0 110 C 80 30, 140 30, 200 100 S 320 170, 400 90 S 520 20, 600 70"
                fill="none"
                stroke="#e4e4e7"
                strokeWidth="2"
                style={{ filter: "drop-shadow(0 0 6px rgba(226,232,240,0.6))" }}
              />
              <circle cx="400" cy="90" r="5" fill="#000" stroke="#e4e4e7" strokeWidth="2" />
            </svg>

            <div className="mt-2 flex justify-between text-[11px] text-zinc-500">
              {months.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
          </div>

          {/* Recent cases */}
          <div className="rounded-2xl border border-zinc-800/80 bg-black/50 p-6 backdrop-blur-md">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-medium text-zinc-200">Recent cases</p>
              <button className="flex items-center gap-1 text-xs text-zinc-400 transition hover:text-white">
                View all <ArrowUpRight size={14} />
              </button>
            </div>

            <ul className="divide-y divide-zinc-800/80">
              {recentCases.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-zinc-200">{c.title}</p>
                    <p className="font-mono text-[11px] text-zinc-500">{c.id}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-[11px] font-medium ${c.tone}`}>
                    {c.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}