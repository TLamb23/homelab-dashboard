import React from 'react';
import { formatBytes, formatUptime, formatNet, accentClass, accentColor, SERVICE_META } from '../utils.js';

function MiniBar({ pct, color }) {
  const c = pct > 85 ? '#ef4444' : pct > 65 ? '#f59e0b' : color ?? '#3b82f6';
  return (
    <div className="w-full rounded-full h-1 mt-1" style={{ background: 'rgba(255,255,255,0.06)' }}>
      <div
        className="h-1 rounded-full transition-all duration-700"
        style={{ width: `${Math.min(pct, 100)}%`, background: c, boxShadow: `0 0 6px ${c}80` }}
      />
    </div>
  );
}

export default function VMCard({ vm, dockerContainers }) {
  const isRunning = vm.status === 'running';
  const meta = SERVICE_META[vm.name] ?? {};
  const icon = meta.icon ?? (vm.type === 'qemu' ? '⬛' : '📦');
  const desc = meta.desc ?? (vm.type === 'qemu' ? 'Virtual Machine' : 'LXC Container');
  const link = meta.link ?? vm.link;
  const color = meta.color ?? accentColor(vm.tags);

  const cpuPct = (vm.cpu ?? 0) * 100;
  const memPct = vm.memMax > 0 ? (vm.mem / vm.memMax) * 100 : 0;
  const isDockerHost = vm.name === 'docker' && Array.isArray(dockerContainers);

  return (
    <div
      className={`glass glass-hover rounded-xl flex flex-col overflow-hidden ${!isRunning ? 'opacity-40' : ''}`}
      style={ isRunning ? { borderLeft: `3px solid ${color}` } : {}}
    >
      {/* Card header */}
      <div className="p-4 flex items-start justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0"
            style={{ background: `${color}18`, border: `1px solid ${color}30` }}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold text-white truncate">{vm.name}</span>
              {link && isRunning && (
                <a href={link} target="_blank" rel="noopener noreferrer"
                  className="flex-shrink-0 text-slate-500 hover:text-blue-400 transition-colors text-xs"
                  title="Open UI">↗</a>
              )}
            </div>
            <span className="text-xs text-slate-500">{desc}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <div className="flex items-center gap-1.5">
            <span className={`relative flex-shrink-0 w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-emerald-400' : 'bg-slate-600'}`}>
              {isRunning && <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-60" />}
            </span>
            <span className={`text-xs font-medium ${isRunning ? 'text-emerald-400' : 'text-slate-500'}`}>
              {isRunning ? 'running' : vm.status}
            </span>
          </div>
          <span className="text-xs text-slate-600 font-mono">{vm.type === 'qemu' ? 'VM' : 'LXC'} {vm.id}</span>
        </div>
      </div>

      {/* Stats */}
      {isRunning && (
        <div className="px-4 pb-3 flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex justify-between text-xs mb-0.5">
                <span className="text-slate-500">CPU</span>
                <span className="font-mono text-slate-300">{cpuPct.toFixed(1)}%</span>
              </div>
              <MiniBar pct={cpuPct} color={color} />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-0.5">
                <span className="text-slate-500">RAM</span>
                <span className="font-mono text-slate-300">{formatBytes(vm.mem, 0)}</span>
              </div>
              <MiniBar pct={memPct} color={color} />
            </div>
          </div>

          <div className="flex justify-between text-xs text-slate-500">
            <span>up {formatUptime(vm.uptime)}</span>
            <span className="font-mono">{formatBytes(vm.memMax, 0)} alloc</span>
          </div>
        </div>
      )}

      {/* Docker containers */}
      {isDockerHost && (
        <div className="mx-4 mb-3 rounded-lg overflow-hidden border border-white/5">
          {dockerContainers.map((c, i) => (
            <div key={c.id}
              className={`flex items-center justify-between px-3 py-1.5 text-xs ${i % 2 === 0 ? 'bg-white/[0.02]' : ''}`}
            >
              <span className="text-slate-300 truncate">{c.name}</span>
              <span className={`font-medium ml-2 flex-shrink-0 ${c.state === 'running' ? 'text-emerald-400' : 'text-slate-500'}`}>
                {c.state}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
