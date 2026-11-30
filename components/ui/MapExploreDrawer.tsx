"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  X,
  Moon,
  Sun,
  Layers,
  Sparkles,
  Info,
  MapPin,
  Compass,
  Download,
  Bookmark,
  ChevronRight,
  Navigation,
  RotateCcw,
} from "lucide-react";
import { LayerType } from "@/types/map";
import { getSavedLandmarks } from "@/lib/bookmarks";

export interface MapExploreDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeLayer: LayerType;
  onChangeLayer: (layer: LayerType) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenAskMaps?: () => void;
  showDistricts?: boolean;
  onToggleDistricts?: () => void;
  showMarkerClusters?: boolean;
  onToggleMarkerClusters?: () => void;
  showMetroLines?: boolean;
  onToggleMetroLines?: () => void;
  onOpenPlacesExplorer?: () => void;
  totalMarkersCount?: number;
  showTraffic?: boolean;
  onToggleTraffic?: () => void;
  showHeatmap?: boolean;
  onToggleHeatmap?: () => void;
  showDrawTools?: boolean;
  onToggleDrawTools?: () => void;
  onOpenNearby?: () => void;
  onFlyToCoords?: (coords: [number, number]) => void;
  onResetView?: () => void;
}

// Iconic Delhi landmarks for 1-click exploration
const DELHI_POPULAR_HUBS = [
  { name: "Connaught Place", coords: [28.6315, 77.2167], emoji: "⭕" },
  { name: "India Gate", coords: [28.6129, 77.2295], emoji: "🏛️" },
  { name: "Red Fort", coords: [28.6562, 77.2410], emoji: "🏰" },
  { name: "Qutub Minar", coords: [28.5244, 77.1855], emoji: "🗼" },
  { name: "Lotus Temple", coords: [28.5535, 77.2588], emoji: "🌸" },
  { name: "Chandni Chowk", coords: [28.6506, 77.2303], emoji: "🛍️" },
  { name: "Aerocity", coords: [28.5492, 77.1215], emoji: "✈️" },
];

interface SleekToggleProps {
  checked: boolean;
  onChange: () => void;
  ariaLabel: string;
  theme?: "indigo" | "emerald" | "blue" | "orange" | "rose" | "purple" | "amber";
}

function SleekToggle({ checked, onChange, ariaLabel, theme = "blue" }: SleekToggleProps) {
  const activeBg = {
    indigo: "bg-indigo-600 shadow-indigo-500/35 ring-indigo-400/30",
    emerald: "bg-emerald-600 shadow-emerald-500/35 ring-emerald-400/30",
    blue: "bg-blue-600 shadow-blue-500/35 ring-blue-400/30",
    orange: "bg-gradient-to-r from-amber-500 to-orange-600 shadow-orange-500/35 ring-orange-400/30",
    rose: "bg-rose-600 shadow-rose-500/35 ring-rose-400/30",
    purple: "bg-purple-600 shadow-purple-500/35 ring-purple-400/30",
    amber: "bg-amber-500 shadow-amber-500/35 ring-amber-400/30",
  }[theme];

  const dotColor = {
    indigo: "bg-indigo-600",
    emerald: "bg-emerald-600",
    blue: "bg-blue-600",
    orange: "bg-orange-600",
    rose: "bg-rose-600",
    purple: "bg-purple-600",
    amber: "bg-amber-500",
  }[theme];

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-all duration-300 ease-in-out focus:outline-none shadow-inner active:scale-90 select-none ${
        checked
          ? `${activeBg} shadow-sm ring-1`
          : "bg-slate-300 dark:bg-slate-700 hover:bg-slate-350 dark:hover:bg-slate-650"
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none relative inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      >
        <span
          className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 ${
            checked ? "opacity-100" : "opacity-0"
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
        </span>
      </span>
    </button>
  );
}

export function MapExploreDrawer({
  isOpen,
  onClose,
  activeLayer,
  onChangeLayer,
  isDarkMode,
  onToggleDarkMode,
  onOpenAskMaps,
  showDistricts = true,
  onToggleDistricts,
  showMarkerClusters = true,
  onToggleMarkerClusters,
  showMetroLines = true,
  onToggleMetroLines,
  onOpenPlacesExplorer,
  totalMarkersCount = 1200,
  showTraffic = false,
  onToggleTraffic,
  showHeatmap = false,
  onToggleHeatmap,
  showDrawTools = false,
  onToggleDrawTools,
  onOpenNearby,
  onFlyToCoords,
  onResetView,
}: MapExploreDrawerProps) {
  const [savedCount, setSavedCount] = useState<number>(0);

  useEffect(() => {
    const updateCount = () => {
      const saved = getSavedLandmarks();
      setSavedCount(saved.length);
    };

    updateCount();
    window.addEventListener("delhi_bookmarks_changed", updateCount);
    return () => window.removeEventListener("delhi_bookmarks_changed", updateCount);
  }, []);

  if (!isOpen) return null;

  const handleInstallClick = () => {
    const event = new CustomEvent("delhi_pwa_install_request");
    window.dispatchEvent(event);
    onClose();
  };

  // Count active map layers for quick badge summary
  const activeLayersCount = [
    showMetroLines,
    showDistricts,
    showMarkerClusters,
    showHeatmap,
    showTraffic,
  ].filter(Boolean).length;

  return (
    <>
      {/* Blurred Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 transition-opacity animate-in fade-in duration-200"
      />

      {/* Sleek Native Mobile & Desktop Navigation Drawer */}
      <div className="fixed top-0 left-0 bottom-0 w-[85vw] sm:w-[370px] max-w-[370px] bg-white dark:bg-[#1a1c1e] text-slate-800 dark:text-slate-100 z-50 shadow-2xl flex flex-col animate-in slide-in-from-left duration-250 border-r border-slate-200/90 dark:border-slate-800">
        {/* 1. Modern Header */}
        <div className="p-4 sm:p-4.5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 p-1 shadow-md border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-800">
                <Image
                  src="/brand/logo.png?v=4"
                  alt="Delhi Explorer Logo"
                  width={56}
                  height={56}
                  className="w-full h-full object-contain"
                  priority
                />
              </div>

              <div className="min-w-0">
                <h2 className="font-instagram text-[32px] sm:text-[34px] text-slate-900 dark:text-white leading-none tracking-wide truncate">
                  Delhi Explorer
                </h2>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[9.5px] font-extrabold px-2 py-0.5 rounded-full bg-blue-100/90 text-blue-700 dark:bg-blue-950 dark:text-blue-300 uppercase tracking-widest inline-block font-sans">
                    Interactive Map
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors shrink-0"
              aria-label="Close Menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 2. Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
          {/* Delhi Explorer AI Premier Launch Card */}
          {onOpenAskMaps && (
            <button
              onClick={() => {
                onClose();
                onOpenAskMaps();
              }}
              className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white shadow-md flex items-center justify-between group hover:shadow-lg transition-all active:scale-[0.98]"
            >
              <div className="flex items-center gap-3 text-left min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
                  <Sparkles className="w-4.5 h-4.5 text-amber-300 animate-pulse" />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-xs sm:text-sm flex items-center gap-1.5">
                    <span>Ask AI Copilot</span>
                    <span className="text-[9px] bg-white/25 px-1.5 py-0.2 rounded font-extrabold uppercase">
                      New
                    </span>
                  </div>
                  <div className="text-[11px] text-blue-100 font-normal truncate mt-0.5">
                    Live transit, landmarks & food guide
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/80 group-hover:translate-x-0.5 transition-transform shrink-0" />
            </button>
          )}

          {/* Map Styles Section */}
          <div className="bg-slate-50/80 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
              <span className="flex items-center gap-1.5 uppercase text-[10px] tracking-wider text-slate-400">
                <Layers className="w-3.5 h-3.5 text-blue-500" />
                <span>Map Layers</span>
              </span>
              <span className="text-[10px] font-semibold text-blue-600 capitalize">
                {activeLayer === "osm" || activeLayer === "dark" ? "Street" : activeLayer}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => onChangeLayer("osm")}
                className={`py-2 px-1 rounded-xl text-center border transition-all active:scale-95 flex flex-col items-center cursor-pointer ${
                  activeLayer === "osm" || activeLayer === "dark"
                    ? "border-blue-600 bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 font-bold shadow-xs ring-1 ring-blue-500/30"
                    : "border-slate-200/80 dark:border-slate-700/80 hover:bg-white dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                <span className="text-lg">🗺️</span>
                <span className="text-[11px] mt-0.5 font-medium">Street</span>
              </button>

              <button
                onClick={() => onChangeLayer("satellite")}
                className={`py-2 px-1 rounded-xl text-center border transition-all active:scale-95 flex flex-col items-center cursor-pointer ${
                  activeLayer === "satellite"
                    ? "border-blue-600 bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 font-bold shadow-xs ring-1 ring-blue-500/30"
                    : "border-slate-200/80 dark:border-slate-700/80 hover:bg-white dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                <span className="text-lg">🛰️</span>
                <span className="text-[11px] mt-0.5 font-medium">Satellite</span>
              </button>

              <button
                onClick={() => onChangeLayer("terrain")}
                className={`py-2 px-1 rounded-xl text-center border transition-all active:scale-95 flex flex-col items-center cursor-pointer ${
                  activeLayer === "terrain"
                    ? "border-blue-600 bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 font-bold shadow-xs ring-1 ring-blue-500/30"
                    : "border-slate-200/80 dark:border-slate-700/80 hover:bg-white dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                <span className="text-lg">🏔️</span>
                <span className="text-[11px] mt-0.5 font-medium">Terrain</span>
              </button>
            </div>
          </div>

          {/* Quick City Landmarks / Fly-To Hotspots */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1.5">
                <Navigation className="w-3 h-3 text-blue-500" />
                <span>Popular Delhi Hubs</span>
              </span>
              {onResetView && (
                <button
                  onClick={() => {
                    onClose();
                    onResetView();
                  }}
                  className="text-[10px] font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1 hover:underline cursor-pointer"
                  title="Reset to Central Delhi"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>Reset Center</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {DELHI_POPULAR_HUBS.map((hub) => (
                <button
                  key={hub.name}
                  onClick={() => {
                    onClose();
                    onFlyToCoords?.(hub.coords as [number, number]);
                  }}
                  className="shrink-0 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-blue-50 hover:border-blue-300 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 border border-slate-200/70 dark:border-slate-700/60 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-2xs"
                >
                  <span className="text-xs">{hub.emoji}</span>
                  <span className="whitespace-nowrap text-[11px] font-semibold">{hub.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Section 1: Map Overlays & Layers */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                Map Overlays & Visuals
              </span>
              <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200/50 dark:border-blue-800/50">
                {activeLayersCount} active
              </span>
            </div>

            <div className="bg-slate-50/80 dark:bg-slate-800/40 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 divide-y divide-slate-200/60 dark:divide-slate-700/50 overflow-hidden">
              {/* Night Mode Switch */}
              <div
                className={`p-3 flex items-center justify-between transition-colors ${
                  isDarkMode ? "bg-indigo-50/30 dark:bg-indigo-950/20" : ""
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-white dark:bg-slate-700 flex items-center justify-center shadow-2xs">
                    {isDarkMode ? (
                      <Moon className="w-4 h-4 text-indigo-400" />
                    ) : (
                      <Sun className="w-4 h-4 text-amber-500" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block leading-tight">
                        Night Mode
                      </span>
                      {isDarkMode && (
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                          Active
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {isDarkMode ? "Dark Theme Active" : "Light Theme Active"}
                    </span>
                  </div>
                </div>

                <SleekToggle
                  checked={isDarkMode}
                  onChange={onToggleDarkMode}
                  ariaLabel="Toggle Night Mode"
                  theme="indigo"
                />
              </div>

              {/* Delhi Metro Network Toggle */}
              {onToggleMetroLines && (
                <div
                  className={`p-3 flex items-center justify-between transition-colors ${
                    showMetroLines ? "bg-emerald-50/30 dark:bg-emerald-950/20" : ""
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-2xs text-sm">
                      🚇
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block leading-tight">
                          Delhi Metro Network
                        </span>
                        {showMetroLines && (
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/80 px-1.5 py-0.2 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            10 Lines
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        Lines, Interchanges & Stations
                      </span>
                    </div>
                  </div>

                  <SleekToggle
                    checked={showMetroLines}
                    onChange={onToggleMetroLines}
                    ariaLabel="Toggle Delhi Metro"
                    theme="emerald"
                  />
                </div>
              )}

              {/* Level 2: Delhi 11 Districts Choropleth Toggle */}
              {onToggleDistricts && (
                <div
                  className={`p-3 flex items-center justify-between transition-colors ${
                    showDistricts ? "bg-indigo-50/30 dark:bg-indigo-950/20" : ""
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-2xs text-sm">
                      🏛️
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block leading-tight">
                          Delhi Districts Layer
                        </span>
                        {showDistricts && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                            11 Districts
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        11 Districts GeoJSON Choropleth
                      </span>
                    </div>
                  </div>

                  <SleekToggle
                    checked={showDistricts}
                    onChange={onToggleDistricts}
                    ariaLabel="Toggle Districts Layer"
                    theme="indigo"
                  />
                </div>
              )}

              {/* Level 2: Marker Clustering Toggle */}
              {onToggleMarkerClusters && (
                <div
                  className={`p-3 flex items-center justify-between transition-colors ${
                    showMarkerClusters ? "bg-blue-50/30 dark:bg-blue-950/20" : ""
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-2xs text-sm">
                      📍
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block leading-tight">
                          Marker Clustering
                        </span>
                        {showMarkerClusters && (
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-950/80 px-1.5 py-0.2 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                            Active
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        1,200 High-Performance POIs
                      </span>
                    </div>
                  </div>

                  <SleekToggle
                    checked={showMarkerClusters}
                    onChange={onToggleMarkerClusters}
                    ariaLabel="Toggle Marker Clustering"
                    theme="blue"
                  />
                </div>
              )}

              {/* Level 4: Heatmap Density Layer Switch */}
              {onToggleHeatmap && (
                <div
                  className={`p-3 flex items-center justify-between transition-colors ${
                    showHeatmap ? "bg-orange-50/30 dark:bg-orange-950/20" : ""
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center shadow-2xs text-sm">
                      🔥
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block leading-tight">
                          Heatmap Density Layer
                        </span>
                        {showHeatmap && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300">
                            Leaflet.heat
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        Visual density of 1,200+ places
                      </span>
                    </div>
                  </div>

                  <SleekToggle
                    checked={showHeatmap}
                    onChange={onToggleHeatmap}
                    ariaLabel="Toggle Heatmap Density Layer"
                    theme="orange"
                  />
                </div>
              )}

              {/* Live Traffic Overlay Switch */}
              {onToggleTraffic && (
                <div
                  className={`p-3 flex items-center justify-between transition-colors ${
                    showTraffic ? "bg-rose-50/30 dark:bg-rose-950/20" : ""
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-2xs text-sm">
                      🚦
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block leading-tight">
                          Live Traffic Conditions
                        </span>
                        {showTraffic && (
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold text-rose-700 dark:text-rose-300 bg-rose-100 dark:bg-rose-950/80 px-1.5 py-0.2 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                            Live Sensor
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        Real-time congestion & delays
                      </span>
                    </div>
                  </div>

                  <SleekToggle
                    checked={showTraffic}
                    onChange={onToggleTraffic}
                    ariaLabel="Toggle Traffic Conditions"
                    theme="rose"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Section 2: Tools & Discovery */}
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 px-0.5">
              Tools & Discovery
            </span>

            <div className="bg-slate-50/80 dark:bg-slate-800/40 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 divide-y divide-slate-200/60 dark:divide-slate-700/50 overflow-hidden">
              {/* Level 3: Drawing Tools & Measurement Switch */}
              {onToggleDrawTools && (
                <div
                  className={`p-3 flex items-center justify-between transition-colors ${
                    showDrawTools ? "bg-purple-50/30 dark:bg-purple-950/20" : ""
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shadow-2xs text-sm">
                      ✏️
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block leading-tight">
                          Drawing & Measurements
                        </span>
                        {showDrawTools && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                            Active
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        Polygons, Lines, Area & Distance
                      </span>
                    </div>
                  </div>

                  <SleekToggle
                    checked={showDrawTools}
                    onChange={onToggleDrawTools}
                    ariaLabel="Toggle Drawing Tools"
                    theme="purple"
                  />
                </div>
              )}

              {/* Level 3: Overpass Nearby Search */}
              {onOpenNearby && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenNearby();
                  }}
                  className="w-full p-3 flex items-center justify-between text-left hover:bg-white dark:hover:bg-slate-800/60 transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center shadow-2xs text-sm">
                      🔍
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block leading-tight">
                        Find Nearby (Overpass API)
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Cafés, ATMs, Hospitals, Fuel & more
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>
              )}

              {/* Level 2: Places Explorer (1,200 Markers) */}
              {onOpenPlacesExplorer && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenPlacesExplorer();
                  }}
                  className="w-full p-3 flex items-center justify-between text-left hover:bg-white dark:hover:bg-slate-800/60 transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center shadow-2xs">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block leading-tight">
                        Places Explorer
                      </span>
                      <span className="text-[10px] text-slate-400">
                        1,200+ Clustered Directory & Filters
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                      {totalMarkersCount}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </button>
              )}

              {/* Saved Places */}
              {onOpenAskMaps && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenAskMaps();
                  }}
                  className="w-full p-3 flex items-center justify-between text-left hover:bg-white dark:hover:bg-slate-800/60 transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center shadow-2xs">
                      <Bookmark className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block leading-tight">
                        Saved Places
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {savedCount > 0 ? `${savedCount} landmarks bookmarked` : "Bookmark places for 1-click access"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {savedCount > 0 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                        {savedCount}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </button>
              )}

              {/* Install PWA App */}
              <button
                onClick={handleInstallClick}
                className="w-full p-3 flex items-center justify-between text-left hover:bg-white dark:hover:bg-slate-800/60 transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center shadow-2xs">
                    <Download className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block leading-tight">
                      Install PWA App
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Offline map & home screen icon
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-blue-600 text-white shadow-2xs group-hover:bg-blue-700 transition-colors shrink-0">
                  Install
                </span>
              </button>
            </div>
          </div>

          {/* Quick Info & Tips */}
          <div className="bg-slate-50/70 dark:bg-slate-800/30 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-700/40 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
              <Compass className="w-3.5 h-3.5 text-blue-500" />
              <span>Features Overview</span>
            </div>
            <ul className="text-[11px] text-slate-500 dark:text-slate-400 space-y-1.5">
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>Delhi landmarks & red drop pins</span>
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span>All-India search & voice mic input</span>
              </li>
              <li className="flex items-center gap-2">
                <Info className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span>GPS locate me & live zoom/coordinates</span>
              </li>
            </ul>
          </div>
        </div>

        {/* 3. Footer */}
        <div className="p-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 text-[11px] text-slate-400 flex items-center justify-between shrink-0 font-medium">
          <div className="flex items-center gap-1">
            <span>OpenStreetMap & Leaflet</span>
          </div>
          <span>Delhi Explorer</span>
        </div>
      </div>
    </>
  );
}
