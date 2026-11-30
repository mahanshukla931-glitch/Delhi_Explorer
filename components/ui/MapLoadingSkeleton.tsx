import React from "react";
import Image from "next/image";

export function MapLoadingSkeleton() {
  return (
    <div className="w-full h-full min-h-[500px] relative overflow-hidden bg-slate-100 dark:bg-[#1a1b1e] select-none text-slate-600 dark:text-slate-300">
      {/* High-priority instant base map paint for Lighthouse LCP < 1.0s */}
      <Image
        src="/brand/delhi-basemap.webp"
        alt="Delhi Basemap Overview"
        fill
        priority
        sizes="100vw"
        className="object-cover opacity-60 dark:opacity-40 filter saturate-75"
      />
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
