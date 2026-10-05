import axios from 'axios';

let sessionCache = { sid: null, expiresAt: 0 };

async function getSession(ip, password) {
  if (sessionCache.sid && Date.now() < sessionCache.expiresAt) return sessionCache.sid;
  const res = await axios.post(`http://${ip}/api/auth`, { password }, { timeout: 5000 });
  const { sid, validity } = res.data?.session ?? {};
  if (!sid) throw new Error('Pi-hole auth failed');
  sessionCache = { sid, expiresAt: Date.now() + (validity - 60) * 1000 };
  return sid;
}

export async function getPiHoleData() {
  const PIHOLE_IP   = process.env.PIHOLE_IP;
  const PIHOLE_PASS = process.env.PIHOLE_PASS || '';

  try {
    const sid = await getSession(PIHOLE_IP, PIHOLE_PASS);
    const headers = { 'X-FTL-SID': sid };

    const [summaryRes, topRes] = await Promise.allSettled([
      axios.get(`http://${PIHOLE_IP}/api/stats/summary`, { headers, timeout: 5000 }),
      axios.get(`http://${PIHOLE_IP}/api/stats/top_domains`, { headers, params: { blocked: true, count: 5 }, timeout: 5000 }),
    ]);

    if (summaryRes.status !== 'fulfilled') return { online: false };

    const s = summaryRes.value.data?.queries ?? {};
    const topBlocked = topRes.status === 'fulfilled'
      ? (topRes.value.data?.domains ?? []).map(d => [d.domain, d.count])
      : [];

    return {
      online: true,
      totalQueries:       s.total ?? 0,
      blockedQueries:     s.blocked ?? 0,
      blockRate:          parseFloat(s.percent_blocked ?? 0).toFixed(1),
      uniqueDomains:      s.unique_domains ?? 0,
      queriesCached:      s.cached ?? 0,
      topBlockedDomains:  topBlocked,
    };
  } catch {
    return { online: false };
  }
}
