"use client";

import React, { useMemo } from "react";
import { Circle, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { UserLocationState } from "@/types/map";

interface LocationMarkerProps {
  userLocation: UserLocationState;
  heading?: number;
}

export function LocationMarker({ userLocation }: LocationMarkerProps) {
  const userIcon = useMemo(() => {
    const svgHtml = `
      <div style="position: relative; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; pointer-events: none;">
        <!-- Clean Soft Pulsing Radar Ripple -->
        <span style="position: absolute; width: 36px; height: 36px; border-radius: 9999px; background-color: rgba(37, 99, 235, 0.25); animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>

        <!-- Inner Ambient Ring -->
        <span style="position: absolute; width: 26px; height: 26px; border-radius: 9999px; background-color: rgba(59, 130, 246, 0.2);"></span>

        <!-- Center Crisp GPS Blue Location Dot with White Border & Drop Shadow -->
        <div style="position: relative; width: 18px; height: 18px; border-radius: 9999px; background-color: #2563eb; border: 3px solid #ffffff; box-shadow: 0 2px 8px rgba(0,0,0,0.32); display: flex; align-items: center; justify-content: center;">
          <div style="width: 4px; height: 4px; border-radius: 9999px; background-color: #ffffff;"></div>
        </div>
      </div>
    `;

    return L.divIcon({
      html: svgHtml,
      className: "user-loc-pulsing-icon",
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });
  }, []);

  if (!userLocation.coords) return null;

  return (
    <>
      <Marker position={userLocation.coords} icon={userIcon} title="My Current GPS Location" alt="My Current GPS Location">
        <Popup>
          <div className="text-xs p-1 font-sans">
            <p className="font-bold text-blue-600 mb-1 flex items-center gap-1">
              <span>📍 You Are Here</span>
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
            fillOpacity: 0.08,
            weight: 1,
            dashArray: undefined,
          }}
        />
      )}
    </>
  );
}
