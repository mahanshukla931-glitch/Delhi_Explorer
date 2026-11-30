import React from "react";
import { MapPin } from "lucide-react";

export function MapLoadingSkeleton() {
  return (
    <div className="w-full h-full min-h-[500px] relative overflow-hidden bg-slate-100 dark:bg-slate-900 select-none">
      {/* 1. Fast preloaded subtle basemap placeholder */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/delhi-basemap-tiny.webp"
        alt="Delhi Basemap Preview"
        loading="eager"
        fetchPriority="high"
        className="absolute inset-0 w-full h-full object-cover opacity-50 dark:opacity-25 filter blur-[1px] pointer-events-none"
      />

      {/* 2. Sleek horizontal linear shimmer effect (clean & non-circular) */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 dark:via-white/5 to-transparent -translate-x-full animate-[shimmer_2s_infinite] pointer-events-none" />

      {/* 3. Top Linear Loading Progress Bar (Google Maps / YouTube style) */}
      <div className="absolute top-0 left-0 right-0 h-1 z-10 bg-slate-200/50 dark:bg-slate-800/50 overflow-hidden">
        <div className="h-full w-full bg-gradient-to-r from-blue-600 via-indigo-500 to-blue-600 animate-[pulse_1.5s_ease-in-out_infinite]" />
      </div>

      {/* 4. Center Minimalist Floating Marker (Clean, modern, non-circular) */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
        <div className="flex flex-col items-center gap-2">
          {/* Gentle Floating Location Pin */}
          <div className="relative animate-bounce [animation-duration:1.8s]">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/30">
              <MapPin className="w-6 h-6 text-white" />
            </div>
            {/* Soft ground shadow */}
            <div className="w-8 h-2 mx-auto mt-1 rounded-full bg-slate-400/30 dark:bg-slate-600/30 filter blur-xs animate-pulse" />
          </div>

          {/* Clean Glassmorphic Status Badge */}
          <div className="mt-2 px-4 py-2 rounded-xl bg-white/95 dark:bg-slate-800/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/70 shadow-lg flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 animate-ping" />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Loading Delhi Interactive Map...
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
