import React from 'react';
import { formatBytes, formatUptime, SERVICE_META } from '../utils.js';

function StatBar({ label, pct, value, color }) {
  const barColor = pct > 85 ? '#ef4444' : pct > 65 ? '#f59e0b' : color;
  return (
    <div>
      <div className="flex justify-between text-[11px] mb-0.5">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono text-slate-300">{value}</span>
      </div>
      <div className="w-full h-1 rounded-full bg-white/[0.06]">
        <div
          className="h-1 rounded-full transition-all duration-700"
          style={{ width: `${Math.min(pct, 100)}%`, background: barColor, boxShadow: `0 0 6px ${barColor}60` }}
        />
      </div>
    </div>
  );
}

export default function AppTile({ vm, dockerContainers }) {
  const isRunning = vm.status === 'running';
  const meta  = SERVICE_META[vm.name] ?? {};
  const icon  = meta.icon  ?? (vm.type === 'qemu' ? '⬛' : '📦');
  const desc  = meta.desc  ?? (vm.type === 'qemu' ? 'Virtual Machine' : 'LXC Container');
  const color = meta.color ?? '#64748b';
  const link  = meta.link  ?? vm.link;

  // Stopped VMs: compact chip
  if (!isRunning) {
    return (
      <div className="glass rounded-xl px-3 py-2.5 flex items-center gap-2.5 opacity-35 saturate-0 cursor-default">
        <span className="text-base leading-none">{icon}</span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-medium text-white truncate">{vm.name}</div>
          <div className="text-[10px] text-slate-500">{vm.type === 'qemu' ? 'VM' : 'LXC'} · stopped</div>
        </div>
        <span className="inline-flex rounded-full h-1.5 w-1.5 bg-slate-600 flex-shrink-0" />
      </div>
    );
  }

  const cpuPct  = (vm.cpu ?? 0) * 100;
  const memPct  = vm.memMax  > 0 ? (vm.mem  / vm.memMax)  * 100 : 0;
  const diskPct = vm.diskMax > 0 ? (vm.disk / vm.diskMax) * 100 : 0;
  const hasDisk = vm.diskMax > 0 && vm.disk >= 0;

  const Wrapper = link ? 'a' : 'div';
  const wrapperProps = link
    ? { href: link, target: '_blank', rel: 'noopener noreferrer' }
    : {};

  return (
    <Wrapper
      {...wrapperProps}
      className={`glass tile-hover rounded-2xl p-3.5 flex flex-col gap-2.5 relative
        ${link ? 'cursor-pointer' : 'cursor-default'}
      `}
    >
      {/* Top row: badge + status */}
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-mono text-slate-500 bg-white/5 px-1.5 py-0.5 rounded">
          {vm.type === 'qemu' ? 'VM' : 'LXC'} {vm.id}
        </span>
        <span className="relative flex w-2 h-2">
          <span className="ping-slow absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-50" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
        </span>
      </div>

      {/* Icon + name */}
      <div className="flex items-center gap-2.5">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
          style={{ background: `${color}20`, border: `1px solid ${color}35`, boxShadow: `0 0 12px ${color}18` }}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-white truncate leading-tight">{vm.name}</div>
          <div className="text-[11px] text-slate-400 leading-tight truncate">{desc}</div>
        </div>
      </div>

      {/* Stats bars */}
      <div className="flex flex-col gap-1.5 mt-0.5">
        <StatBar label="CPU"  pct={cpuPct}  value={`${cpuPct.toFixed(1)}%`} color={color} />
        <StatBar label="RAM"  pct={memPct}  value={formatBytes(vm.mem, 0)}   color={color} />
        {hasDisk && (
          <StatBar label="Disk" pct={diskPct} value={formatBytes(vm.disk, 0)} color={color} />
        )}
      </div>

      {/* Footer: uptime + alloc */}
      <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mt-auto pt-1 border-t border-white/5">
        <span>↑ {formatUptime(vm.uptime)}</span>
        {vm.memMax > 0 && <span>{formatBytes(vm.memMax, 0)} alloc</span>}
      </div>

      {/* Docker sub-containers */}
      {vm.name === 'docker' && Array.isArray(dockerContainers) && (
        <div className="border-t border-white/5 pt-2 flex flex-col gap-0.5">
          {dockerContainers.map(c => (
            <div key={c.id} className="flex justify-between text-[10px]">
              <span className="text-slate-400 truncate mr-2">{c.name}</span>
              <span className={c.state === 'running' ? 'text-emerald-400' : 'text-slate-500'}>{c.state}</span>
            </div>
          ))}
        </div>
      )}
    </Wrapper>
  );
}
