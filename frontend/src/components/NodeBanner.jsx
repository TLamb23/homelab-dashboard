import React from 'react';
import { formatBytes, formatUptime } from '../utils.js';

const R = 28;
const CIRC = 2 * Math.PI * R;

function Gauge({ pct, color, label, value }) {
  const safePct = Math.min(pct ?? 0, 100);
  const offset = CIRC * (1 - safePct / 100);
  return (
    <div className="flex items-center gap-3">
      <div className="relative w-16 h-16 flex-shrink-0">
        <svg width="64" height="64" viewBox="0 0 64 64" className="-rotate-90">
          <circle cx="32" cy="32" r={R} fill="none" strokeWidth="5" stroke="rgba(255,255,255,0.08)" />
          <circle
            cx="32" cy="32" r={R}
            fill="none" strokeWidth="5"
            stroke={color}
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={offset}
            className="gauge-fill"
            style={{ filter: `drop-shadow(0 0 5px ${color}90)` }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold font-mono" style={{ color }}>{Math.round(safePct)}%</span>
        </div>
      </div>
      <div>
        <div className="text-xs text-slate-400">{label}</div>
        <div className="text-sm font-semibold text-white font-mono">{value}</div>
      </div>
    </div>
  );
}

export default function NodeBanner({ node }) {
  if (!node) return null;

  const cpuPct  = (node.cpu ?? 0) * 100;
  const memPct  = node.memTotal > 0 ? (node.mem / node.memTotal) * 100 : 0;
  const diskPct = node.diskTotal > 0 ? (node.disk / node.diskTotal) * 100 : 0;

  return (
    <div className="glass rounded-2xl px-6 py-4 mb-6">
      <div className="flex flex-wrap items-center gap-6 justify-between">

        {/* Identity */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <span className="relative flex w-3 h-3">
              <span className="ping-slow absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400" />
            </span>
          </div>
          <div>
            <div className="text-base font-bold gradient-text">lambertlab</div>
            <div className="text-xs text-slate-400">
              {node.cpuModel?.split('@')[0].trim()} · up {formatUptime(node.uptime)}
            </div>
          </div>
        </div>

        {/* Gauges */}
        <div className="flex flex-wrap gap-6">
          <Gauge pct={cpuPct}  color="#3b82f6" label="CPU"    value={`${cpuPct.toFixed(1)}%`} />
          <Gauge pct={memPct}  color="#8b5cf6" label="Memory" value={`${formatBytes(node.mem)} / ${formatBytes(node.memTotal)}`} />
          <Gauge pct={diskPct} color="#f59e0b" label="Disk"   value={`${formatBytes(node.disk)} / ${formatBytes(node.diskTotal)}`} />
        </div>

        {/* Pills */}
        <div className="flex gap-3 flex-wrap">
          {[
            { label: 'Cores', value: node.cpuCores },
            { label: 'Load',  value: node.loadAvg?.[0] ?? '—' },
            { label: 'PVE',   value: node.pveVersion?.split('/')[1]?.split('-')[0] ?? '—' },
          ].map(p => (
            <div key={p.label} className="text-center px-3 py-1.5 rounded-xl bg-white/5 border border-white/8">
              <div className="text-xs text-slate-500">{p.label}</div>
              <div className="text-sm font-semibold text-white font-mono">{p.value}</div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
