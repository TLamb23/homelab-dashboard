import React, { useState, useEffect } from 'react';

// Common city → IANA timezone mapping
const CITY_TZ = {
  'Nashville':      'America/Chicago',
  'Chicago':        'America/Chicago',
  'New York':       'America/New_York',
  'Los Angeles':    'America/Los_Angeles',
  'Denver':         'America/Denver',
  'Phoenix':        'America/Phoenix',
  'Honolulu':       'Pacific/Honolulu',
  'Anchorage':      'America/Anchorage',
  'London':         'Europe/London',
  'Paris':          'Europe/Paris',
  'Berlin':         'Europe/Berlin',
  'Amsterdam':      'Europe/Amsterdam',
  'Dubai':          'Asia/Dubai',
  'Mumbai':         'Asia/Kolkata',
  'Singapore':      'Asia/Singapore',
  'Tokyo':          'Asia/Tokyo',
  'Seoul':          'Asia/Seoul',
  'Sydney':         'Australia/Sydney',
  'Auckland':       'Pacific/Auckland',
  'São Paulo':      'America/Sao_Paulo',
  'Mexico City':    'America/Mexico_City',
  'Toronto':        'America/Toronto',
  'Vancouver':      'America/Vancouver',
};

function getTimezone(city) {
  return CITY_TZ[city] ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export default function ClockWidget({ city }) {
  const [time, setTime] = useState(new Date());
  const tz = getTimezone(city);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const timeStr = time.toLocaleTimeString('en-US', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
  const dateStr = time.toLocaleDateString('en-US', {
    timeZone: tz,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  // Determine if day or night there
  const localHour = parseInt(time.toLocaleString('en-US', { timeZone: tz, hour: 'numeric', hour12: false }));
  const isDay = localHour >= 6 && localHour < 20;

  return (
    <div className="glass tile-hover rounded-2xl p-3.5 flex flex-col gap-2 relative cursor-default" style={{ minHeight: '140px' }}>
      {/* Icon + city */}
      <div className="flex items-center gap-2.5 mt-1">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
          style={{ background: 'rgba(168,139,250,0.12)', border: '1px solid rgba(168,139,250,0.2)' }}>
          {isDay ? '🌤️' : '🌙'}
        </div>
        <div>
          <div className="text-sm font-semibold text-white truncate">{city}</div>
          <div className="text-[11px] text-slate-400 truncate">{tz.replace('_', ' ')}</div>
        </div>
      </div>

      {/* Big time */}
      <div className="text-2xl font-bold text-white font-mono leading-none tabular-nums">
        {timeStr}
      </div>

      <div className="text-xs text-slate-400 mt-auto">{dateStr}</div>
    </div>
  );
}
