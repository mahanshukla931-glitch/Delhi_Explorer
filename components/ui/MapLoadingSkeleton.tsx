import React from "react";

export function MapLoadingSkeleton() {
  return (
    <div className="w-full h-full min-h-[500px] relative overflow-hidden bg-transparent select-none">
      {/* 3KB high-speed preloaded basemap placeholder: establishes instant sub-500ms full-screen LCP */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/delhi-basemap-tiny.webp"
        alt="Delhi Basemap Preview"
        loading="eager"
        fetchPriority="high"
        className="absolute inset-0 w-full h-full object-cover opacity-60 dark:opacity-30 filter blur-[0.5px] pointer-events-none"
      />

      {/* Instant inline SVG road grid pattern */}
      <svg
        className="absolute inset-0 w-full h-full opacity-40 dark:opacity-20 pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="map-roads-grid" width="100" height="100" patternUnits="userSpaceOnUse">
            <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#cbd5e1" strokeWidth="1" />
            <path d="M 0 50 Q 35 25 100 60" fill="none" stroke="#94a3b8" strokeWidth="3" />
            <path d="M 50 0 Q 75 50 25 100" fill="none" stroke="#64748b" strokeWidth="2.5" strokeDasharray="8,5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#map-roads-grid)" />
      </svg>

      {/* Sleek, High-Tech Geospatial Radar Loader (Zero logos, pure attractive map scanning animation) */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {/* Pulsing Sonar Waves */}
        <div className="relative flex items-center justify-center">
          {/* Outermost Expanding Ring */}
          <div className="absolute w-72 h-72 rounded-full border border-blue-400/20 dark:border-blue-500/20 animate-ping [animation-duration:3s]" />
          
          {/* Middle Sonar Wave */}
          <div className="absolute w-48 h-48 rounded-full border border-indigo-500/30 dark:border-indigo-400/30 animate-ping [animation-duration:2.2s]" />

          {/* Inner Glowing Ring */}
          <div className="absolute w-28 h-28 rounded-full border border-blue-500/50 dark:border-blue-400/50 animate-ping [animation-duration:1.5s]" />

          {/* Radar Scanning Sweep Cone */}
          <div className="w-56 h-56 rounded-full relative overflow-hidden border border-blue-400/30 dark:border-blue-500/30 shadow-[0_0_30px_rgba(59,130,246,0.15)] bg-blue-500/[0.03]">
            <div
              className="absolute inset-0 animate-radar-sweep origin-center"
              style={{
                background: "conic-gradient(from 0deg, rgba(59, 130, 246, 0.45) 0deg, rgba(99, 102, 241, 0.15) 45deg, transparent 75deg)",
              }}
            />
            {/* Crosshair Grid Lines */}
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-blue-400/20" />
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-blue-400/20" />
          </div>

          {/* Center Glowing Satellite GPS Beacon Core */}
          <div className="absolute w-4 h-4 rounded-full bg-blue-600 dark:bg-blue-500 shadow-[0_0_15px_#3b82f6] flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
          </div>
        </div>
      </div>

      {/* Modern Floating Bottom Status Pill */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none z-10">
        <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/90 dark:bg-[#1a1c1e]/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 shadow-xl">
          <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 animate-ping" />
          <span className="text-xs font-bold tracking-wide text-slate-700 dark:text-slate-200">
            Scanning Delhi Geospatial Grid...
          </span>
        </div>
      </div>
    </div>
  );
}
