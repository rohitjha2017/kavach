import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Radio,
  FolderKanban,
  Map,
  ChartNoAxesCombined,
  BrainCircuit,
  Users,
  Settings,
  Shield,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  LogOut,
} from "lucide-react";

const navigation = [
  {
    section: "Overview",
    items: [{ name: "Dashboard", path: "/Dashboard", icon: LayoutDashboard }],
  },
  {
    section: "Operations",
    items: [
      { name: "Incidents", path: "/incidents", icon: Radio },
      { name: "Case Management", path: "/cases", icon: FolderKanban },
      { name: "Crime Map", path: "/map", icon: Map },
    ],
  },
  {
    section: "Intelligence",
    items: [
      { name: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
      { name: "AI Intelligence", path: "/intelligence", icon: BrainCircuit },
    ],
  },
  {
    section: "Administration",
    items: [
      { name: "Officers", path: "/officers", icon: Users },
      { name: "Settings", path: "/settings", icon: Settings },
    ],
  },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close the mobile drawer with the Escape key
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setMobileOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-black text-zinc-200 md:hidden"
        aria-label="Open navigation"
      >
        <Menu size={20} />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation overlay"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col
          border-r border-zinc-900 bg-black text-zinc-400
          transition-[width,transform] duration-300 ease-in-out
          ${collapsed ? "md:w-[80px]" : "md:w-[264px]"}
          w-[264px]
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
        `}
      >
        {/* Brand */}
        <div className="flex h-[72px] items-center justify-between px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-black">
              <Shield size={19} strokeWidth={2.4} />
            </div>

            {(!collapsed || mobileOpen) && (
              <div className="min-w-0">
                <h1 className="text-[15px] font-semibold tracking-[0.18em] text-white">
                  KAVACH
                </h1>
                <p className="text-[10px] tracking-[0.2em] text-zinc-600">
                  POLICE INTELLIGENCE
                </p>
              </div>
            )}
          </div>

          {/* Mobile close */}
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-900 hover:text-white md:hidden"
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>

          {/* Desktop collapse */}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-900 hover:text-white md:block"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 pb-4">
          {navigation.map((group) => (
            <div key={group.section} className="mb-6">
              {!collapsed && (
                <p className="mb-2 px-3 text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-600">
                  {group.section}
                </p>
              )}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === "/"}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? item.name : undefined}
                      className={({ isActive }) =>
                        `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200
                        ${collapsed ? "md:justify-center" : ""}
                        ${
                          isActive
                            ? "bg-zinc-900 text-white"
                            : "text-zinc-500 hover:bg-zinc-950 hover:text-zinc-200"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {/* Active accent bar */}
                          <span
                            className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-white transition-opacity ${
                              isActive ? "opacity-100" : "opacity-0"
                            }`}
                          />
                          <Icon size={18} className="shrink-0" />
                          {(!collapsed || mobileOpen) && (
                            <span className="truncate">{item.name}</span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="space-y-3 border-t border-zinc-900 p-4">
          {!collapsed || mobileOpen ? (
            <div className="flex items-center gap-2 rounded-xl border border-zinc-900 bg-zinc-950 px-3 py-2.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold tracking-wider text-zinc-300">
                  DEMO ENVIRONMENT
                </p>
                <p className="text-[10px] text-zinc-600">Prototype · Development</p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
            </div>
          )}

          {/* Profile */}
          <div
            className={`flex items-center gap-3 rounded-xl p-2 transition hover:bg-zinc-950 ${
              collapsed && !mobileOpen ? "justify-center" : ""
            }`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-xs font-semibold text-white ring-1 ring-zinc-700">
              AD
            </div>

            {(!collapsed || mobileOpen) && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-white">Administrator</p>
                  <p className="text-[11px] text-zinc-600">System Admin</p>
                </div>
                <button
                  className="rounded-lg p-1.5 text-zinc-600 transition hover:bg-zinc-900 hover:text-white"
                  aria-label="Log out"
                >
                  <LogOut size={16} />
                </button>
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}