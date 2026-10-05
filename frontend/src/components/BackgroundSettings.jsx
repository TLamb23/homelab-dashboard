import React, { useState } from 'react';

const PRESETS = [
  {
    label: 'Space Nebula',
    url: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=120&q=60',
  },
  {
    label: 'Milky Way',
    url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=120&q=60',
  },
  {
    label: 'Aurora',
    url: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=120&q=60',
  },
  {
    label: 'Dark Mountains',
    url: 'https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?w=120&q=60',
  },
  {
    label: 'Deep Ocean',
    url: 'https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=120&q=60',
  },
  {
    label: 'Abstract Dark',
    url: 'https://images.unsplash.com/photo-1557683311-eac922347aa1?w=1920&q=80',
    thumb: 'https://images.unsplash.com/photo-1557683311-eac922347aa1?w=120&q=60',
  },
];

export const DEFAULT_BG = PRESETS[0].url;

export default function BackgroundSettings({ current, onChange, onClose }) {
  const [customUrl, setCustomUrl] = useState('');

  return (
    <div className="glass-dark settings-enter rounded-2xl p-5 w-80 shadow-2xl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white">Background</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors text-lg leading-none">×</button>
      </div>

      {/* Presets grid */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {PRESETS.map((p) => (
          <button
            key={p.url}
            onClick={() => onChange(p.url)}
            className="relative rounded-lg overflow-hidden aspect-video group"
            style={{ border: current === p.url ? '2px solid #60a5fa' : '2px solid transparent' }}
          >
            <img src={p.thumb} alt={p.label} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
            <span className="absolute bottom-1 left-0 right-0 text-center text-[9px] text-white font-medium">
              {p.label}
            </span>
            {current === p.url && (
              <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-blue-400 flex items-center justify-center">
                <span className="text-[8px]">✓</span>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Custom URL */}
      <div className="border-t border-white/10 pt-4">
        <p className="text-xs text-slate-400 mb-2">Custom image URL</p>
        <div className="flex gap-2">
          <input
            type="url"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            placeholder="https://..."
            className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-400/50"
          />
          <button
            onClick={() => { if (customUrl) { onChange(customUrl); setCustomUrl(''); } }}
            className="px-3 py-1.5 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/30 text-blue-300 text-xs rounded-lg transition-colors"
          >
            Set
          </button>
        </div>
      </div>
    </div>
  );
}
