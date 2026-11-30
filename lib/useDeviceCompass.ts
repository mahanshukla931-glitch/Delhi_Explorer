"use client";

import { useState, useEffect, useCallback } from "react";

export function useDeviceCompass() {
  const [heading, setHeading] = useState<number>(0);
  const [hasCompass, setHasCompass] = useState<boolean>(false);

  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    let compass = 0;

    // iOS Safari webkitCompassHeading (0 - 360 degrees, 0 = Magnetic North)
    // @ts-expect-error - webkitCompassHeading is iOS specific
    if (typeof event.webkitCompassHeading !== "undefined" && event.webkitCompassHeading !== null) {
      // @ts-expect-error - webkitCompassHeading is iOS specific
      compass = event.webkitCompassHeading;
      setHasCompass(true);
    } else if (event.alpha !== null && typeof event.alpha !== "undefined") {
      // Android / Chrome: alpha (0 - 360 degrees)
      // If absolute orientation is available
      compass = (360 - event.alpha) % 360;
      setHasCompass(true);
    }

    setHeading(Math.round(compass));
  }, []);

  const requestPermission = useCallback(async () => {
    if (
      typeof DeviceOrientationEvent !== "undefined" &&
      // @ts-expect-error - requestPermission is iOS 13+ specific
      typeof DeviceOrientationEvent.requestPermission === "function"
    ) {
      try {
        // @ts-expect-error - requestPermission is iOS 13+ specific
        const permission = await DeviceOrientationEvent.requestPermission();
        if (permission === "granted") {
          window.addEventListener("deviceorientation", handleOrientation, true);
          return true;
        }
      } catch (err) {
        console.warn("DeviceOrientation permission error:", err);
      }
      return false;
    }
    return true;
  }, [handleOrientation]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const win = window as any;

    // Try absolute orientation first (standard for Android)
    if ("ondeviceorientationabsolute" in win) {
      win.addEventListener("deviceorientationabsolute", handleOrientation, true);
    } else if ("ondeviceorientation" in win) {
      win.addEventListener("deviceorientation", handleOrientation, true);
    }

    return () => {
      if ("ondeviceorientationabsolute" in win) {
        win.removeEventListener("deviceorientationabsolute", handleOrientation, true);
      }
      if ("ondeviceorientation" in win) {
        win.removeEventListener("deviceorientation", handleOrientation, true);
      }
    };
  }, [handleOrientation]);

  return { heading, hasCompass, requestPermission };
}
