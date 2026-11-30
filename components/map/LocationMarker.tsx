"use client";

import React, { useMemo } from "react";
import { Circle, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { UserLocationState } from "@/types/map";

interface LocationMarkerProps {
  userLocation: UserLocationState;
  heading?: number;
}

export function LocationMarker({ userLocation, heading = 0 }: LocationMarkerProps) {
  const userIcon = useMemo(() => {
    const svgHtml = `
      <div style="position: relative; width: 64px; height: 64px; display: flex; align-items: center; justify-content: center; pointer-events: none;">
        <!-- Google Maps 360 Degree Flashlight Directional Beam -->
        <div style="
          position: absolute;
          width: 64px;
          height: 64px;
          border-radius: 9999px;
          background: conic-gradient(from -30deg at 50% 50%, rgba(59, 130, 246, 0.42) 0deg, rgba(99, 102, 241, 0.15) 30deg, transparent 60deg);
          transform: rotate(${heading}deg);
          transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          pointer-events: none;
        "></div>

        <!-- Outer Pulsing GPS Ripple -->
        <span style="position: absolute; width: 32px; height: 32px; border-radius: 9999px; background-color: rgba(59, 130, 246, 0.35); animation: ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>

        <!-- Center GPS Location Dot with White Border & Shadow -->
        <div style="position: relative; width: 22px; height: 22px; border-radius: 9999px; background-color: #2563eb; border: 3px solid #ffffff; box-shadow: 0 3px 10px rgba(0,0,0,0.35); display: flex; align-items: center; justify-content: center;">
          <div style="width: 5px; height: 5px; border-radius: 9999px; background-color: #ffffff;"></div>
        </div>
      </div>
    `;

    return L.divIcon({
      html: svgHtml,
      className: "user-loc-pulsing-icon",
      iconSize: [64, 64],
      iconAnchor: [32, 32],
    });
  }, [heading]);

  if (!userLocation.coords) return null;

  return (
    <>
      <Marker position={userLocation.coords} icon={userIcon} title="My Current GPS Location" alt="My Current GPS Location">
        <Popup>
          <div className="text-xs p-1 font-sans">
            <p className="font-bold text-blue-600 mb-1 flex items-center gap-1">
              <span>📍 You Are Here</span>
              {heading > 0 && (
                <span className="text-[10px] font-normal text-slate-400">
                  ({heading}°)
                </span>
              )}
            </p>
            <p className="text-slate-600 dark:text-slate-300">
              Coordinates: {userLocation.coords[0].toFixed(5)},{" "}
              {userLocation.coords[1].toFixed(5)}
            </p>
            {userLocation.accuracy && (
              <p className="text-[10px] text-slate-500 mt-1">
                Accuracy: ±{Math.round(userLocation.accuracy)} meters
              </p>
            )}
          </div>
        </Popup>
      </Marker>
      {/* Only show accuracy circle when GPS is reasonably precise (< 500m) */}
      {userLocation.accuracy && userLocation.accuracy < 500 && (
        <Circle
          center={userLocation.coords}
          radius={userLocation.accuracy}
          pathOptions={{
            color: "#2563eb",
            fillColor: "#3b82f6",
            fillOpacity: 0.1,
            weight: 1,
            dashArray: undefined,
          }}
        />
      )}
    </>
  );
}
