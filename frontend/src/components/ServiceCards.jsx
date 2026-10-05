import React from 'react';
import { formatBytes, formatUptime } from '../utils.js';

function ServiceTile({ icon, name, desc, color, online, link, children, large }) {
  const Wrapper = (link && online) ? 'a' : 'div';
  const props = (link && online) ? { href: link, target: '_blank', rel: 'noopener noreferrer' } : {};
  return (
    <Wrapper
      {...props}
      className={`glass tile-hover rounded-2xl flex flex-col gap-3 relative transition-all duration-500
        ${large ? 'p-5 col-span-2' : 'p-3.5 col-span-1'}
        ${link && online ? 'cursor-pointer' : 'cursor-default'}
        ${!online ? 'opacity-40 saturate-0' : ''}
      `}
    >
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-mono text-slate-500 bg-white/5 px-1.5 py-0.5 rounded">service</span>
        <span className="relative flex w-2 h-2">
          {online && <span className="ping-slow absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-50" />}
          <span className={`relative inline-flex rounded-full h-2 w-2 ${online ? 'bg-emerald-400' : 'bg-red-500'}`} />
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div
          className={`${large ? 'w-12 h-12 text-2xl' : 'w-10 h-10 text-xl'} rounded-xl flex items-center justify-center flex-shrink-0`}
          style={{ background: `${color}20`, border: `1px solid ${color}35`, boxShadow: `0 0 12px ${color}18` }}
        >
          {icon}
        </div>
        <div>
          <div className={`${large ? 'text-base' : 'text-sm'} font-semibold text-white leading-tight`}>{name}</div>
          <div className="text-[11px] text-slate-400 leading-tight">{desc}</div>
        </div>
      </div>

      <div className="mt-auto">{children}</div>
    </Wrapper>
  );
}

export function AdGuardCard({ data }) {
  const online    = data?.online ?? false;
  const blockRate = data?.blockRate ?? 0;
  const hasTopDomains = data?.topBlockedDomains?.length > 0;
  const large     = online && data?.totalQueries > 0 && hasTopDomains;
  const color     = '#10b981';

  return (
    <ServiceTile icon="🛡️" name="AdGuard" desc="DNS Blocker" color={color} online={online} link="http://192.168.0.141" large={large}>
      {online && data.totalQueries > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-end gap-1.5">
            <span className={`${large ? 'text-4xl' : 'text-3xl'} font-bold leading-none`} style={{ color }}>{blockRate}</span>
            <span className="text-xl text-slate-400 leading-none mb-0.5">%</span>
            <span className="text-sm text-slate-400 leading-none mb-1 ml-1">blocked</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/[0.06]">
            <div className="h-1.5 rounded-full transition-all duration-700"
              style={{ width: `${blockRate}%`, background: color, boxShadow: `0 0 8px ${color}60` }} />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-slate-400 pt-1 border-t border-white/5">
            <span>{data.blockedQueries?.toLocaleString()} blocked</span>
            <span>{data.totalQueries?.toLocaleString()} total</span>
          </div>
          {hasTopDomains && (
            <div className="flex flex-col gap-1 border-t border-white/5 pt-2">
              <span className="text-[9px] font-mono uppercase tracking-widest text-slate-600 mb-0.5">Top Blocked</span>
              {data.topBlockedDomains.slice(0, 5).map(([domain, count]) => (
                <div key={domain} className="flex justify-between items-center text-[11px]">
                  <span className="text-slate-400 truncate mr-2">{domain}</span>
                  <span className="font-mono text-slate-500 flex-shrink-0">{count.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
          {data.version && (
            <div className="text-[10px] font-mono text-slate-600 border-t border-white/5 pt-1.5">
              v{data.version}
            </div>
          )}
        </div>
      ) : online ? (
        <span className="text-xs text-slate-500">No data yet</span>
      ) : null}
    </ServiceTile>
  );
}

export function PlexCard({ data }) {
  const online     = data?.online ?? false;
  const hasStreams  = (data?.sessions?.length ?? 0) > 0;
  const hasLibraries = (data?.libraries?.length ?? 0) > 0;
  const large      = online && hasStreams;
  const color      = '#e5a00d';

  return (
    <ServiceTile icon="🎞️" name="Plex" desc="Media Server" color={color} online={online} link="http://192.168.0.185:32400/web" large={large}>
      {online && (
        <div className="flex flex-col gap-2">
          {!data.needsToken && data.activeStreams !== null && (
            <div className="flex items-end gap-1.5">
              <span className={`${large ? 'text-4xl' : 'text-3xl'} font-bold leading-none`}
                style={{ color: data.activeStreams > 0 ? color : '#64748b' }}>
                {data.activeStreams}
              </span>
              <span className="text-sm text-slate-400 leading-none mb-1">
                stream{data.activeStreams !== 1 ? 's' : ''}
              </span>
            </div>
          )}

          {hasStreams && (
            <div className="flex flex-col gap-3 border-t border-white/5 pt-2">
              {data.sessions.map((s, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[12px] font-medium text-white leading-tight truncate">
                      {s.type === 'episode' ? s.show : s.title}
                    </span>
                    <span className="text-[10px] text-slate-500 flex-shrink-0">{s.user}</span>
                  </div>
                  {s.type === 'episode' && (
                    <span className="text-[10px] text-slate-500">S{s.season}E{s.episode} · {s.title}</span>
                  )}
                  {s.duration > 0 && (
                    <div className="w-full h-0.5 rounded-full bg-white/10">
                      <div className="h-0.5 rounded-full transition-all"
                        style={{ width: `${Math.min((s.progress / s.duration) * 100, 100).toFixed(1)}%`, background: color }} />
                    </div>
                  )}
                  <div className="text-[10px] text-slate-600 font-mono">
                    {s.device} · {s.videoDecision === 'transcode' ? '⚡ transcoding' : '▷ direct play'}
                  </div>
                </div>
              ))}
            </div>
          )}

          {hasLibraries && (
            <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-white/5 pt-2">
              {data.libraries.map(lib => (
                <span key={lib.title} className="text-[10px] font-mono text-slate-500">
                  {lib.title}: {lib.count ?? '?'}
                </span>
              ))}
            </div>
          )}

          {data.version && (
            <div className="text-[10px] font-mono text-slate-600 border-t border-white/5 pt-1.5">
              v{data.version}
            </div>
          )}
        </div>
      )}
    </ServiceTile>
  );
}

export function PiHoleCard({ data }) {
  const online        = data?.online ?? false;
  const blockRate     = data?.blockRate ?? 0;
  const hasTopDomains = data?.topBlockedDomains?.length > 0;
  const large         = online && data?.totalQueries > 0 && hasTopDomains;
  const color         = '#ef4444';

  return (
    <ServiceTile icon="🕳️" name="Pi-hole" desc="Network Ad Blocker" color={color} online={online} link="http://192.168.0.214/admin" large={large}>
      {online && data.totalQueries > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-end gap-1.5">
            <span className={`${large ? 'text-4xl' : 'text-3xl'} font-bold leading-none`} style={{ color }}>{blockRate}</span>
            <span className="text-xl text-slate-400 leading-none mb-0.5">%</span>
            <span className="text-sm text-slate-400 leading-none mb-1 ml-1">blocked</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/[0.06]">
            <div className="h-1.5 rounded-full transition-all duration-700"
              style={{ width: `${Math.min(blockRate, 100)}%`, background: color, boxShadow: `0 0 8px ${color}60` }} />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-slate-400 pt-1 border-t border-white/5">
            <span>{data.blockedQueries?.toLocaleString()} blocked</span>
            <span>{data.totalQueries?.toLocaleString()} total</span>
          </div>
          {large && (
            <div className="flex justify-between text-[11px] font-mono text-slate-400 border-t border-white/5 pt-1">
              <span>{data.domainsOnBlocklist?.toLocaleString()} on blocklist</span>
              <span>{data.uniqueClients} clients</span>
            </div>
          )}
          {hasTopDomains && (
            <div className="flex flex-col gap-1 border-t border-white/5 pt-2">
              <span className="text-[9px] font-mono uppercase tracking-widest text-slate-600 mb-0.5">Top Blocked</span>
              {data.topBlockedDomains.slice(0, 5).map(([domain, count]) => (
                <div key={domain} className="flex justify-between items-center text-[11px]">
                  <span className="text-slate-400 truncate mr-2">{domain}</span>
                  <span className="font-mono text-slate-500 flex-shrink-0">{count.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
          {!data.enabled && (
            <div className="text-[11px] text-amber-400 border-t border-white/5 pt-1">⚠ Blocking disabled</div>
          )}
        </div>
      ) : online ? (
        <span className="text-xs text-slate-500">No queries yet today</span>
      ) : null}
    </ServiceTile>
  );
}

export function ProxmoxCard({ data }) {
  const node   = data?.node;
  const vms    = data?.vms ?? [];
  const online = !!node;
  const color  = '#f97316';

  const runningVMs  = vms.filter(v => v.status === 'running' && v.type === 'qemu').length;
  const totalVMs    = vms.filter(v => v.type === 'qemu').length;
  const runningLXCs = vms.filter(v => v.status === 'running' && v.type === 'lxc').length;
  const totalLXCs   = vms.filter(v => v.type === 'lxc').length;

  const cpuPct = node ? (node.cpu ?? 0) * 100 : 0;
  const memPct = node?.memTotal > 0 ? (node.mem / node.memTotal) * 100 : 0;

  const topVMs = [...vms]
    .filter(v => v.status === 'running')
    .sort((a, b) => (b.cpu ?? 0) - (a.cpu ?? 0))
    .slice(0, 4);

  return (
    <ServiceTile icon="🖥️" name="Proxmox" desc="lambertlab" color={color} online={online} link="https://192.168.0.206:8006" large>
      {online && (
        <div className="flex flex-col gap-2">
          <div className="flex gap-4">
            <div>
              <span className="text-3xl font-bold leading-none" style={{ color }}>{runningVMs}</span>
              <span className="text-sm text-slate-400 ml-1.5">/ {totalVMs} VMs</span>
            </div>
            <div>
              <span className="text-3xl font-bold leading-none text-slate-300">{runningLXCs}</span>
              <span className="text-sm text-slate-400 ml-1.5">/ {totalLXCs} LXCs</span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 border-t border-white/5 pt-2">
            {[
              { label: 'CPU', pct: cpuPct, value: `${cpuPct.toFixed(1)}%` },
              { label: 'RAM', pct: memPct, value: `${formatBytes(node.mem)} / ${formatBytes(node.memTotal)}` },
            ].map(({ label, pct, value }) => (
              <div key={label}>
                <div className="flex justify-between text-[11px] mb-0.5">
                  <span className="text-slate-400">{label}</span>
                  <span className="font-mono text-slate-300">{value}</span>
                </div>
                <div className="w-full h-1 rounded-full bg-white/[0.06]">
                  <div className="h-1 rounded-full transition-all duration-700"
                    style={{ width: `${Math.min(pct, 100)}%`, background: color, boxShadow: `0 0 6px ${color}60` }} />
                </div>
              </div>
            ))}
          </div>

          {topVMs.length > 0 && (
            <div className="flex flex-col gap-1 border-t border-white/5 pt-2">
              <span className="text-[9px] font-mono uppercase tracking-widest text-slate-600 mb-0.5">Top Processes</span>
              {topVMs.map(vm => (
                <div key={vm.id} className="flex justify-between items-center text-[11px]">
                  <span className="text-slate-400 truncate mr-2">{vm.name}</span>
                  <span className="font-mono text-slate-500 flex-shrink-0">{((vm.cpu ?? 0) * 100).toFixed(1)}%</span>
                </div>
              ))}
            </div>
          )}

          <div className="text-[10px] font-mono text-slate-600 border-t border-white/5 pt-1.5">
            ↑ {formatUptime(node.uptime)} · PVE {node.pveVersion?.split('/')[1]?.split('-')[0] ?? '—'}
          </div>
        </div>
      )}
    </ServiceTile>
  );
}

export function UptimeKumaCard() {
  const color = '#5cdd8b';
  return (
    <ServiceTile icon="📡" name="Uptime Kuma" desc="Service Monitor" color={color} online={true} link="http://192.168.0.216:3001">
      <div className="flex items-end gap-1">
        <span className="text-3xl font-bold leading-none" style={{ color }}>↑</span>
        <span className="text-sm text-slate-300 leading-none mb-0.5">all monitors</span>
      </div>
    </ServiceTile>
  );
}
