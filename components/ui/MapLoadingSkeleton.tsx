import React from "react";
import Image from "next/image";

export function MapLoadingSkeleton() {
  return (
    <div className="w-full h-full min-h-[500px] relative overflow-hidden bg-transparent select-none text-slate-600 dark:text-slate-300">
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
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="flex flex-col items-center p-6 rounded-3xl bg-white/95 dark:bg-[#202124]/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/60 shadow-2xl max-w-xs text-center">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3 p-1">
            <Image
              src="/brand/icon-192.png"
              alt="Delhi Explorer Logo"
              width={64}
              height={64}
              className="w-full h-full object-contain animate-pulse"
              priority
            />
          </div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            Delhi Explorer
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
            Loading interactive map & landmarks...
          </p>
        </div>
      </div>
    </div>
  );
}
