import React, { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Circle,
  CircleMarker,
  Rectangle,
  Polyline,
  Marker,
  Tooltip,
  ZoomControl,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

/* ---------- Config ---------- */

const TODAY = "2026-12-27";
const TODAY_N = Date.parse(`${TODAY}T00:00:00Z`) / 86400000;
const dayToIso = (daysAgo) => new Date((TODAY_N - daysAgo) * 86400000).toISOString().slice(0, 10);

const KOLKATA = [22.5726, 88.3639];
const CELL = 0.004; // heatmap grid size in degrees (about 400 m)

const CATEGORIES = ["Theft", "Robbery", "Assault", "Fraud", "Burglary", "Vandalism", "Cyber crime"];
const CAT_COLOR = {
  Theft: "#38bdf8",
  Robbery: "#f87171",
  Assault: "#fb923c",
  Fraud: "#a78bfa",
  Burglary: "#facc15",
  Vandalism: "#34d399",
  "Cyber crime": "#f472b6",
};

const RISK_STYLE = {
  Low: { color: "#71717a", text: "text-[#a1a1aa]" },
  Moderate: { color: "#facc15", text: "text-yellow-300" },
  Elevated: { color: "#fb923c", text: "text-orange-300" },
  High: { color: "#ef4444", text: "text-red-300" },
};

const CCTV_COLOR = { Online: "#34d399", Maintenance: "#facc15", Offline: "#ef4444" };

const HOUR_WINDOW = {
  Theft: [15, 22],
  Robbery: [18, 23],
  Assault: [19, 23],
  Fraud: [10, 17],
  Burglary: [0, 5],
  Vandalism: [21, 24],
  "Cyber crime": [9, 18],
};

const TIME_BUCKETS = [
  { id: "all", label: "All day", from: 0, to: 24 },
  { id: "night", label: "Night 00–06", from: 0, to: 6 },
  { id: "morning", label: "Morning 06–12", from: 6, to: 12 },
  { id: "afternoon", label: "Afternoon 12–18", from: 12, to: 18 },
  { id: "evening", label: "Evening 18–24", from: 18, to: 24 },
];

const DAY_RANGES = [
  { days: 7, label: "7d" },
  { days: 30, label: "30d" },
  { days: 90, label: "90d" },
  { days: 180, label: "180d" },
];

const LAYER_DEFS = [
  { id: "heat", label: "Crime heatmap", dot: "#f87171" },
  { id: "risk", label: "Historical risk zones", dot: "#fb923c" },
  { id: "deploy", label: "Police deployment", dot: "#f4f4f5" },
  { id: "coverage", label: "Patrol coverage & routes", dot: "#a1a1aa" },
  { id: "cctv", label: "CCTV cameras", dot: "#34d399" },
  { id: "stations", label: "Police stations", dot: "#38bdf8" },
];

/* ---------- Geography (approximate, synthetic jurisdictions) ---------- */

const STATIONS = [
  { id: "lake-market", name: "Lake Market PS", center: [22.5215, 88.3515] },
  { id: "tollygunge", name: "Tollygunge PS", center: [22.4995, 88.3495] },
  { id: "shyambazar", name: "Shyambazar PS", center: [22.601, 88.37] },
  { id: "park-circus", name: "Park Circus PS", center: [22.535, 88.3735] },
  { id: "hare-street", name: "Hare Street PS", center: [22.569, 88.35] },
  { id: "bidhannagar", name: "Bidhannagar PS", center: [22.58, 88.417] },
  { id: "jadavpur", name: "Jadavpur PS", center: [22.4985, 88.371] },
];
const STATION_BY_ID = Object.fromEntries(STATIONS.map((s) => [s.id, s]));

const AREAS = [
  { id: "gariahat", name: "Gariahat", station: "lake-market", center: [22.5186, 88.3658], rate: 14,
    mix: { Theft: 5, Robbery: 3, Assault: 1, Fraud: 1, Burglary: 2, Vandalism: 1, "Cyber crime": 1 } },
  { id: "ballygunge", name: "Ballygunge", station: "lake-market", center: [22.5275, 88.3639], rate: 10,
    mix: { Theft: 3, Robbery: 2, Assault: 1, Fraud: 2, Burglary: 3, Vandalism: 1, "Cyber crime": 2 } },
  { id: "tollygunge", name: "Tollygunge", station: "tollygunge", center: [22.499, 88.35], rate: 12,
    mix: { Theft: 2, Robbery: 1, Assault: 4, Fraud: 1, Burglary: 1, Vandalism: 1, "Cyber crime": 1 } },
  { id: "shyambazar", name: "Shyambazar", station: "shyambazar", center: [22.601, 88.37], rate: 11,
    mix: { Theft: 4, Robbery: 2, Assault: 2, Fraud: 2, Burglary: 1, Vandalism: 2, "Cyber crime": 1 } },
  { id: "park-circus", name: "Park Circus", station: "park-circus", center: [22.535, 88.373], rate: 9,
    mix: { Theft: 2, Robbery: 2, Assault: 2, Fraud: 1, Burglary: 3, Vandalism: 1, "Cyber crime": 1 } },
  { id: "hare-street", name: "Hare Street", station: "hare-street", center: [22.569, 88.35], rate: 8,
    mix: { Theft: 3, Robbery: 1, Assault: 1, Fraud: 3, Burglary: 1, Vandalism: 0.5, "Cyber crime": 2 } },
  { id: "salt-lake", name: "Salt Lake", station: "bidhannagar", center: [22.58, 88.417], rate: 6,
    mix: { Theft: 2, Robbery: 1, Assault: 1, Fraud: 2, Burglary: 2, Vandalism: 1, "Cyber crime": 3 } },
  { id: "jadavpur", name: "Jadavpur", station: "jadavpur", center: [22.4985, 88.371], rate: 9,
    mix: { Theft: 3, Robbery: 1, Assault: 2, Fraud: 1, Burglary: 2, Vandalism: 1, "Cyber crime": 1 } },
];
const AREA_BY_ID = Object.fromEntries(AREAS.map((a) => [a.id, a]));
const AREA_RATES = Object.fromEntries(AREAS.map((a) => [a.id, a.rate]));

/* ---------- Synthetic dataset (seeded, so it is reproducible) ---------- */

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(2026);
const weighted = (weights) => {
  const entries = Object.entries(weights);
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = rng() * total;
  for (const [key, w] of entries) {
    r -= w;
    if (r <= 0) return key;
  }
  return entries[entries.length - 1][0];
};

const EVENTS = Array.from({ length: 900 }, (_, i) => {
  const area = AREA_BY_ID[weighted(AREA_RATES)];
  const category = weighted(area.mix);
  const [from, to] = HOUR_WINDOW[category];
  const hour = rng() < 0.85 ? Math.floor(from + rng() * (to - from)) : Math.floor(rng() * 24);
  const daysAgo = Math.floor(rng() * 180);
  return {
    id: `CR-${String(i + 1).padStart(4, "0")}`,
    areaId: area.id,
    category,
    hour,
    daysAgo,
    date: dayToIso(daysAgo),
    lat: area.center[0] + (rng() - 0.5) * 0.014,
    lng: area.center[1] + (rng() - 0.5) * 0.014,
  };
});

const PATROLS = AREAS.flatMap((a) =>
  Array.from({ length: 30 }, (_, d) => {
    const count = rng() < 0.5 ? 1 : 2;
    return Array.from({ length: count }, (_, k) => {
      const jitter = () => (rng() - 0.5) * 0.002;
      const corners = [
        [0.0035, -0.0035],
        [0.0035, 0.0035],
        [-0.0035, 0.0035],
        [-0.0035, -0.0035],
      ];
      return {
        id: `PT-${a.id}-${d}-${k}`,
        areaId: a.id,
        daysAgo: d,
        hour: Math.floor(rng() * (d === 0 ? 22 : 24)), // today's snapshot is 22:00
        officers: 1 + Math.floor(rng() * 4),
        route: corners.map(([dy, dx]) => [a.center[0] + dy + jitter(), a.center[1] + dx + jitter()]),
      };
    });
  }).flat()
);

const CCTV = AREAS.flatMap((a) => {
  const n = 3 + Math.floor(rng() * 3);
  return Array.from({ length: n }, (_, i) => {
    const r = rng();
    return {
      id: `CAM-${a.id.slice(0, 3).toUpperCase()}-${i + 1}`,
      areaId: a.id,
      lat: a.center[0] + (rng() - 0.5) * 0.012,
      lng: a.center[1] + (rng() - 0.5) * 0.012,
      status: r < 0.8 ? "Online" : r < 0.92 ? "Maintenance" : "Offline",
    };
  });
});

// Derived per-area patrol facts
const DUTY_TODAY = Object.fromEntries(
  AREAS.map((a) => [
    a.id,
    PATROLS.filter((p) => p.areaId === a.id && p.daysAgo === 0).reduce((s, p) => s + p.officers, 0),
  ])
);
const PATROL_COUNT_30 = Object.fromEntries(
  AREAS.map((a) => [a.id, PATROLS.filter((p) => p.areaId === a.id).length])
);
const LAST_PATROL = Object.fromEntries(
  AREAS.map((a) => [
    a.id,
    PATROLS.filter((p) => p.areaId === a.id).sort((x, y) => x.daysAgo - y.daysAgo || y.hour - x.hour)[0] || null,
  ])
);
const MAX_PATROLS = Math.max(1, ...Object.values(PATROL_COUNT_30));

/* ---------- Helpers ---------- */

const hh = (h) => `${String(h).padStart(2, "0")}:00`;
const hourRangeLabel = (h) => `${hh(h)}–${hh((h + 1) % 24)}`;
const labelClass = "text-[11px] uppercase tracking-[0.12em] text-[#71717a]";
const panelClass =
  "rounded-xl border border-[#222226] bg-[#0b0b0c]/90 backdrop-blur-md shadow-[0_20px_40px_-12px_rgba(0,0,0,0.8)]";
const selectClass =
  "w-full h-9 rounded-[10px] bg-[#141416] border border-[#222226] px-3 text-sm text-[#f4f4f5] outline-none focus:border-[#3f3f46]";

function riskLevel(ratio, count) {
  if (!count) return "Low";
  if (ratio >= 0.75) return "High";
  if (ratio >= 0.5) return "Elevated";
  if (ratio >= 0.25) return "Moderate";
  return "Low";
}

function buildStats(events) {
  const byHour = Array(24).fill(0);
  const counts = {};
  events.forEach((e) => {
    byHour[e.hour] += 1;
    counts[e.category] = (counts[e.category] || 0) + 1;
  });
  const cats = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const peakHour = events.length ? byHour.indexOf(Math.max(...byHour)) : null;
  return { total: events.length, cats, byHour, peakHour };
}

const deployIcon = (n) =>
  L.divIcon({
    className: "",
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    html: `<div style="transform:translate(-50%,-50%);height:22px;padding:0 9px;border-radius:999px;background:#0b0b0c;border:1px solid ${
      n ? "#f4f4f5" : "#3f3f46"
    };color:${n ? "#f4f4f5" : "#71717a"};font:600 11px/20px Inter,system-ui,sans-serif;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.6)">${n} on duty</div>`,
  });

const stationIcon = () =>
  L.divIcon({
    className: "",
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    html: `<div style="transform:translate(-50%,-50%);width:22px;height:22px;border-radius:6px;background:#f4f4f5;color:#0b0b0c;font:700 9px/22px Inter,system-ui,sans-serif;text-align:center;box-shadow:0 4px 12px rgba(0,0,0,.6)">PS</div>`,
  });

/* ---------- Small UI pieces ---------- */

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 border-b border-[#1a1a1d] last:border-0">
      <span className={labelClass}>{label}</span>
      <span className="text-sm text-[#f4f4f5] text-right">{children}</span>
    </div>
  );
}

function HourStrip({ counts, bucket }) {
  const max = Math.max(1, ...counts);
  return (
    <div>
      <div className="flex h-16 items-end gap-[3px]">
        {counts.map((c, h) => {
          const active = h >= bucket.from && h < bucket.to;
          return (
            <div
              key={h}
              title={`${hourRangeLabel(h)}: ${c} reports`}
              className="flex-1 rounded-sm transition-all"
              style={{
                height: `${Math.max(4, (c / max) * 100)}%`,
                background: active ? "#f4f4f5" : "#3f3f46",
                opacity: active ? 1 : 0.6,
              }}
            />
          );
        })}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-[#52525b]">
        <span>00</span><span>06</span><span>12</span><span>18</span><span>23</span>
      </div>
    </div>
  );
}

function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo(target, 14, { duration: 0.8 });
  }, [target, map]);
  return null;
}

/* ---------- Main page ---------- */

export default function CrimeMap() {
  const [category, setCategory] = useState("All");
  const [days, setDays] = useState(30);
  const [bucketId, setBucketId] = useState("all");
  const [areaId, setAreaId] = useState("All");
  const [selectedArea, setSelectedArea] = useState(null);
  const [flyTarget, setFlyTarget] = useState(null);
  const [layers, setLayers] = useState({
    heat: true, risk: true, deploy: true, coverage: true, cctv: true, stations: true,
  });
  const [open, setOpen] = useState({ filters: true, info: true });

  const bucket = TIME_BUCKETS.find((b) => b.id === bucketId);
  const toggleLayer = (id) => setLayers((l) => ({ ...l, [id]: !l[id] }));

  // Filters: category, date and area first, then the time-of-day slice
  const baseEvents = useMemo(
    () =>
      EVENTS.filter(
        (e) =>
          e.daysAgo < days &&
          (category === "All" || e.category === category) &&
          (areaId === "All" || e.areaId === areaId)
      ),
    [category, days, areaId]
  );

  const timeEvents = useMemo(
    () => baseEvents.filter((e) => e.hour >= bucket.from && e.hour < bucket.to),
    [baseEvents, bucket]
  );

  const visibleAreas = areaId === "All" ? AREAS : [AREA_BY_ID[areaId]];

  const areaRows = useMemo(() => {
    const rows = AREAS.map((a) => {
      const inTime = timeEvents.filter((e) => e.areaId === a.id);
      const allHours = baseEvents.filter((e) => e.areaId === a.id);
      return { ...a, count: inTime.length, inTime: buildStats(inTime), allHours: buildStats(allHours) };
    });
    const max = Math.max(1, ...rows.map((r) => r.count));
    return rows.map((r) => {
      const ratio = r.count / max;
      return { ...r, ratio, risk: riskLevel(ratio, r.count) };
    });
  }, [timeEvents, baseEvents]);

  // Heatmap grid: each cell takes the dominant category's colour, intensity follows count
  const grid = useMemo(() => {
    const map = new Map();
    timeEvents.forEach((e) => {
      const y = Math.floor(e.lat / CELL) * CELL;
      const x = Math.floor(e.lng / CELL) * CELL;
      const key = `${y.toFixed(4)}_${x.toFixed(4)}`;
      let cell = map.get(key);
      if (!cell) {
        cell = { y, x, count: 0, cats: {} };
        map.set(key, cell);
      }
      cell.count += 1;
      cell.cats[e.category] = (cell.cats[e.category] || 0) + 1;
    });
    const list = [...map.values()].map((c) => ({
      ...c,
      dom: Object.entries(c.cats).sort((a, b) => b[1] - a[1])[0][0],
    }));
    const max = Math.max(1, ...list.map((c) => c.count));
    return { list, max };
  }, [timeEvents]);

  const hotspots = useMemo(
    () => [...grid.list].sort((a, b) => b.count - a.count).slice(0, 5).filter((c) => c.count >= 3),
    [grid]
  );

  const dutyTotal = visibleAreas.reduce((s, a) => s + DUTY_TODAY[a.id], 0);
  const visibleCctv = CCTV.filter((c) => areaId === "All" || c.areaId === areaId);
  const cctvOnline = visibleCctv.filter((c) => c.status === "Online").length;

  const focus = selectedArea ? areaRows.find((r) => r.id === selectedArea) : null;
  const cityHours = buildStats(baseEvents);
  const focusCams = focus ? CCTV.filter((c) => c.areaId === focus.id) : [];
  const focusLast = focus ? LAST_PATROL[focus.id] : null;

  const pickArea = (value) => {
    setAreaId(value);
    if (value === "All") {
      setSelectedArea(null);
    } else {
      setSelectedArea(value);
      setFlyTarget(AREA_BY_ID[value].center);
    }
  };

  return (
    <div className="isolate relative h-[calc(100vh-64px)] min-h-[640px] w-full overflow-hidden bg-black">
      <MapContainer
        center={KOLKATA}
        zoom={12}
        zoomControl={false}
        className="absolute inset-0"
        style={{ background: "#0b0b0c" }}
      >
        <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
        attribution="Tiles &copy; Esri &mdash; Esri, HERE, Garmin, OpenStreetMap contributors"
        maxNativeZoom={16}
        maxZoom={18}/>
        <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
        maxNativeZoom={16}
        maxZoom={18}
        />
        
        <ZoomControl position="bottomright" />
        <FlyTo target={flyTarget} />

        {/* Crime heatmap */}
        {layers.heat &&
          grid.list.map((c) => (
            <Rectangle
              key={`${c.y}_${c.x}`}
              bounds={[[c.y, c.x], [c.y + CELL, c.x + CELL]]}
              interactive={false}
              pathOptions={{
                stroke: false,
                fillColor: CAT_COLOR[c.dom],
                fillOpacity: 0.12 + 0.55 * (c.count / grid.max),
              }}
            />
          ))}

        {/* Historical risk zones (time-of-day aware) */}
        {layers.risk &&
          visibleAreas.map((a) => {
            const row = areaRows.find((r) => r.id === a.id);
            const color = RISK_STYLE[row.risk].color;
            return (
              <Circle
                key={`risk-${a.id}`}
                center={a.center}
                radius={1100}
                pathOptions={{
                  color,
                  weight: selectedArea === a.id ? 2 : 1,
                  dashArray: "4 4",
                  fillColor: color,
                  fillOpacity: 0.05 + 0.12 * row.ratio,
                }}
                eventHandlers={{ click: () => setSelectedArea(a.id) }}
              >
                <Tooltip sticky>
                  <strong>{a.name}</strong> · {row.count} reports · {row.risk} historical risk
                </Tooltip>
              </Circle>
            );
          })}

        {/* Patrol coverage and recent routes */}
        {layers.coverage &&
          visibleAreas.map((a) => (
            <Circle
              key={`cov-${a.id}`}
              center={a.center}
              radius={900}
              interactive={false}
              pathOptions={{
                color: "#e4e4e7",
                weight: 1,
                opacity: 0.35,
                dashArray: "2 6",
                fillColor: "#e4e4e7",
                fillOpacity: 0.03 + 0.12 * (PATROL_COUNT_30[a.id] / MAX_PATROLS),
              }}
            />
          ))}
        {layers.coverage &&
          PATROLS.filter((p) => p.daysAgo < 7 && (areaId === "All" || p.areaId === areaId)).map((p) => (
            <Polyline
              key={p.id}
              positions={[...p.route, p.route[0]]}
              interactive={false}
              pathOptions={{ color: "#e4e4e7", weight: 1.5, opacity: 0.4, dashArray: "6 6" }}
            />
          ))}

        {/* Police stations and jurisdictions (approximate) */}
        {layers.stations &&
          STATIONS.filter((s) => areaId === "All" || AREA_BY_ID[areaId].station === s.id).map((s) => (
            <React.Fragment key={s.id}>
              <Circle
                center={s.center}
                radius={1400}
                interactive={false}
                pathOptions={{ color: "#a1a1aa", weight: 1, dashArray: "8 6", fill: false }}
              />
              <Marker position={s.center} icon={stationIcon()}>
                <Tooltip direction="top" offset={[0, -12]}>{s.name} (approximate location)</Tooltip>
              </Marker>
            </React.Fragment>
          ))}

        {/* Police deployment */}
        {layers.deploy &&
          visibleAreas.map((a) => (
            <Marker key={`dep-${a.id}`} position={a.center} icon={deployIcon(DUTY_TODAY[a.id])} />
          ))}

        {/* CCTV */}
        {layers.cctv &&
          visibleCctv.map((c) => (
            <CircleMarker
              key={c.id}
              center={[c.lat, c.lng]}
              radius={4}
              pathOptions={{
                color: "#0b0b0c",
                weight: 1,
                fillColor: CCTV_COLOR[c.status],
                fillOpacity: 0.95,
              }}
            >
              <Tooltip>{c.id} · {c.status}</Tooltip>
            </CircleMarker>
          ))}
      </MapContainer>

      {/* Summary chip */}
      <div className={`${panelClass} absolute left-1/2 top-4 z-[1000] -translate-x-1/2 px-4 py-2 text-xs text-[#d4d4d8] whitespace-nowrap`}>
        <span className="text-white font-semibold">{timeEvents.length}</span> reports
        <span className="mx-2 text-[#3f3f46]">·</span>
        <span className="text-white font-semibold">{hotspots.length}</span> hotspots
        <span className="mx-2 text-[#3f3f46]">·</span>
        <span className="text-white font-semibold">{dutyTotal}</span> officers on duty
      </div>

      {/* Filters + layers */}
      <div className={`${panelClass} absolute left-4 top-4 z-[1000] w-[270px]`}>
        <button
          onClick={() => setOpen((o) => ({ ...o, filters: !o.filters }))}
          className="flex w-full items-center justify-between px-4 py-3"
        >
          <span className="text-sm font-semibold text-white">Filters & layers</span>
          <span className="text-[#71717a] text-xs">{open.filters ? "Hide" : "Show"}</span>
        </button>

        {open.filters && (
          <div className="space-y-4 px-4 pb-4 border-t border-[#1a1a1d] pt-4">
            <div className="space-y-1.5">
              <p className={labelClass}>Crime category</p>
              <select className={selectClass} value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="All">All categories</option>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div className="space-y-1.5">
              <p className={labelClass}>Date range</p>
              <div className="grid grid-cols-4 gap-1 rounded-[10px] bg-[#141416] p-1 border border-[#222226]">
                {DAY_RANGES.map((r) => (
                  <button
                    key={r.days}
                    onClick={() => setDays(r.days)}
                    className={`h-7 rounded-[8px] text-xs font-medium transition-colors ${
                      days === r.days ? "bg-[#f4f4f5] text-[#0b0b0c]" : "text-[#a1a1aa] hover:text-white"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <p className={labelClass}>Time of day</p>
                <select className={selectClass} value={bucketId} onChange={(e) => setBucketId(e.target.value)}>
                  {TIME_BUCKETS.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <p className={labelClass}>Area</p>
                <select className={selectClass} value={areaId} onChange={(e) => pickArea(e.target.value)}>
                  <option value="All">All areas</option>
                  {AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className={labelClass}>Layers</p>
              <div className="space-y-1">
                {LAYER_DEFS.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => toggleLayer(l.id)}
                    className="flex w-full items-center justify-between rounded-[8px] px-2 py-1.5 text-sm hover:bg-[#141416] transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="h-2 w-2 rounded-full" style={{ background: l.dot }} />
                      <span className={layers[l.id] ? "text-[#f4f4f5]" : "text-[#52525b]"}>{l.label}</span>
                    </span>
                    <span className={`h-4 w-7 rounded-full p-0.5 transition-colors ${layers[l.id] ? "bg-[#f4f4f5]" : "bg-[#27272a]"}`}>
                      <span className={`block h-3 w-3 rounded-full transition-transform ${layers[l.id] ? "translate-x-3 bg-[#0b0b0c]" : "bg-[#71717a]"}`} />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => { setCategory("All"); setDays(30); setBucketId("all"); pickArea("All"); }}
              className="w-full h-8 rounded-[10px] border border-[#222226] text-xs text-[#a1a1aa] hover:text-white hover:border-[#3f3f46] transition-colors"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Legend */}
      {layers.heat && (
        <div className={`${panelClass} absolute left-4 bottom-4 z-[1000] px-3 py-2.5`}>
          <p className={`${labelClass} mb-2`}>Crime category</p>
          <div className="flex flex-wrap gap-x-3 gap-y-1.5 max-w-[320px]">
            {CATEGORIES.map((c) => (
              <span key={c} className="flex items-center gap-1.5 text-[11px] text-[#d4d4d8]">
                <span className="h-2 w-2 rounded-sm" style={{ background: CAT_COLOR[c] }} />
                {c}
              </span>
            ))}
          </div>
          <p className="mt-2 text-[10px] text-[#52525b]">Darker cells = fewer reports · brighter = more</p>
        </div>
      )}

      {/* Area information */}
      <div className={`${panelClass} absolute right-4 top-4 z-[1000] w-[330px] max-h-[calc(100%-7rem)] overflow-y-auto`}>
        <button
          onClick={() => setOpen((o) => ({ ...o, info: !o.info }))}
          className="flex w-full items-center justify-between px-4 py-3 sticky top-0 bg-[#0b0b0c]/95 rounded-t-xl"
        >
          <span className="text-sm font-semibold text-white">{focus ? focus.name : "City overview"}</span>
          <span className="text-[#71717a] text-xs">{open.info ? "Hide" : "Show"}</span>
        </button>

        {open.info && (
          <div className="px-4 pb-4 space-y-4 border-t border-[#1a1a1d] pt-3">
            {focus ? (
              <>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-[#71717a]">{STATION_BY_ID[focus.station].name}</p>
                  <span className={`text-xs font-semibold ${RISK_STYLE[focus.risk].text}`}>{focus.risk} risk</span>
                </div>

                <div>
                  <Row label="Reports (filtered)">{focus.inTime.total}</Row>
                  <Row label="Peak hours">
                    {focus.allHours.peakHour === null ? "–" : hourRangeLabel(focus.allHours.peakHour)}
                  </Row>
                  <Row label="Officers on duty today">{DUTY_TODAY[focus.id]}</Row>
                  <Row label="Last patrol">
                    {focusLast
                      ? `${dayToIso(focusLast.daysAgo)} · ${hh(focusLast.hour)}`
                      : "None in last 30 days"}
                  </Row>
                  <Row label="Patrol frequency">
                    {PATROL_COUNT_30[focus.id]} in 30 days (~{((PATROL_COUNT_30[focus.id] / 30) * 7).toFixed(1)}/week)
                  </Row>
                  <Row label="CCTV online">
                    {focusCams.filter((c) => c.status === "Online").length} / {focusCams.length}
                  </Row>
                </div>

                <div className="space-y-2.5">
                  <p className={labelClass}>Predominant categories</p>
                  {focus.inTime.cats.length === 0 && <p className="text-xs text-[#52525b]">No reports in this selection.</p>}
                  {focus.inTime.cats.slice(0, 3).map(([name, count]) => (
                    <div key={name} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-[#d4d4d8]">{name}</span>
                        <span className="text-[#71717a]">{count}</span>
                      </div>
                      <div className="h-1 rounded-full bg-[#1f1f23]">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${(count / focus.inTime.total) * 100}%`, background: CAT_COLOR[name] }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <p className={labelClass}>Reports by hour</p>
                  <HourStrip counts={focus.allHours.byHour} bucket={bucket} />
                </div>
              </>
            ) : (
              <>
                <div>
                  <Row label="Reports (filtered)">{timeEvents.length}</Row>
                  <Row label="Peak hours">{cityHours.peakHour === null ? "–" : hourRangeLabel(cityHours.peakHour)}</Row>
                  <Row label="Hotspots">{hotspots.length}</Row>
                  <Row label="Officers on duty today">{dutyTotal}</Row>
                  <Row label="CCTV online">{cctvOnline} / {visibleCctv.length}</Row>
                </div>

                <div className="space-y-2.5">
                  <p className={labelClass}>Top categories</p>
                  {buildStats(timeEvents).cats.slice(0, 3).map(([name, count]) => (
                    <div key={name} className="flex justify-between text-xs">
                      <span className="text-[#d4d4d8]">{name}</span>
                      <span className="text-[#71717a]">{count}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <p className={labelClass}>Reports by hour (city)</p>
                  <HourStrip counts={cityHours.byHour} bucket={bucket} />
                </div>

                <p className="text-xs text-[#71717a]">Click an area on the map to see its details.</p>
              </>
            )}

            <p className="text-[10px] leading-relaxed text-[#52525b] border-t border-[#1a1a1d] pt-3">
              Synthetic demo data. Risk levels describe historical reports only and are not a guarantee of safety.
              Station locations and jurisdictions are approximate.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}