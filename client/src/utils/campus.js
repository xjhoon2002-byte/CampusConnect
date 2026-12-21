// UTAS Muscat campus in Al Khuwair. The box is the OpenStreetMap footprint
// with a small margin so gates, car parks and nearby halls stay reachable.
// Keep in sync with server/lib/campus.js.
export const CAMPUS_BOUNDS = Object.freeze({
  south: 23.5732,
  west: 58.4253,
  north: 23.5831,
  east: 58.4356,
});

export const CAMPUS_CENTER = Object.freeze({ lat: 23.5781, lng: 58.4304 });

export const isOnCampus = (location) =>
  Boolean(location) &&
  Number.isFinite(location.lat) &&
  Number.isFinite(location.lng) &&
  location.lat >= CAMPUS_BOUNDS.south &&
  location.lat <= CAMPUS_BOUNDS.north &&
  location.lng >= CAMPUS_BOUNDS.west &&
  location.lng <= CAMPUS_BOUNDS.east;

// Nominatim expects the viewbox as left,top,right,bottom (lng/lat/lng/lat).
export const CAMPUS_VIEWBOX = [
  CAMPUS_BOUNDS.west,
  CAMPUS_BOUNDS.north,
  CAMPUS_BOUNDS.east,
  CAMPUS_BOUNDS.south,
].join(',');
