import axios from 'axios';
import { readFileSync, writeFileSync, renameSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Token from a PKCE login made for this server alone (read-only playback scopes).
// Spotify rotates the refresh token on every refresh, so the new one is written back
// each time. Never copy this file between servers: each needs its own login.
const __dirname = dirname(fileURLToPath(import.meta.url));
const CACHE_MS = 5000;

let cache = { ts: 0, data: null };
let blockedUntil = 0;

// Read lazily: index.js loads .env after imports are evaluated.
const tokenFile = () => process.env.SPOTIFY_TOKEN_FILE || join(__dirname, '..', '.spotify-token.json');

function loadToken() {
  return JSON.parse(readFileSync(tokenFile(), 'utf8'));
}

function saveToken(token) {
  const tmp = `${tokenFile()}.tmp`;
  writeFileSync(tmp, JSON.stringify(token), { mode: 0o600 });
  renameSync(tmp, tokenFile());
}

async function accessToken() {
  const token = loadToken();
  if (token.expires_at - 60 > Date.now() / 1000) return token.access_token;

  const res = await axios.post('https://accounts.spotify.com/api/token',
    new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: token.refresh_token,
      client_id: process.env.SPOTIFY_CLIENT_ID,
    }), { timeout: 8000 });
  const fresh = {
    ...token,
    access_token: res.data.access_token,
    refresh_token: res.data.refresh_token || token.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + res.data.expires_in,
  };
  saveToken(fresh);
  return fresh.access_token;
}

function shape(track, extra = {}) {
  return {
    title: track.name,
    artist: track.artists.map(a => a.name).join(', '),
    album: track.album.name,
    art: track.album.images?.at(-2)?.url ?? track.album.images?.[0]?.url ?? null,
    url: track.external_urls?.spotify ?? null,
    durationMs: track.duration_ms,
    ...extra,
  };
}

async function fetchNowPlaying() {
  const headers = { Authorization: `Bearer ${await accessToken()}` };
  const api = path => axios.get(`https://api.spotify.com/v1/${path}`, { headers, timeout: 8000 });

  const player = await api('me/player');
  const item = player.status === 200 ? player.data?.item : null;
  if (item && item.type === 'track') {
    return {
      online: true,
      state: player.data.is_playing ? 'playing' : 'paused',
      track: shape(item, { progressMs: player.data.progress_ms, fetchedAt: Date.now() }),
      device: player.data.device ? { name: player.data.device.name, type: player.data.device.type,
                                     volume: player.data.device.volume_percent } : null,
    };
  }

  // Nothing playing (204), or a podcast: show the last track instead.
  const recent = await api('me/player/recently-played?limit=1');
  const last = recent.data?.items?.[0];
  return {
    online: true,
    state: 'idle',
    track: last ? shape(last.track, { playedAt: last.played_at }) : null,
    device: null,
  };
}

export async function getSpotifyData() {
  const now = Date.now();
  if (now - cache.ts < CACHE_MS && cache.data) return cache.data;
  if (now < blockedUntil) return cache.data ?? { online: false, error: 'rate limited' };

  try {
    cache = { ts: now, data: await fetchNowPlaying() };
  } catch (err) {
    if (err.response?.status === 429) {
      const wait = Number(err.response.headers['retry-after'] || 60);
      blockedUntil = now + wait * 1000;
    }
    const reason = err.code === 'ENOENT' ? 'not linked (no token file)'
      : err.response ? `Spotify ${err.response.status}` : err.message;
    if (!cache.data) return { online: false, error: reason };
  }
  return cache.data;
}
