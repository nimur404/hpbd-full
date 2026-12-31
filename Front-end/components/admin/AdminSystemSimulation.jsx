"use client";

import { useEffect, useState } from "react";
import { IconActivity, IconDatabase, IconRoute, IconServer, IconUsers } from "@tabler/icons-react";
import { io } from "socket.io-client";
import { useSelector } from "react-redux";

const socketUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001").replace(/\/api\/v1\/?$/, "").replace(/\/$/, "");
const steps = ["Users", "Load balancer", "API workers", "Database"];
const toneStyle = { violet: "bg-violet-50 text-violet-600", sky: "bg-sky-50 text-sky-600", amber: "bg-amber-50 text-amber-600", emerald: "bg-emerald-50 text-emerald-600" };

export default function AdminSystemSimulation() {
  const [metrics, setMetrics] = useState(null);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [socketStatus, setSocketStatus] = useState("connecting");
  const [socketError, setSocketError] = useState("");
  const token = useSelector((state) => state.auth?.token);
  const databaseConnected = metrics?.database?.connected;

  useEffect(() => {
    if (!token) return undefined;
    const socket = io(socketUrl, { auth: { token }, reconnection: true, reconnectionDelayMax: 5000 });
    socket.on("connect", () => {
      setSocketStatus("subscribing");
      socket.emit("admin:system:subscribe");
    });
    socket.on("admin:system:subscribed", () => setSocketStatus("connected"));
    socket.on("admin:system-metrics", (snapshot) => {
      setMetrics(snapshot);
      setMetricsLoading(false);
    });
    socket.on("admin:system:error", ({ message }) => {
      setSocketStatus("error");
      setSocketError(message || "Metrics subscription was rejected");
      setMetricsLoading(false);
    });
    socket.on("connect_error", (error) => {
      setSocketStatus("error");
      setSocketError(error.message || "Socket connection failed");
      setMetricsLoading(false);
    });
    socket.on("disconnect", () => setSocketStatus("reconnecting"));
    return () => {
      socket.emit("admin:system:unsubscribe");
      socket.disconnect();
    };
  }, [token]);

  return <main className="w-full min-w-0">
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-medium uppercase tracking-[.14em] text-slate-400">Admin / System</p><h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">Request flow simulation</h1><p className="mt-1 max-w-3xl text-sm text-slate-500">Animated network paths with live host and API metrics.</p></div><div title={socketError || undefined} className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium ${socketStatus === "connected" && metrics ? "border-emerald-200 bg-emerald-50 text-emerald-700" : socketStatus === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-amber-200 bg-amber-50 text-amber-700"}`}><span className={`h-2 w-2 animate-pulse rounded-full ${socketStatus === "connected" && metrics ? "bg-emerald-500" : socketStatus === "error" ? "bg-red-500" : "bg-amber-500"}`} />{socketStatus === "error" ? `Socket error: ${socketError}` : socketStatus === "connected" && metrics ? "Live socket connected" : socketStatus === "subscribing" ? "Subscribing to metrics" : socketStatus === "reconnecting" ? "Socket reconnecting" : "Connecting to live metrics"}</div></div>

    <section aria-label="Live system metrics" className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      <CountCard label="Registered users" value={metricsLoading ? "Connecting" : (metrics?.registeredUsers?.toLocaleString?.() ?? "Unavailable")} detail="Live database count" icon={IconUsers} tone="violet" />
      <CountCard label="Host CPU usage" value={metrics?.host?.cpuPercent == null ? "Sampling" : `${metrics.host.cpuPercent}%`} detail={metrics?.host?.cpuCores ? `${metrics.host.cpuCores} CPU cores` : "Live server measurement"} icon={IconActivity} tone="sky" />
      <CountCard label="Host RAM used" value={metrics?.host?.usedMemoryMb == null ? "Sampling" : `${metrics.host.usedMemoryMb.toLocaleString()} MB`} detail={metrics?.host?.totalMemoryMb != null ? `${metrics.host.memoryPercent}% of ${metrics.host.totalMemoryMb.toLocaleString()} MB · API process ${metrics.api?.memoryRssMb ?? "—"} MB` : "Live server measurement"} icon={IconServer} tone="amber" />
      <CountCard label="API requests / 3 sec" value={metrics?.api?.requestsLastThreeSeconds ?? "Waiting"} detail="Completed /api/v1 requests in rolling window" icon={IconRoute} tone="violet" />
      <CountCard label="Database" value={metricsLoading ? "Checking" : databaseConnected ? "Connected" : "Unavailable"} detail={metrics?.database?.latencyMs != null ? `${metrics.database.latencyMs} ms live query check` : "Live PostgreSQL check"} icon={IconDatabase} tone="emerald" />
    </section>

    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-label="Animated system network">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-7"><div><h2 className="text-sm font-semibold text-slate-900">HelpConnect system network</h2><p className="mt-1 text-xs text-slate-500">Users - load balancer - API workers - database</p></div><span className="flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-500"><span className="h-2 w-2 animate-pulse rounded-full bg-sky-500" />Network paths active</span></div>
      <div className="p-4 sm:p-7 lg:p-10">
        <NetworkDiagram />
        <div className="mt-4 flex flex-wrap justify-between gap-2 text-[11px] text-slate-500"><span>Connections pulse continuously. No simulated request marker is shown.</span><span>{metrics?.sampledAt ? `Last socket update: ${new Date(metrics.sampledAt).toLocaleTimeString()}` : "Waiting for the first server sample..."}</span></div>
      </div>
    </section>

    <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center gap-2"><IconActivity size={18} className="text-primary" /><div><h2 className="text-sm font-semibold text-slate-900">Live monitoring</h2><p className="mt-0.5 text-xs text-slate-500">Metrics stream over the authenticated admin socket every three seconds.</p></div></div><p className="mt-4 text-xs leading-5 text-slate-600">CPU and RAM are measured on the backend host. API request count is the number of completed /api/v1 calls during the latest rolling three-second window. Database status and query time come from a live PostgreSQL check. The network diagram is visual only and does not generate requests.</p></section>
  </main>;
}

function CountCard({ label, value, detail, icon: Icon, tone }) {
  return <article className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${toneStyle[tone]}`}><Icon size={19} stroke={1.8} /></span><div className="min-w-0"><p className="truncate text-xs font-medium text-slate-500">{label}</p><p className="mt-0.5 text-xl font-semibold leading-tight tabular-nums text-slate-900">{value}</p><p className="mt-0.5 truncate text-[10px] text-slate-400">{detail}</p></div></article>;
}

function NetworkDiagram() {
  const xPositions = [90, 362, 638, 910];
  const layerYPositions = [[54, 102, 150, 198, 246], [150], [54, 102, 150, 198, 246], [54, 102, 150, 198, 246]];
  const nodeColors = ["#8b5cf6", "#0ea5e9", "#f59e0b", "#10b981"];
  const edges = [];

  for (let layer = 0; layer < 3; layer += 1) {
    for (let from = 0; from < layerYPositions[layer].length; from += 1) {
      for (let to = 0; to < layerYPositions[layer + 1].length; to += 1) {
        const startX = xPositions[layer] + 14;
        const endX = xPositions[layer + 1] - 14;
        const startY = layerYPositions[layer][from];
        const endY = layerYPositions[layer + 1][to];
        edges.push({ id: `${layer}-${from}-${to}`, layer, startX, endX, startY, endY, d: `M ${startX} ${startY} C ${startX + 95} ${startY}, ${endX - 95} ${endY}, ${endX} ${endY}` });
      }
    }
  }

  return <div className="overflow-x-auto rounded-xl bg-slate-950 px-3 py-4 sm:px-5">
    <svg viewBox="0 0 1000 300" role="img" aria-label="Neural network style system diagram with five user nodes, one load balancer node, five API worker nodes, and five database paths" className="h-[310px] w-full min-w-[760px]">
      {edges.map((edge, index) => <path key={edge.id} d={edge.d} fill="none" stroke={nodeColors[edge.layer]} strokeWidth="1.5" strokeOpacity=".3" strokeLinecap="round">
        <animate attributeName="stroke-opacity" values=".12;.52;.12" dur={`${1.8 + (index % 7) * 0.2}s`} begin={`${(index % 9) * -0.3}s`} repeatCount="indefinite" />
      </path>)}
      {steps.map((title, layer) => <g key={title}>
        {layerYPositions[layer].map((y, node) => <circle key={`${layer}-${node}`} cx={xPositions[layer]} cy={y} r="5" fill={nodeColors[layer]} stroke="#ffffff" strokeOpacity=".8" strokeWidth="1.5" />)}
        <text x={xPositions[layer]} y="286" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="600">{title}</text>
      </g>)}
    </svg>
    <div className="flex justify-between gap-2 px-1 pt-1 text-[10px] text-slate-400"><span>Multiple animated connections between layers</span><span>Line brightness indicates network activity</span></div>
  </div>;
}
