import axios from 'axios';

export async function getPlexData() {
  const PLEX_IP    = process.env.PLEX_IP;
  const PLEX_PORT  = process.env.PLEX_PORT || 32400;
  const TOKEN      = process.env.PLEX_TOKEN || '';

  const p = TOKEN ? { 'X-Plex-Token': TOKEN } : {};

  try {
    const [identityRes, sessionsRes, libraryRes] = await Promise.allSettled([
      axios.get(`http://${PLEX_IP}:${PLEX_PORT}/identity`,        { params: p, timeout: 5000 }),
      axios.get(`http://${PLEX_IP}:${PLEX_PORT}/status/sessions`, { params: p, timeout: 5000 }),
      axios.get(`http://${PLEX_IP}:${PLEX_PORT}/library/sections`, { params: p, timeout: 5000 }),
    ]);

    const online = identityRes.status === 'fulfilled';
    let version = null;
    if (online) {
      const d = identityRes.value.data;
      version = (typeof d === 'object' ? d?.MediaContainer?.version : null)
        ?? String(d).match(/version="(\d+\.\d+\.\d+[^"]+)"/)?.[1]
        ?? null;
    }

    // Sessions (active streams)
    let sessions = [];
    if (sessionsRes.status === 'fulfilled') {
      const meta = sessionsRes.value.data?.MediaContainer?.Metadata ?? [];
      sessions = meta.map(s => ({
        title:    s.title,
        year:     s.year,
        type:     s.type,       // movie / episode
        show:     s.grandparentTitle ?? null,
        season:   s.parentIndex ?? null,
        episode:  s.index ?? null,
        thumb:    s.thumb ?? null,
        duration: s.duration ?? 0,
        progress: s.viewOffset ?? 0,
        user:     s.User?.title ?? 'Unknown',
        device:   s.Player?.device ?? s.Player?.platform ?? 'Unknown',
        state:    s.Player?.state ?? 'unknown',
        videoDecision: s.TranscodeSession?.videoDecision ?? 'direct',
        audioDecision: s.TranscodeSession?.audioDecision ?? 'direct',
      }));
    }

    // Library counts
    let libraries = [];
    if (libraryRes.status === 'fulfilled') {
      libraries = (libraryRes.value.data?.MediaContainer?.Directory ?? []).map(d => ({
        title: d.title,
        type:  d.type,
        count: d.count ?? null,
      }));
    }

    return {
      online,
      version,
      sessions,
      activeStreams: sessions.length,
      libraries,
      needsToken: !TOKEN,
    };
  } catch {
    return { online: false, sessions: [], libraries: [] };
  }
}
