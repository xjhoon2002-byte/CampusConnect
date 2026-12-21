export const EVENT_CATEGORIES = [
  'All categories',
  'Workshop',
  'Cultural',
  'Career',
  'Tech Talk',
  'Hackathon',
  'Sports',
  'Volunteering',
  'Club',
];

export const EVENT_FORMATS = ['In person', 'Online stream', 'Hybrid'];

export const categorySlug = (category) => category.toLowerCase().replace(/\s+/g, '-');

export const parseDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatEventDate = (value) => {
  const date = parseDate(value);
  if (!date) return '';

  const weekday = date.toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase();
  const day = date.toLocaleDateString('en-GB', { day: '2-digit' });
  const month = date.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase();
  const time = date
    .toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true })
    .toUpperCase();

  return `${weekday}, ${day} ${month} · ${time}`;
};

export const formatLongDate = (value) => {
  const date = parseDate(value);
  if (!date) return '';
  return date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

export const formatTime = (value) => {
  const date = parseDate(value);
  if (!date) return '';
  return date
    .toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true })
    .toUpperCase();
};

export const formatTimeRange = (value, durationHours = 2) => {
  const start = parseDate(value);
  if (!start) return '';
  const end = new Date(start.getTime() + durationHours * 60 * 60 * 1000);
  return `${formatTime(start)} – ${formatTime(end)}`;
};

export const formatFilterDate = (value) => {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return 'Any date';
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatDateBadge = (value) => {
  const date = parseDate(value);
  if (!date) return { day: '', month: '' };
  return {
    day: date.toLocaleDateString('en-GB', { day: '2-digit' }),
    month: date.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase(),
  };
};

export const distanceInKm = (from, to) => {
  if (
    typeof from?.lat !== 'number' ||
    typeof from?.lng !== 'number' ||
    typeof to?.lat !== 'number' ||
    typeof to?.lng !== 'number'
  ) {
    return null;
  }

  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const earthRadius = 6371;
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(dLng / 2) ** 2;

  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export const formatDistance = (from, to) => {
  const distance = distanceInKm(from, to);
  return distance === null ? '' : `${distance.toFixed(1)} km`;
};

export const walkMinutes = (from, to) => {
  const distance = distanceInKm(from, to);
  if (distance === null) return null;
  // A relaxed walking pace of about 4.8 km per hour.
  return Math.max(1, Math.round((distance / 4.8) * 60));
};

export const formatPrice = (event) => {
  if (!event) return '';
  return event.price === 0 || event.isFree ? 'Free' : `${event.price} OMR`;
};

export const formatMode = (mode) => (mode === 'online' ? 'Online stream' : 'In person');

export const homePathForRole = (role) => (role === 'admin' ? '/admin/events' : '/events');
