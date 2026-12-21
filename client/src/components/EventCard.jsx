import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaUsers } from 'react-icons/fa';
import {
  categorySlug,
  formatDistance,
  formatEventDate,
  formatPrice,
} from '../utils/eventFormat';

const EventCard = ({ event, position }) => {
  const distance = formatDistance(position, event.location);

  return (
    <Link to={`/events/${event.id}`} className="event-card">
      <div className={`event-cover event-cover-${categorySlug(event.category)}`}>
        <span className="event-tag">{event.category}</span>
      </div>

      <div className="event-body">
        <p className="event-date">{formatEventDate(event.date)}</p>
        <h2 className="event-title">{event.title}</h2>

        <p className="event-venue">
          <FaMapMarkerAlt aria-hidden="true" />
          <span>
            {event.venue}
            {distance && ` · ${distance}`}
          </span>
        </p>

        <div className="event-footer">
          <span className={event.price === 0 ? 'event-price' : 'event-price paid'}>
            {formatPrice(event)}
          </span>
          <span className={event.seatsLeft <= 10 ? 'event-seats low' : 'event-seats'}>
            <FaUsers aria-hidden="true" />
            {event.seatsLeft === 0 ? 'Sold out' : `${event.seatsLeft} seats left`}
          </span>
        </div>
      </div>
    </Link>
  );
};

export const EventSkeleton = ({ count = 8 }) => (
  <div className="events-grid" aria-hidden="true">
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className="event-skeleton" />
    ))}
  </div>
);

export default EventCard;
