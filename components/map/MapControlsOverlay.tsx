"use client";

import React, { useState, useEffect } from "react";
import { useMap } from "react-leaflet";
import {
  Plus,
  Minus,
  Maximize2,
  Minimize2,
  Share2,
  Check,
} from "lucide-react";
import { LayerType, UserLocationState } from "@/types/map";
import { DELHI_DEFAULT_CENTER, DELHI_DEFAULT_ZOOM } from "@/lib/constants";

interface MapControlsOverlayProps {
  activeLayer: LayerType;
  onChangeLayer: (layer: LayerType) => void;
  userLocation: UserLocationState;
  onLocateUser: () => void;
  mapZoom: number;
  centerCoords: [number, number];
  cursorCoords?: [number, number] | null;
  onOpenShare?: (data: { title: string; url: string; description?: string }) => void;
  mapRotation?: number;
  onResetRotation?: () => void;
  onToggleHeadingMode?: () => void;
  isHeadingMode?: boolean;
  compassHeading?: number;
}

export function MapControlsOverlay({
  activeLayer,
  onChangeLayer,
  mapZoom,
  centerCoords,
  cursorCoords,
  onOpenShare,
  mapRotation = 0,
  onResetRotation,
  onToggleHeadingMode,
  isHeadingMode = false,
  compassHeading = 0,
}: MapControlsOverlayProps) {
  const map = useMap();
  const [showLayerMenu, setShowLayerMenu] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Monitor fullscreen change events
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const handleResetDelhi = () => {
    map.flyTo(DELHI_DEFAULT_CENTER, DELHI_DEFAULT_ZOOM, { duration: 1.2 });
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.warn("Fullscreen error:", err);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch((err) => {
          console.warn("Exit fullscreen error:", err);
        });
      }
    }
  };

  const handleShareView = () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const title = `Delhi Explorer (${centerCoords[0].toFixed(3)}°, ${centerCoords[1].toFixed(3)}°)`;
    const description = `Interactive map view centered on Delhi at Zoom ${mapZoom}`;

    if (onOpenShare) {
      onOpenShare({ title, url, description });
      return;
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2500);
      });
    }
  };

  const handleCompassClick = () => {
    if (mapRotation !== 0) {
      // If map is currently rotated, smoothly reset back to North (0°)
      onResetRotation?.();
    } else if (onToggleHeadingMode) {
      // Toggle 360° Heading-Up Tracking Mode
      onToggleHeadingMode();
    } else {
      handleResetDelhi();
    }
  };

  // Angle of the compass needle (always pointing towards true North)
  const needleRotation = -(mapRotation || compassHeading || 0);

  return (
    <div className="pointer-events-none">
      {/* Top-Right: Fast Layer Switcher Pill */}
      <div
        className="leaflet-top leaflet-right"
        style={{ pointerEvents: "auto", zIndex: 1000 }}
      >
        <div
          className="relative m-3 sm:m-4 flex flex-col items-end transition-transform duration-300"
          style={{ transform: mapRotation !== 0 ? `rotate(${-mapRotation}deg)` : undefined }}
        >
          <button
            onClick={() => setShowLayerMenu(!showLayerMenu)}
            title="Switch Map Layers"
            aria-label="Switch Map Layer"
            className="w-10 h-10 rounded-full bg-white dark:bg-[#202124] border border-slate-200/90 dark:border-slate-700/80 shadow-[0_4px_14px_rgba(0,0,0,0.18)] flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-95 text-base cursor-pointer"
          >
            {activeLayer === "satellite" ? "🛰️" : activeLayer === "terrain" ? "🏔️" : "🗺️"}
          </button>

          {showLayerMenu && (
            <div className="mt-2 bg-white dark:bg-[#202124] rounded-2xl border border-slate-200/90 dark:border-slate-700/80 shadow-2xl p-1.5 flex flex-col gap-1 w-36 animate-in fade-in zoom-in-95 duration-150">
              <button
                onClick={() => {
                  onChangeLayer("osm");
                  setShowLayerMenu(false);
                }}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  activeLayer === "osm" || activeLayer === "dark"
                    ? "bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400"
                    : "text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <span>🗺️</span>
                <span>Street</span>
              </button>
              <button
                onClick={() => {
                  onChangeLayer("satellite");
                  setShowLayerMenu(false);
                }}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  activeLayer === "satellite"
                    ? "bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400"
                    : "text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <span>🛰️</span>
                <span>Satellite</span>
              </button>
              <button
                onClick={() => {
                  onChangeLayer("terrain");
                  setShowLayerMenu(false);
                }}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  activeLayer === "terrain"
                    ? "bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400"
                    : "text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <span>🏔️</span>
                <span>Terrain</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom-Right: Google Maps Style Floating Action Controls */}
      <div
        className="leaflet-bottom leaflet-right"
        style={{ pointerEvents: "auto", zIndex: 1000 }}
      >
        <div
          className="flex flex-col items-center gap-2 mb-20 sm:mb-6 mr-3 sm:mr-4 transition-transform duration-300"
          style={{ transform: mapRotation !== 0 ? `rotate(${-mapRotation}deg)` : undefined }}
        >
          {/* Google Maps Style Clean Pill Zoom Controls (+ / -) */}
          <div className="flex flex-col bg-white dark:bg-[#202124] rounded-2xl border border-slate-200/90 dark:border-slate-700/80 shadow-[0_4px_14px_rgba(0,0,0,0.18)] overflow-hidden">
            <button
              onClick={() => map.zoomIn()}
              title="Zoom in (+)"
              aria-label="Zoom in"
              className="w-10 h-10 flex items-center justify-center text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border-b border-slate-100 dark:border-slate-700 active:bg-blue-50 dark:active:bg-blue-950 cursor-pointer"
            >
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </button>
            <button
              onClick={() => map.zoomOut()}
              title="Zoom out (-)"
              aria-label="Zoom out"
              className="w-10 h-10 flex items-center justify-center text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors active:bg-blue-50 dark:active:bg-blue-950 cursor-pointer"
            >
              <Minus className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>

          {/* 360° Real-time Rotating Compass Button */}
          <button
            onClick={handleCompassClick}
            title={
              mapRotation !== 0
                ? "Reset to North (0°)"
                : isHeadingMode
                ? "360° Heading Mode Active (Tap to Reset)"
                : "360° Compass & Heading Mode"
            }
            aria-label="360 Degree Map Compass"
            className="w-10 h-10 rounded-full bg-white dark:bg-[#202124] border border-slate-200/80 dark:border-slate-700/60 text-slate-700 dark:text-slate-200 flex items-center justify-center shadow-[0_4px_14px_rgba(0,0,0,0.18)] hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-95 group relative cursor-pointer"
          >
            {/* Authentic Google Maps Style Rotating Needle */}
            <div
              className="relative w-6 h-6 flex items-center justify-center transition-transform duration-300 ease-out"
              style={{
                transform: `rotate(${needleRotation}deg)`,
              }}
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6 drop-shadow-2xs">
                {/* Red North needle */}
                <polygon points="12,2 8,12 12,10 16,12" fill="#ef4444" />
                {/* Slate South needle */}
                <polygon points="12,22 8,12 12,10 16,12" fill="#94a3b8" />
                {/* Center pivot point */}
                <circle cx="12" cy="11" r="1.5" fill="#0f172a" />
                {/* North Letter */}
                <text x="12" y="7.5" textAnchor="middle" fontSize="4.5" fontWeight="900" fill="#ffffff">N</text>
              </svg>
            </div>

            {/* Active Heading Indicator Beacon */}
            {isHeadingMode && (
              <span className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 animate-pulse" />
            )}
          </button>

          {/* 1-Click Share View URL Button */}
          <button
            onClick={handleShareView}
            title={isCopied ? "Link Copied!" : "Share Map View"}
            aria-label="Share Map View"
            className="w-10 h-10 rounded-full bg-white dark:bg-[#202124] border border-slate-200/80 dark:border-slate-700/60 text-slate-700 dark:text-slate-200 flex items-center justify-center shadow-[0_4px_14px_rgba(0,0,0,0.18)] hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-95 group relative cursor-pointer"
          >
            {isCopied ? (
              <Check className="w-4 h-4 text-emerald-600 animate-in zoom-in" />
            ) : (
              <Share2 className="w-4 h-4 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform" />
            )}
          </button>

          {/* Fullscreen Toggle Button (Desktop view only) */}
          <button
            onClick={handleToggleFullscreen}
            title={isFullscreen ? "Exit Fullscreen" : "Toggle Fullscreen"}
            aria-label="Fullscreen"
            className="hidden sm:flex w-10 h-10 rounded-full bg-white dark:bg-[#202124] border border-slate-200/80 dark:border-slate-700/60 text-slate-700 dark:text-slate-200 items-center justify-center shadow-[0_4px_14px_rgba(0,0,0,0.18)] hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-95 cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            ) : (
              <Maximize2 className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            )}
          </button>
        </div>
      </div>

      {/* Bottom-Left: Live Coordinates, Zoom Level & Compass Degrees */}
      <div
        className="leaflet-bottom leaflet-left"
        style={{ pointerEvents: "auto", zIndex: 1000 }}
      >
        <div
          className="m-3 sm:m-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 dark:bg-[#202124]/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/60 shadow-[0_4px_14px_rgba(0,0,0,0.15)] text-[11px] font-semibold text-slate-700 dark:text-slate-200 select-none transition-transform duration-300"
          style={{ transform: mapRotation !== 0 ? `rotate(${-mapRotation}deg)` : undefined }}
        >
          <span className="text-blue-600 dark:text-blue-400 font-bold">
            z{mapZoom}
          </span>
          <span className="text-slate-300 dark:text-slate-600">•</span>
          <span>
            {cursorCoords
              ? `${cursorCoords[0].toFixed(4)}°, ${cursorCoords[1].toFixed(4)}°`
              : `${centerCoords[0].toFixed(4)}°, ${centerCoords[1].toFixed(4)}°`}
          </span>
          {mapRotation !== 0 && (
            <>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-rose-500 font-bold">
                {Math.round((360 + mapRotation) % 360)}°
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
