"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  Navigation,
  X,
  CornerUpRight,
  CornerUpLeft,
  ArrowUp,
  RotateCw,
  GitFork,
  Gauge,
  CheckCircle,
  LocateFixed,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Radio,
} from "lucide-react";
import { RouteData, RouteStep } from "@/types/routing";

interface NavigationSimulationBannerProps {
  route: RouteData;
  isActive: boolean;
  onExit: () => void;
  onPositionUpdate?: (coords: [number, number], bearing: number) => void;
  onRecenter?: () => void;
}

// Calculate bearing between two GPS points in degrees (0 - 360)
function calculateBearing(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const dLng = toRad(lng2 - lng1);
  const y = Math.sin(dLng) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLng);
  const brng = toDeg(Math.atan2(y, x));
  return (brng + 360) % 360;
}

// Calculate geodesic distance in meters between two lat/lng coordinates
function getDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

// Helper to pick accurate maneuver turn icon based on OSRM type and modifier
function getManeuverIcon(type?: string, modifier?: string) {
  if (modifier?.includes("left")) {
    return <CornerUpLeft className="w-6 h-6 text-white stroke-[2.5]" />;
  }
  if (modifier?.includes("right")) {
    return <CornerUpRight className="w-6 h-6 text-white stroke-[2.5]" />;
  }
  if (type === "roundabout" || type === "rotary" || type === "roundabout turn") {
    return <RotateCw className="w-6 h-6 text-white stroke-[2.5]" />;
  }
  if (type === "fork") {
    return <GitFork className="w-6 h-6 text-white stroke-[2.5]" />;
  }
  return <ArrowUp className="w-6 h-6 text-white stroke-[2.5]" />;
}

export function NavigationSimulationBanner({
  route,
  isActive,
  onExit,
  onPositionUpdate,
  onRecenter,
}: NavigationSimulationBannerProps) {
  // Navigation mode: "live_gps" tracks real device movement; "simulation" runs auto-drive
  const [navMode, setNavMode] = useState<"live_gps" | "simulation">("live_gps");
  const [isSimPlaying, setIsSimPlaying] = useState(true);

  // Turn-by-turn state
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [currentCoordIndex, setCurrentCoordIndex] = useState(0);
  const [speedKmh, setSpeedKmh] = useState(0);
  const [liveDistanceToStepMeters, setLiveDistanceToStepMeters] = useState<number | null>(null);

  // Voice guidance state (speechSynthesis)
  const [isVoiceMuted, setIsVoiceMuted] = useState(false);
  const lastSpokenRef = useRef<string>("");

  // Speak navigation instruction aloud
  const speakInstruction = useCallback(
    (text: string) => {
      if (isVoiceMuted || typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      if (lastSpokenRef.current === text) return;
      lastSpokenRef.current = text;

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        const voices = window.speechSynthesis.getVoices();
        const englishVoice = voices.find(
          (v) =>
            v.lang.startsWith("en") &&
            (v.name.includes("Natural") ||
              v.name.includes("Samantha") ||
              v.name.includes("Google") ||
              v.default)
        );
        if (englishVoice) utterance.voice = englishVoice;
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn("Speech synthesis error:", err);
      }
    },
    [isVoiceMuted]
  );

  // Initial speech announcement when navigation starts
  useEffect(() => {
    if (!isActive || !route) return;
    const firstStep = route.steps[0];
    const initialPrompt = firstStep
      ? `Starting navigation to ${route.destinationName}. ${firstStep.instruction}`
      : `Starting navigation to ${route.destinationName}.`;
    
    // Slight delay to let UI mount
    const timer = setTimeout(() => {
      speakInstruction(initialPrompt);
    }, 600);

    return () => clearTimeout(timer);
  }, [isActive, route, speakInstruction]);

  // Initial position dispatch on activation
  useEffect(() => {
    if (!isActive || !route || !route.coordinates.length) return;
    setCurrentCoordIndex(0);
    setCurrentStepIndex(0);

    if (route.coordinates.length > 1) {
      const b = calculateBearing(
        route.coordinates[0][0],
        route.coordinates[0][1],
        route.coordinates[1][0],
        route.coordinates[1][1]
      );
      onPositionUpdate?.(route.coordinates[0], b);
    } else {
      onPositionUpdate?.(route.coordinates[0], 0);
    }
  }, [isActive, route, onPositionUpdate]);

  // =========================================================================
  // Mode 1: Real-time Live GPS Tracking (watchPosition)
  // When user is stationary ("ek kadam chala bhi nhi"), speed stays 0 and puck waits
  // =========================================================================
  useEffect(() => {
    if (!isActive || navMode !== "live_gps") return;

    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setNavMode("simulation");
      return;
    }

    let lastCoords: [number, number] | null = null;
    let lastTime = Date.now();

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const userLat = pos.coords.latitude;
        const userLng = pos.coords.longitude;
        const currentCoords: [number, number] = [userLat, userLng];

        // Calculate real GPS speed or derived speed
        let calcSpeed = 0;
        if (pos.coords.speed !== null && pos.coords.speed !== undefined && pos.coords.speed >= 0) {
          calcSpeed = Math.round(pos.coords.speed * 3.6); // m/s to km/h
        } else if (lastCoords) {
          const dist = getDistanceMeters(lastCoords[0], lastCoords[1], userLat, userLng);
          const dtSec = (Date.now() - lastTime) / 1000;
          if (dtSec > 0 && dist > 1) {
            calcSpeed = Math.round((dist / dtSec) * 3.6);
          }
        }
        setSpeedKmh(calcSpeed);

        // Calculate bearing
        let bearing = 0;
        if (pos.coords.heading !== null && pos.coords.heading !== undefined && !isNaN(pos.coords.heading)) {
          bearing = pos.coords.heading;
        } else if (lastCoords) {
          bearing = calculateBearing(lastCoords[0], lastCoords[1], userLat, userLng);
        }

        lastCoords = currentCoords;
        lastTime = Date.now();

        // Dispatch position to map camera and vehicle puck
        onPositionUpdate?.(currentCoords, bearing);

        // Find closest step in route
        if (route.steps.length > 0) {
          let closestStepIdx = 0;
          let minStepDist = Infinity;

          route.steps.forEach((step, sIdx) => {
            const d = getDistanceMeters(userLat, userLng, step.coordinates[0], step.coordinates[1]);
            if (d < minStepDist) {
              minStepDist = d;
              closestStepIdx = sIdx;
            }
          });

          setCurrentStepIndex(closestStepIdx);
          setLiveDistanceToStepMeters(minStepDist);

          // Voice guidance triggers
          const targetStep = route.steps[closestStepIdx];
          if (targetStep) {
            if (minStepDist < 30) {
              speakInstruction(targetStep.instruction);
            } else if (minStepDist < 120 && minStepDist > 80) {
              speakInstruction(`In ${Math.round(minStepDist)} meters, ${targetStep.instruction}`);
            }
          }
        }
      },
      (err) => {
        console.warn("Live GPS watch error (falling back to route simulation option):", err.message);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1000,
        timeout: 10000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [isActive, navMode, route, onPositionUpdate, speakInstruction]);

  // =========================================================================
  // Mode 2: Auto Simulation Mode (when user wants to demo the drive)
  // =========================================================================
  useEffect(() => {
    if (!isActive || navMode !== "simulation" || !isSimPlaying || !route || !route.coordinates.length) {
      return;
    }

    const interval = setInterval(() => {
      setCurrentCoordIndex((prev) => {
        const next = prev + 1;
        if (next >= route.coordinates.length) {
          clearInterval(interval);
          setSpeedKmh(0);
          speakInstruction(`You have arrived at your destination: ${route.destinationName}`);
          return prev;
        }

        const curr = route.coordinates[prev];
        const nxt = route.coordinates[next];
        const bearing = calculateBearing(curr[0], curr[1], nxt[0], nxt[1]);
        onPositionUpdate?.(nxt, bearing);
        return next;
      });

      // Simulated realistic driving speed (32 - 48 km/h)
      setSpeedKmh(Math.floor(32 + Math.random() * 16));
    }, 1100);

    return () => clearInterval(interval);
  }, [isActive, navMode, isSimPlaying, route, onPositionUpdate, speakInstruction]);

  // Sync turn-by-turn step in simulation mode
  useEffect(() => {
    if (navMode !== "simulation" || !route || !route.steps.length) return;
    const progressRatio = currentCoordIndex / Math.max(1, route.coordinates.length - 1);
    const stepIdx = Math.min(
      Math.floor(progressRatio * route.steps.length),
      route.steps.length - 1
    );

    if (stepIdx !== currentStepIndex) {
      setCurrentStepIndex(stepIdx);
      const nextStep = route.steps[stepIdx];
      if (nextStep) {
        const distText = nextStep.distanceMeters > 1000
          ? `${(nextStep.distanceMeters / 1000).toFixed(1)} kilometers`
          : `${nextStep.distanceMeters} meters`;
        speakInstruction(`In ${distText}, ${nextStep.instruction}`);
      }
    }
  }, [currentCoordIndex, currentStepIndex, navMode, route, speakInstruction]);

  if (!isActive || !route) return null;

  const currentStep: RouteStep = route.steps[currentStepIndex] || route.steps[0];
  const isArrived =
    navMode === "simulation"
      ? currentCoordIndex >= route.coordinates.length - 1
      : liveDistanceToStepMeters !== null &&
        liveDistanceToStepMeters < 15 &&
        currentStepIndex >= route.steps.length - 1;

  // Format step distance
  const stepDistFormatted =
    navMode === "live_gps" && liveDistanceToStepMeters !== null
      ? liveDistanceToStepMeters > 1000
        ? `${(liveDistanceToStepMeters / 1000).toFixed(1)} km`
        : `${liveDistanceToStepMeters} m`
      : currentStep?.distanceMeters
      ? currentStep.distanceMeters > 1000
        ? `${(currentStep.distanceMeters / 1000).toFixed(1)} km`
        : `${currentStep.distanceMeters} m`
      : "";

  return (
    <div className="fixed top-3 sm:top-5 left-3 right-3 sm:left-1/2 sm:-translate-x-1/2 z-50 sm:w-[520px] select-none animate-in fade-in slide-in-from-top-4 duration-250">
      <div className="bg-emerald-700 dark:bg-emerald-800 text-white rounded-3xl shadow-[0_12px_40px_rgba(0,0,0,0.4)] border border-emerald-500/50 p-3.5 sm:p-4">
        {/* Top Header Row: Maneuver + Spoken Instruction */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/20 shadow-inner">
              {isArrived ? (
                <CheckCircle className="w-7 h-7 text-emerald-200" />
              ) : (
                getManeuverIcon(currentStep?.type, currentStep?.modifier)
              )}
            </div>

            <div className="min-w-0 flex-1">
              <span className="text-[11px] uppercase font-black tracking-wider text-emerald-200 block">
                {isArrived
                  ? "Destination Reached"
                  : stepDistFormatted
                  ? `In ${stepDistFormatted}`
                  : "Next Maneuver"}
              </span>
              <h3 className="text-sm sm:text-base font-extrabold leading-tight text-white line-clamp-2 mt-0.5">
                {isArrived
                  ? `You have arrived at ${route.destinationName}`
                  : currentStep?.instruction || "Proceed along route"}
              </h3>
              {currentStep?.name && !isArrived && (
                <span className="inline-block text-[11px] font-semibold text-emerald-200/90 truncate max-w-full mt-0.5">
                  🛣️ {currentStep.name}
                </span>
              )}
            </div>
          </div>

          {/* Action buttons: Voice Toggle, Re-center, Exit */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Voice Guidance Toggle */}
            <button
              onClick={() => {
                const nextMuted = !isVoiceMuted;
                setIsVoiceMuted(nextMuted);
                if (!nextMuted && currentStep) {
                  speakInstruction(currentStep.instruction);
                }
              }}
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                isVoiceMuted
                  ? "bg-black/30 text-rose-300 hover:text-white"
                  : "bg-white/20 hover:bg-white/30 text-white"
              }`}
              title={isVoiceMuted ? "Unmute Voice Guidance" : "Mute Voice Guidance"}
              aria-label="Toggle Voice Guidance"
            >
              {isVoiceMuted ? <VolumeX className="w-4.5 h-4.5" /> : <Volume2 className="w-4.5 h-4.5" />}
            </button>

            {/* Re-center Camera Button (Zooms close to street level 18) */}
            {onRecenter && (
              <button
                onClick={onRecenter}
                className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer"
                title="Re-center Close-up (Zoom 18)"
                aria-label="Re-center Camera"
              >
                <LocateFixed className="w-4.5 h-4.5" />
              </button>
            )}

            {/* Exit Navigation */}
            <button
              onClick={onExit}
              className="p-2 rounded-full bg-black/25 hover:bg-black/45 text-white/90 hover:text-white transition-colors cursor-pointer"
              title="Exit Navigation"
              aria-label="Exit Navigation"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mode Selector & Controls Row */}
        <div className="mt-3 pt-2.5 border-t border-emerald-600/60 flex items-center justify-between text-xs font-bold text-emerald-100 flex-wrap gap-2">
          {/* Mode Tabs: Live GPS vs Auto Demo */}
          <div className="flex items-center bg-black/25 p-0.5 rounded-full border border-white/10 text-[11px]">
            <button
              onClick={() => {
                setNavMode("live_gps");
                setSpeedKmh(0);
              }}
              className={`px-2.5 py-1 rounded-full flex items-center gap-1 transition-colors cursor-pointer ${
                navMode === "live_gps"
                  ? "bg-white text-emerald-900 font-extrabold shadow-sm"
                  : "text-emerald-200 hover:text-white"
              }`}
            >
              <Radio className="w-3 h-3" />
              <span>Live GPS Walk</span>
            </button>

            <button
              onClick={() => setNavMode("simulation")}
              className={`px-2.5 py-1 rounded-full flex items-center gap-1 transition-colors cursor-pointer ${
                navMode === "simulation"
                  ? "bg-white text-emerald-900 font-extrabold shadow-sm"
                  : "text-emerald-200 hover:text-white"
              }`}
            >
              <Navigation className="w-3 h-3" />
              <span>Demo Drive</span>
            </button>
          </div>

          {/* Simulation Play / Pause Button (Only in simulation mode) */}
          {navMode === "simulation" && (
            <button
              onClick={() => setIsSimPlaying(!isSimPlaying)}
              className="px-2.5 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center gap-1 text-[11px] font-extrabold transition-colors cursor-pointer"
            >
              {isSimPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-white" />}
              <span>{isSimPlaying ? "Pause" : "Play"}</span>
            </button>
          )}

          {/* Speed Indicator: Shows 0 km/h when not moving */}
          <div className="flex items-center gap-1.5 font-bold">
            <Gauge className="w-4 h-4 text-emerald-300" />
            <span>{isArrived ? "0 km/h" : `${speedKmh} km/h`}</span>
          </div>

          {/* Destination Duration & Distance */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-emerald-200">{route.distanceText}</span>
            <div className="bg-black/30 px-2.5 py-0.5 rounded-full text-white text-[11px] font-black border border-white/10">
              {isArrived ? "Arrived" : route.durationText}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
