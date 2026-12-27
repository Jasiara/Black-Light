const EARTH_RADIUS_MILES = 3958.8;
const METERS_PER_MILE = 1609.344;
// Past this, the phone is only sharing a rough area instead of an exact spot
const ROUGH_METERS = 1000;

const radians = (degrees) => (degrees * Math.PI) / 180;

// Straight-line miles between two { latitude, longitude } points, or null when a
// listing has no coordinates. The API sends coordinates as text.
export const milesBetween = (from, to) => {
  if (!from || !to?.latitude || !to?.longitude) return null;
  const lat1 = radians(Number(from.latitude));
  const lat2 = radians(Number(to.latitude));
  const halfLat = Math.sin((lat2 - lat1) / 2);
  const halfLng = Math.sin(radians(Number(to.longitude) - Number(from.longitude)) / 2);
  const h = halfLat ** 2 + Math.cos(lat1) * Math.cos(lat2) * halfLng ** 2;
  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.min(1, Math.sqrt(h)));
};

export const metersBetween = (from, to) => milesBetween(from, to) * METERS_PER_MILE;

export const isRough = (position) => position.accuracy > ROUGH_METERS;

export const distanceText = (position, business) => {
  const miles = milesBetween(position, business);
  if (miles === null) return null;
  if (isRough(position)) {
    const whole = Math.round(miles);
    return whole <= 1 ? 'About a mile away' : `About ${whole} miles away`;
  }
  if (miles < 0.1) return 'Less than 0.1 miles away';
  const shown = miles < 9.95 ? miles.toFixed(1) : String(Math.round(miles));
  return `${shown} ${shown === '1.0' ? 'mile' : 'miles'} away`;
};

// Closest first; listings without coordinates go last.
export const byDistanceFrom = (position) => (a, b) =>
  (milesBetween(position, a) ?? Infinity) - (milesBetween(position, b) ?? Infinity) || 0;
