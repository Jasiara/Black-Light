import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { metersBetween } from '../utils/distance';

const NearMeContext = createContext(null);

// Smaller changes are usually the signal wobbling, not the person moving
const MIN_MOVE_METERS = 10;

const BLOCKED = 'Location is turned off for Black Light. To use Near me, allow location for this site in your browser settings, then try again.';
const NOT_FOUND = 'We couldn’t find where you are. Check that location is on for your device, then try again.';
const UNSUPPORTED = 'This browser can’t share your location.';

// The position stays in memory on this device. It must never be sent to our server
// or saved; the privacy policy promises that.
export const NearMeProvider = ({ children }) => {
  const [isOn, setIsOn] = useState(false);
  const [position, setPosition] = useState(null);
  const [problem, setProblem] = useState('');

  const toggle = useCallback(() => {
    setPosition(null);
    if (!isOn && !navigator.geolocation) {
      setProblem(UNSUPPORTED);
      return;
    }
    setProblem('');
    setIsOn(!isOn);
  }, [isOn]);

  useEffect(() => {
    if (!isOn) return undefined;
    let found = false;

    const watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        found = true;
        const next = {
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy: coords.accuracy,
        };
        setPosition((last) => {
          const same = last
            && metersBetween(last, next) < MIN_MOVE_METERS
            && Math.abs(last.accuracy - next.accuracy) < MIN_MOVE_METERS;
          return same ? last : next;
        });
      },
      (error) => {
        const blocked = error.code === error.PERMISSION_DENIED;
        // A dropped signal after we already found them is fine; keep the last spot
        if (found && !blocked) return;
        setIsOn(false);
        setPosition(null);
        setProblem(blocked ? BLOCKED : NOT_FOUND);
      },
      { enableHighAccuracy: true, maximumAge: 30000, timeout: 20000 }
    );

    return () => navigator.geolocation.clearWatch(watch);
  }, [isOn]);

  const value = useMemo(
    () => ({ isOn, position, problem, toggle }),
    [isOn, position, problem, toggle]
  );

  return <NearMeContext.Provider value={value}>{children}</NearMeContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useNearMe = () => {
  const context = useContext(NearMeContext);
  if (!context) throw new Error('useNearMe must be used within NearMeProvider');
  return context;
};
