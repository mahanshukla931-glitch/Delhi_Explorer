"use client";

import React, { useState, useEffect } from "react";
import { MapContainer } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import {
  LayerType,
  LandmarkLocation,
  UserLocationState,
} from "@/types/map";
import { DistrictProperties, MarkerPoi } from "@/types/geojson";
import { NearbyPlaceItem } from "./NearbyMarkersLayer";
import { DELHI_DEFAULT_CENTER, DELHI_DEFAULT_ZOOM, DELHI_PRIMARY_LANDMARKS } from "@/lib/constants";
import { MapLayers } from "./MapLayers";
import { MapMarkers } from "./MapMarkers";
import { MapControlsOverlay } from "./MapControlsOverlay";
import { LocationMarker } from "./LocationMarker";
import dynamic from "next/dynamic";
import { MapEventsHandler } from "./MapEventsHandler";
import { ReverseGeocodingHandler } from "./ReverseGeocodingHandler";
import { MetroStation } from "@/lib/metroData";
import { RouteData } from "@/types/routing";
import { useDeviceCompass } from "@/lib/useDeviceCompass";

// Lazy-load heavy optional plugins so initial map bundle stays ultra-light & hits 90+ Lighthouse
const GeomanDrawLayer = dynamic(
  () => import("./GeomanDrawLayer").then((m) => m.GeomanDrawLayer),
  { ssr: false }
);
const LeafletHeatLayer = dynamic(
  () => import("./LeafletHeatLayer").then((m) => m.LeafletHeatLayer),
  { ssr: false }
);
const MapRouteLayer = dynamic(
  () => import("./MapRouteLayer").then((m) => m.MapRouteLayer),
  { ssr: false }
);
const NearbyMarkersLayer = dynamic(
  () => import("./NearbyMarkersLayer").then((m) => m.NearbyMarkersLayer),
  { ssr: false }
);
const MarkerClusterLayer = dynamic(
  () => import("./MarkerClusterLayer").then((m) => m.MarkerClusterLayer),
  { ssr: false }
);
const DelhiMetroLayer = dynamic(
  () => import("./DelhiMetroLayer").then((m) => m.DelhiMetroLayer),
  { ssr: false }
);
const TrafficLayer = dynamic(
  () => import("./TrafficLayer").then((m) => m.TrafficLayer),
  { ssr: false }
);
const DelhiDistrictsGeoJson = dynamic(
  () => import("./DelhiDistrictsGeoJson").then((m) => m.DelhiDistrictsGeoJson),
  { ssr: false }
);

interface MapViewProps {
  activeLayer: LayerType;
  onChangeLayer: (layer: LayerType) => void;
  userLocation: UserLocationState;
  onLocateUser: () => void;
  selectedLandmark: LandmarkLocation | null;
  onSelectLandmark: (landmark: LandmarkLocation | null) => void;
  flyToLocation: [number, number] | null;
  isDarkMode: boolean;
  showDistricts?: boolean;
  activeChoroplethMetric?: "density" | "population" | "literacyRate" | "areaKm2";
  onSelectDistrict?: (props: DistrictProperties | null) => void;
  selectedDistrictName?: string | null;
  showMarkerClusters?: boolean;
  clusterMarkers?: MarkerPoi[];
  selectedClusterMarkerId?: string | null;
  onSelectClusterMarker?: (marker: MarkerPoi) => void;
  showMetroLines?: boolean;
  showTraffic?: boolean;
  onSelectMetroStation?: (station: MetroStation) => void;
  onOpenShare?: (data: { title: string; url: string; description?: string }) => void;
  activeRoute?: RouteData | null;
  onClearRoute?: () => void;
  showDrawTools?: boolean;
  activeDrawColor?: string;
  nearbyPlaces?: NearbyPlaceItem[];
  onSelectNearbyPlace?: (place: NearbyPlaceItem | null) => void;
  onRequestDirections?: (coords: [number, number], name: string) => void;
  onFindNearbyHere?: (coords: [number, number]) => void;
  onMapCenterChange?: (coords: [number, number]) => void;
  isNavSimActive?: boolean;
  navSimPosition?: [number, number] | null;
  navSimBearing?: number;
}

export function MapView({
  activeLayer,
  onChangeLayer,
  userLocation,
  onLocateUser,
  selectedLandmark,
  onSelectLandmark,
  flyToLocation,
  isDarkMode,
  showDistricts = true,
  activeChoroplethMetric = "density",
  onSelectDistrict,
  showMarkerClusters = false,
  showHeatmap = false,
  clusterMarkers = [],
  selectedClusterMarkerId = null,
  onSelectClusterMarker,
  showMetroLines = false,
  showTraffic = false,
  onSelectMetroStation,
  onOpenShare,
  activeRoute = null,
  showDrawTools = false,
  activeDrawColor = "#3b82f6",
  nearbyPlaces = [],
  onSelectNearbyPlace,
  onRequestDirections,
  onFindNearbyHere,
  onMapCenterChange,
  isNavSimActive = false,
  navSimPosition = null,
  navSimBearing = 0,
}: MapViewProps & { showHeatmap?: boolean }) {
  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);
  const [centerCoords, setCenterCoords] = useState<[number, number]>(DELHI_DEFAULT_CENTER);
  const [mapZoom, setMapZoom] = useState<number>(DELHI_DEFAULT_ZOOM);
  const [cursorCoords, setCursorCoords] = useState<[number, number] | null>(null);

  // 360 Degree Device Compass & Heading-Up Rotation State
  const { heading: deviceHeading } = useDeviceCompass();
  const [isHeadingUpMode, setIsHeadingUpMode] = useState<boolean>(false);
  const [mapRotation, setMapRotation] = useState<number>(0);

  // Auto-enable 360° Heading-Up mode when turn-by-turn navigation starts
  useEffect(() => {
    if (isNavSimActive) {
      setIsHeadingUpMode(true);
    }
  }, [isNavSimActive]);

  // Synchronize 360° Map Rotation with live Bearing or Device Compass
  useEffect(() => {
    if (isNavSimActive) {
      if (isHeadingUpMode) {
        setMapRotation(-navSimBearing);
      } else {
        setMapRotation(0);
      }
    } else if (isHeadingUpMode) {
      setMapRotation(-deviceHeading);
    } else {
      setMapRotation(0);
    }
  }, [isNavSimActive, navSimBearing, isHeadingUpMode, deviceHeading]);

  // Standard landmark or place jump + Navigation Recenter support
  useEffect(() => {
    if (mapInstance && flyToLocation) {
      const targetZoom = isNavSimActive ? 18 : 15;
      mapInstance.flyTo(flyToLocation, targetZoom, {
        duration: 1.2,
        easeLinearity: 0.25,
      });
    }
  }, [flyToLocation, mapInstance, isNavSimActive]);

  // High-Zoom Street Level Live Navigation Tracking (Close-up camera zoom 18)
  useEffect(() => {
    if (mapInstance && isNavSimActive && navSimPosition) {
      if (mapInstance.getZoom() < 17) {
        mapInstance.flyTo(navSimPosition, 18, {
          animate: true,
          duration: 1.0,
        });
      } else {
        mapInstance.panTo(navSimPosition, {
          animate: true,
          duration: 0.5,
        });
      }
    }
  }, [navSimPosition, isNavSimActive, mapInstance]);

  // Clean navigation view: declutter heavy background layers while user is navigating
  const effectiveShowDistricts = showDistricts && !isNavSimActive;
  const effectiveShowClusters = showMarkerClusters && !isNavSimActive && !showHeatmap;

  return (
    <div className="relative w-full h-full min-h-[500px] overflow-hidden bg-slate-100 dark:bg-slate-900">
      {/* 360 Degree Rotatable Leaflet Map Pane */}
      <div
        id="leaflet-360-rotatable-pane"
        className="w-full h-full transition-transform duration-500 ease-out origin-center"
        style={{
          transform: mapRotation !== 0 ? `rotate(${mapRotation}deg) scale(1.35)` : undefined,
        }}
      >
        <MapContainer
          center={DELHI_DEFAULT_CENTER}
          zoom={DELHI_DEFAULT_ZOOM}
          zoomControl={false}
          scrollWheelZoom={true}
          className="w-full h-full z-0"
          ref={(ref) => {
            if (ref) setMapInstance(ref);
          }}
        >
          <MapLayers activeLayer={activeLayer} isDarkMode={isDarkMode} />

          <MapEventsHandler
            onMoveEnd={(center, zoom) => {
              setCenterCoords(center);
              setMapZoom(zoom);
              onMapCenterChange?.(center);

              if (typeof window !== "undefined" && window.history?.replaceState && !isNavSimActive) {
                const url = new URL(window.location.href);
                url.searchParams.set("lat", center[0].toFixed(4));
                url.searchParams.set("lng", center[1].toFixed(4));
                url.searchParams.set("z", zoom.toString());
                url.searchParams.set("layer", activeLayer);
                window.history.replaceState({}, "", url.toString());
              }
            }}
            onMouseMove={(coords) => {
              setCursorCoords(coords);
            }}
          />

          {/* Level 2: Delhi 11 Districts GeoJSON Choropleth Layer */}
          {effectiveShowDistricts && !showDrawTools && (
            <DelhiDistrictsGeoJson
              visible={effectiveShowDistricts && !showDrawTools}
              activeMetric={activeChoroplethMetric}
              onSelectDistrict={onSelectDistrict || (() => {})}
              isDarkMode={isDarkMode}
              isDrawingActive={showDrawTools}
            />
          )}

          {/* Level 3: Reverse Geocoding on Map Click */}
          <ReverseGeocodingHandler
            onRequestDirections={onRequestDirections}
            onFindNearbyHere={onFindNearbyHere}
          />

          {/* Delhi Metro Network Transit Lines & Stations */}
          {showMetroLines && !isNavSimActive && (
            <DelhiMetroLayer
              visible={showMetroLines && !isNavSimActive}
              onSelectStation={onSelectMetroStation}
            />
          )}

          {/* Real-time Traffic Congestion & Speeds Overlay */}
          {showTraffic && !isNavSimActive && (
            <TrafficLayer visible={showTraffic && !isNavSimActive} />
          )}

          {/* Level 3: Interactive Drawing & Measurement Tools */}
          {showDrawTools && !isNavSimActive && (
            <GeomanDrawLayer activeColor={activeDrawColor} />
          )}

          {/* Level 3: Overpass API Find Nearby Results Layer */}
          {nearbyPlaces && nearbyPlaces.length > 0 && !isNavSimActive && (
            <NearbyMarkersLayer
              places={nearbyPlaces}
              onSelectPlace={(place) => onSelectNearbyPlace?.(place)}
            />
          )}

          {/* Level 3: Routing OSRM Polyline & Navigation Puck */}
          {activeRoute && (
            <MapRouteLayer
              route={activeRoute}
              navPosition={navSimPosition}
              navBearing={navSimBearing}
            />
          )}

          {/* Level 4: Heatmap Density Layer (leaflet.heat) */}
          {showHeatmap && !isNavSimActive && clusterMarkers && clusterMarkers.length > 0 && (
            <LeafletHeatLayer markers={clusterMarkers} visible={showHeatmap} />
          )}

          {/* Level 2: 1,200+ Marker Clustering Layer */}
          {effectiveShowClusters && clusterMarkers && clusterMarkers.length > 0 && (
            <MarkerClusterLayer
              markers={clusterMarkers}
              selectedMarkerId={selectedClusterMarkerId ? String(selectedClusterMarkerId) : null}
              onSelectMarker={(marker) => onSelectClusterMarker?.(marker)}
            />
          )}

          {/* Primary Landmarks (when clustering is toggled off or as fallback) */}
          {!effectiveShowClusters && !isNavSimActive && (
            <MapMarkers
              landmarks={DELHI_PRIMARY_LANDMARKS}
              selectedLandmarkId={selectedLandmark?.id || null}
              onSelectLandmark={(landmark) => onSelectLandmark(landmark)}
            />
          )}

          {/* Geolocation Marker with 360° Directional Beam */}
          <LocationMarker
            userLocation={userLocation}
            heading={deviceHeading}
          />

          {/* Floating Google Maps Style Controls with 360° Compass */}
          <MapControlsOverlay
            activeLayer={activeLayer}
            onChangeLayer={onChangeLayer}
            userLocation={userLocation}
            onLocateUser={onLocateUser}
            mapZoom={mapZoom}
            centerCoords={centerCoords}
            cursorCoords={cursorCoords}
            onOpenShare={onOpenShare}
            mapRotation={mapRotation}
            onResetRotation={() => {
              setIsHeadingUpMode(false);
              setMapRotation(0);
            }}
            onToggleHeadingMode={() => {
              setIsHeadingUpMode((prev) => !prev);
            }}
            isHeadingMode={isHeadingUpMode}
            compassHeading={isNavSimActive ? navSimBearing : deviceHeading}
          />
        </MapContainer>
      </div>
    </div>
  );
}

export default MapView;
