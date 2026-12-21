// UTAS Muscat campus in Al Khuwair, with a small margin around the campus
// footprint. Keep in sync with client/src/utils/campus.js.
export const CAMPUS_BOUNDS = Object.freeze({
  south: 23.5732,
  west: 58.4253,
  north: 23.5831,
  east: 58.4356,
});

export const isOnCampus = (location) =>
  Boolean(location) &&
  Number.isFinite(location.lat) &&
  Number.isFinite(location.lng) &&
  location.lat >= CAMPUS_BOUNDS.south &&
  location.lat <= CAMPUS_BOUNDS.north &&
  location.lng >= CAMPUS_BOUNDS.west &&
  location.lng <= CAMPUS_BOUNDS.east;
