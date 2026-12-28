export function formatBytes(bytes, decimals = 1) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(decimals))} ${sizes[i]}`;
}

export function formatUptime(seconds) {
  if (!seconds) return '—';
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function formatNet(bytes) {
  if (!bytes) return '0 B';
  const k = 1000;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

// Returns category accent class based on tags
export function accentClass(tags = []) {
  const t = tags.join(' ').toLowerCase();
  if (t.includes('media'))    return 'accent-media';
  if (t.includes('docker'))   return 'accent-docker';
  if (t.includes('network') || t.includes('twingate') || t.includes('connector')) return 'accent-network';
  if (t.includes('monitor') || t.includes('security') || t.includes('wazuh')) return 'accent-monitor';
  if (t.includes('build'))    return 'accent-build';
  if (t.includes('auth') || t.includes('hacking')) return 'accent-security';
  return 'accent-default';
}

export function accentColor(tags = []) {
  const t = tags.join(' ').toLowerCase();
  if (t.includes('media'))    return '#a855f7';
  if (t.includes('docker'))   return '#3b82f6';
  if (t.includes('network') || t.includes('twingate') || t.includes('connector')) return '#06b6d4';
  if (t.includes('monitor') || t.includes('security')) return '#f97316';
  if (t.includes('build'))    return '#10b981';
  if (t.includes('baby'))     return '#f472b6';
  return '#475569';
}

export function metricColor(pct) {
  if (pct > 85) return { text: '#ef4444', stroke: '#ef4444' };
  if (pct > 65) return { text: '#f59e0b', stroke: '#f59e0b' };
  return { text: '#10b981', stroke: '#10b981' };
}

export const SERVICE_META = {
  'YAMS':              { icon: '🎬', desc: 'Media Requests',    color: '#a855f7', link: 'http://192.168.0.123:5055' },
  'wireguard':         { icon: '🔒', desc: 'VPN',               color: '#06b6d4', link: null },
  'adguard':           { icon: '🛡️', desc: 'DNS Blocker',       color: '#10b981', link: 'http://192.168.0.141' },
  'twingate-connector':{ icon: '🔗', desc: 'Network Connector', color: '#06b6d4', link: null },
  'Twingate':          { icon: '🌐', desc: 'Network Access',    color: '#06b6d4', link: null },
  'ubuntu':            { icon: '🐧', desc: 'Ubuntu Server',     color: '#e2620e', link: null },
  'build-server':      { icon: '🔨', desc: 'Build / Staging',   color: '#10b981', link: 'http://10.10.10.168:8090' },
  'baby-tracker-api':  { icon: '👶', desc: 'Baby Tracker API',  color: '#f472b6', link: 'http://10.10.10.114:3001/health' },
  'Plex-Ubuntu':       { icon: '🎞️', desc: 'Plex Media Server', color: '#e5a00d', link: 'http://192.168.0.154:32400/web' },
  'TrueNas':           { icon: '💾', desc: 'NAS / Storage',     color: '#3b82f6', link: 'http://192.168.0.170' },
  'docker':            { icon: '🐳', desc: 'Docker Host',       color: '#2496ed', link: 'https://10.10.10.113:9443' },
  'uptimekuma':        { icon: '📡', desc: 'Uptime Monitor',    color: '#5cdd8b', link: 'http://10.10.10.216:3001' },
};
