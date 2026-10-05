import React, { useState, useEffect } from 'react';

const REFRESH = 1000 * 60 * 15; // 15 min

export default function WeatherWidget({ city }) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [useCelsius, setUseCelsius] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/weather?cities=${encodeURIComponent(city)}`);
        const json = await res.json();
        if (!cancelled) { setData(json[0]); setLoading(false); }
      } catch {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    const t = setInterval(load, REFRESH);
    return () => { cancelled = true; clearInterval(t); };
  }, [city]);

  const temp      = useCelsius ? data?.tempC      : data?.tempF;
  const feelsLike = useCelsius ? data?.feelsLikeC : data?.feelsLikeF;
  const unit      = useCelsius ? '°C' : '°F';

  return (
    <div className="glass tile-hover rounded-2xl p-3.5 flex flex-col gap-2 relative cursor-default" style={{ minHeight: '140px' }}>
      {/* Temp unit toggle */}
      <div className="absolute top-3 right-3">
        <button
          onClick={() => setUseCelsius(v => !v)}
          className="text-[10px] font-mono text-slate-500 hover:text-slate-300 bg-white/5 px-1.5 py-0.5 rounded transition-colors"
        >
          {useCelsius ? '°C' : '°F'}
        </button>
      </div>

      {/* Icon + temp */}
      <div className="flex items-center gap-2.5 mt-1">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
          style={{ background: 'rgba(96,165,250,0.12)', border: '1px solid rgba(96,165,250,0.2)' }}>
          {loading ? '…' : (data?.error ? '⚠️' : data?.icon ?? '🌡️')}
        </div>
        <div>
          <div className="text-sm font-semibold text-white truncate">{city}</div>
          <div className="text-[11px] text-slate-400">Weather</div>
        </div>
      </div>

      {loading && (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-4 h-4 rounded-full border border-slate-600 border-t-slate-400 animate-spin" />
        </div>
      )}

      {!loading && data && !data.error && (
        <>
          {/* Big temp */}
          <div className="flex items-end gap-1">
            <span className="text-3xl font-bold text-white leading-none">{temp}</span>
            <span className="text-lg text-slate-400 leading-none mb-0.5">{unit}</span>
          </div>

          <div className="text-xs text-slate-300 leading-tight">{data.desc}</div>

          {/* Stats row */}
          <div className="flex gap-2 flex-wrap text-[10px] text-slate-400 font-mono mt-auto pt-1 border-t border-white/5">
            <span>Feels {feelsLike}{unit}</span>
            <span className="text-slate-600">·</span>
            <span>💧 {data.humidity}%</span>
            <span className="text-slate-600">·</span>
            <span>💨 {data.windMph}mph</span>
          </div>
        </>
      )}

      {!loading && data?.error && (
        <div className="text-xs text-red-400 mt-auto">Could not load weather</div>
      )}
    </div>
  );
}
