import React, { useState, useEffect, useCallback, useRef } from 'react';
import NodeBanner from './components/NodeBanner.jsx';
import AppTile from './components/AppTile.jsx';
import { AdGuardCard, PlexCard, PiHoleCard, ProxmoxCard, UptimeKumaCard } from './components/ServiceCards.jsx';
import SettingsPanel, { DEFAULT_BG } from './components/SettingsPanel.jsx';
import SpotifyCard from './components/SpotifyCard.jsx';

const API = '/api';
const REFRESH_INTERVAL = 20000;
const SETTINGS_KEY = 'homelab-settings';

const DEFAULT_SETTINGS = {
  bg: DEFAULT_BG,
};

function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    return s ? { ...DEFAULT_SETTINGS, ...s } : DEFAULT_SETTINGS;
  } catch { return DEFAULT_SETTINGS; }
}

function Clock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="font-mono text-sm text-slate-300 tabular-nums select-none hidden sm:block">
      {time.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
      <span className="mx-2 opacity-30">·</span>
      {time.toLocaleTimeString()}
    </span>
  );
}

function SectionLabel({ children }) {
  return (
    <div className="flex items-center gap-3 mb-3">
      <span className="section-label">{children}</span>
      <div className="flex-1 h-px bg-white/5" />
    </div>
  );
}

export default function App() {
  const [data, setData]               = useState(null);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing]   = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings]       = useState(loadSettings);
  const settingsRef = useRef(null);

  // Sync background + persist settings
  useEffect(() => {
    const bg = document.getElementById('bg-layer');
    if (bg) bg.style.backgroundImage = `url(${settings.bg})`;
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  // Close settings on outside click
  useEffect(() => {
    function handler(e) {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) setShowSettings(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchData = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const res = await fetch(`${API}/all`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setData(await res.json());
      setLastUpdated(Date.now());
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const t = setInterval(() => fetchData(), REFRESH_INTERVAL);
    return () => clearInterval(t);
  }, [fetchData]);

  const proxmox = data?.proxmox;
  const docker  = data?.docker;
  const adguard = data?.adguard;
  const plex    = data?.plex;
  const pihole  = data?.pihole;

  const vms = proxmox?.vms
    ? [...proxmox.vms].sort((a, b) => {
        if (a.status === b.status) return a.name.localeCompare(b.name);
        return a.status === 'running' ? -1 : 1;
      })
    : [];

  const runningVms = vms.filter(v => v.status === 'running');
  const stoppedVms = vms.filter(v => v.status !== 'running');

  return (
    <div id="app">
      <div className="px-5 py-5">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl glass flex items-center justify-center text-xl">🏠</div>
            <div>
              <div className="text-base font-bold gradient-text leading-tight">lambertlab</div>
              <div className="text-[11px] text-slate-500">Home Lab Dashboard</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Clock />
            {lastUpdated && (
              <span className="text-xs text-slate-500 hidden md:block">
                synced {new Date(lastUpdated).toLocaleTimeString()}
              </span>
            )}

            <button onClick={() => fetchData(true)} disabled={refreshing}
              className="glass tile-hover rounded-xl px-3 py-2 text-xs text-slate-300 hover:text-white flex items-center gap-1.5 disabled:opacity-50">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                className={refreshing ? 'animate-spin' : ''}>
                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>
              </svg>
              Refresh
            </button>

            <div className="relative" ref={settingsRef}>
              <button onClick={() => setShowSettings(v => !v)}
                className={`glass tile-hover rounded-xl p-2.5 transition-colors ${showSettings ? 'text-white' : 'text-slate-400 hover:text-white'}`}
                title="Settings">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="3"/>
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>
                  <path d="M12 2v2m0 18v-2M2 12h2m18 0h-2m-2.93-7.07-1.41 1.41M7.34 16.66l-1.41 1.41M16.66 16.66l1.41 1.41M4.93 7.07l1.41 1.41"/>
                </svg>
              </button>
              {showSettings && (
                <div className="absolute right-0 top-12 z-50">
                  <SettingsPanel
                    settings={settings}
                    onChange={s => setSettings(s)}
                    onClose={() => setShowSettings(false)}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="glass rounded-xl p-4 mb-5 border-l-4 border-red-500 text-red-300 text-sm">
            ⚠ API error: {error}
          </div>
        )}

        {/* Loading */}
        {loading && !data && (
          <div className="flex flex-col items-center justify-center h-64 gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-blue-400/30 border-t-blue-400 animate-spin" />
            <p className="text-slate-400 text-sm">Connecting to lambertlab...</p>
          </div>
        )}

        {/* Node Banner */}
        {proxmox?.node && <NodeBanner node={proxmox.node} />}

        {/* Unified grid — large service cards first, then VMs + widgets fill in */}
        <div className="grid grid-cols-6 gap-3 mb-4">

          {/* Large service cards — each col-span-2, fill top row */}
          <AdGuardCard data={adguard} />
          <PlexCard data={plex} />
          <PiHoleCard data={pihole} />
          <ProxmoxCard data={proxmox} />
          <SpotifyCard />

          {/* Running VMs — col-span-1 each */}
          {runningVms.map(vm => (
            <AppTile key={vm.id} vm={vm}
              dockerContainers={vm.name === 'docker' && Array.isArray(docker) ? docker : null}
            />
          ))}

          {/* Uptime Kuma */}
          <UptimeKumaCard />
        </div>

        {/* Stopped VMs — compact chips at the bottom */}
        {stoppedVms.length > 0 && (
          <div className="mb-4">
            <SectionLabel>Offline — {stoppedVms.length} stopped</SectionLabel>
            <div className="flex flex-wrap gap-2">
              {stoppedVms.map(vm => <AppTile key={vm.id} vm={vm} />)}
            </div>
          </div>
        )}

        <div className="text-center text-xs text-slate-700 pb-2">
          lambertlab · Proxmox 8 · refreshes every 20s
        </div>
      </div>
    </div>
  );
}
