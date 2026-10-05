import React, { useState, useEffect } from 'react';

const POLL = 10000;
const COLOR = '#1db954';

function mmss(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function ago(iso) {
  const mins = Math.round((Date.now() - new Date(iso)) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  return hrs < 24 ? `${hrs}h ago` : `${Math.round(hrs / 24)}d ago`;
}

export default function SpotifyCard() {
  const [data, setData] = useState(null);
  const [, tick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch('/api/spotify');
        if (!cancelled) setData(await res.json());
      } catch {
        if (!cancelled) setData({ online: false, error: 'API unreachable' });
      }
    }
    load();
    const t = setInterval(load, POLL);
    return () => { cancelled = true; clearInterval(t); };
  }, []);

  // Advance the progress bar between polls while a track is playing.
  useEffect(() => {
    if (data?.state !== 'playing') return;
    const t = setInterval(() => tick(n => n + 1), 1000);
    return () => clearInterval(t);
  }, [data?.state]);

  const online  = data?.online ?? false;
  const track   = data?.track;
  const playing = data?.state === 'playing';
  const idle    = data?.state === 'idle';
  const progress = track?.progressMs != null
    ? Math.min(track.progressMs + (playing ? Date.now() - track.fetchedAt : 0), track.durationMs)
    : null;

  const Wrapper = track?.url ? 'a' : 'div';
  const link = track?.url ? { href: track.url, target: '_blank', rel: 'noopener noreferrer' } : {};

  return (
    <Wrapper {...link}
      className={`glass tile-hover rounded-2xl p-5 col-span-2 flex flex-col gap-3 relative transition-all duration-500
        ${track?.url ? 'cursor-pointer' : 'cursor-default'} ${!online && data ? 'opacity-40 saturate-0' : ''}`}>

      <div className="flex items-center justify-between">
        <span className="text-[9px] font-mono text-slate-500 bg-white/5 px-1.5 py-0.5 rounded">spotify</span>
        <span className="text-[10px] font-mono uppercase tracking-wider"
          style={{ color: playing ? COLOR : '#64748b' }}>
          {!data ? '…' : !online ? 'offline' : playing ? '▶ playing' : idle ? 'idle' : '❚❚ paused'}
        </span>
      </div>

      {online && track ? (
        <div className="flex items-center gap-3.5">
          {track.art ? (
            <img src={track.art} alt="" width="64" height="64"
              className={`w-16 h-16 rounded-xl flex-shrink-0 object-cover ${playing ? '' : 'opacity-60'}`}
              style={{ boxShadow: playing ? `0 0 16px ${COLOR}40` : 'none' }} />
          ) : (
            <div className="w-16 h-16 rounded-xl flex-shrink-0 flex items-center justify-center text-2xl"
              style={{ background: `${COLOR}20`, border: `1px solid ${COLOR}35` }}>🎵</div>
          )}
          <div className="min-w-0 flex-1">
            {idle && <div className="text-[10px] text-slate-500 mb-0.5">Last played · {track.playedAt ? ago(track.playedAt) : ''}</div>}
            <div className="text-base font-semibold text-white leading-tight truncate">{track.title}</div>
            <div className="text-[12px] text-slate-300 leading-tight truncate">{track.artist}</div>
            <div className="text-[11px] text-slate-500 leading-tight truncate">{track.album}</div>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
            style={{ background: `${COLOR}20`, border: `1px solid ${COLOR}35` }}>🎧</div>
          <div>
            <div className="text-base font-semibold text-white leading-tight">Spotify</div>
            <div className="text-[11px] text-slate-400 leading-tight">
              {!data ? 'Loading…' : data.error ? data.error : 'Nothing played recently'}
            </div>
          </div>
        </div>
      )}

      {online && track && progress != null && (
        <div className="flex flex-col gap-1 mt-auto">
          <div className="w-full h-1 rounded-full bg-white/[0.08]">
            <div className="h-1 rounded-full transition-[width] duration-1000 ease-linear"
              style={{ width: `${(progress / track.durationMs) * 100}%`, background: playing ? COLOR : '#64748b' }} />
          </div>
          <div className="flex justify-between text-[10px] font-mono text-slate-500 tabular-nums">
            <span>{mmss(progress)}</span>
            {data.device && (
              <span className="truncate px-2">
                {data.device.name}{data.device.volume != null ? ` · ${data.device.volume}%` : ''}
              </span>
            )}
            <span>{mmss(track.durationMs)}</span>
          </div>
        </div>
      )}
    </Wrapper>
  );
}
