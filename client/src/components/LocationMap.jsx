import { useCallback, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CAMPUS_BOUNDS, CAMPUS_CENTER, isOnCampus } from '../utils/campus';

const CAMPUS_LATLNG_BOUNDS = [
  [CAMPUS_BOUNDS.south, CAMPUS_BOUNDS.west],
  [CAMPUS_BOUNDS.north, CAMPUS_BOUNDS.east],
];

const pinIcon = L.divIcon({
  className: 'map-picker-pin',
  html: '<span></span>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const rounded = (latlng) => ({
  lat: Number(latlng.lat.toFixed(6)),
  lng: Number(latlng.lng.toFixed(6)),
});

// Interactive map locked to the UTAS Muscat campus: click the map or drag the
// pin to choose the exact venue. The chosen coordinates go to the parent form.
const LocationMap = ({ value, onChange }) => {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const initialValue = useRef(value);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const report = useCallback((latlng) => {
    onChangeRef.current?.(rounded(latlng));
  }, []);

  const placeMarker = useCallback(
    (latlng) => {
      const map = mapRef.current;
      if (!map) return;

      if (markerRef.current) {
        markerRef.current.setLatLng(latlng);
      } else {
        markerRef.current = L.marker(latlng, { icon: pinIcon, draggable: true }).addTo(map);
        markerRef.current.on('dragend', () => report(markerRef.current.getLatLng()));
      }
    },
    [report]
  );

  useEffect(() => {
    const start = isOnCampus(initialValue.current)
      ? initialValue.current
      : CAMPUS_CENTER;
    const map = L.map(containerRef.current, {
      center: [start.lat, start.lng],
      zoom: 16,
      minZoom: 16,
      maxZoom: 19,
      maxBounds: CAMPUS_LATLNG_BOUNDS,
      maxBoundsViscosity: 1,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    map.on('click', (event) => report(event.latlng));

    mapRef.current = map;
    if (isOnCampus(initialValue.current)) placeMarker(initialValue.current);

    // Leaflet needs a nudge once the container has its final size.
    const resize = () => map.invalidateSize();
    const timer = setTimeout(resize, 150);
    window.addEventListener('resize', resize);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', resize);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [placeMarker, report]);

  // Follow location changes made outside the map (search box or "my location").
  // Points outside the campus are ignored; the form explains why.
  useEffect(() => {
    if (!isOnCampus(value)) return;

    placeMarker([value.lat, value.lng]);

    const map = mapRef.current;
    const point = [value.lat, value.lng];
    if (map && !map.getBounds().contains(point)) {
      map.setView(point, Math.max(map.getZoom(), 17));
    }
  }, [value, placeMarker]);

  return (
    <div
      ref={containerRef}
      className="map-picker"
      role="application"
      aria-label="Event location map"
    />
  );
};

export default LocationMap;
