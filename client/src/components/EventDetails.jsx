import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaClock,
  FaMapMarkerAlt,
  FaUsers,
} from 'react-icons/fa';
import { fetchEvent, clearCurrentEvent } from '../features/EventSlice';
import { registerForEvent } from '../features/RegistrationSlice';
import useGeolocation from '../hooks/useGeolocation';
import {
  categorySlug,
  formatDistance,
  formatLongDate,
  formatMode,
  formatPrice,
  formatTimeRange,
  walkMinutes,
} from '../utils/eventFormat';
import AppHeader from './AppHeader';
import '../Events.css';
import '../EventDetails.css';

const EventDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.user);
  const {
    currentEvent: event,
    currentLoading,
    currentError,
  } = useSelector((state) => state.event);
  const { registering, registerError } = useSelector((state) => state.registration);
  const { position } = useGeolocation();

  const [selectedMode, setSelectedMode] = useState(null);
  const [friends, setFriends] = useState(0);

  useEffect(() => {
    if (!user) return;
    dispatch(fetchEvent(id));
    return () => dispatch(clearCurrentEvent());
  }, [dispatch, id, user]);

  if (!user) return <Navigate to="/login" replace />;

  const defaultMode = event?.format === 'Online stream' ? 'online' : 'in-person';
  const mode = selectedMode ?? defaultMode;
  const setMode = setSelectedMode;

  const handleRegister = async () => {
    const result = await dispatch(registerForEvent({ eventId: event.id, mode, friends }));
    if (registerForEvent.fulfilled.match(result)) {
      navigate('/my-events', {
        replace: true,
        state: {
          registered: event.title,
          waitlisted: !result.payload.confirmed,
        },
      });
    }
  };

  if (currentLoading && !event) {
    return (
      <div className="events-page">
        <AppHeader active="events" />
        <main className="events-main">
          <div className="details-skeleton" aria-hidden="true" />
        </main>
      </div>
    );
  }

  if (currentError || !event) {
    return (
      <div className="events-page">
        <AppHeader active="events" />
        <main className="events-main">
          <Link to="/events" className="details-back">
            <FaArrowLeft aria-hidden="true" /> Back to events
          </Link>
          <div className="events-state">
            <h2>Could not load this event</h2>
            <p>{currentError || 'Event not found'}</p>
            <Link to="/events" className="events-state-btn">Back to events</Link>
          </div>
        </main>
      </div>
    );
  }

  const registration = event.myRegistration;
  const distance = formatDistance(position, event.location);
  const minutes = walkMinutes(position, event.location);
  const barWidth = Math.min(100, Math.round((event.seatsTaken / event.capacity) * 100));
  const canAttendInPerson = event.format !== 'Online stream';
  const canAttendOnline = event.format !== 'In person';
  const isStudent = user.role === 'student';
  const eventStarted = new Date(event.date) <= new Date();

  return (
    <div className="events-page">
      <AppHeader active="events" />

      <main className="events-main details-main">
        <Link to="/events" className="details-back">
          <FaArrowLeft aria-hidden="true" /> Back to events
        </Link>

        <div className="details-layout">
          <div className="details-content">
            <div className={`event-cover details-cover event-cover-${categorySlug(event.category)}`}>
              <span className="event-tag">{event.category}</span>
            </div>

            <h1 className="details-title">{event.title}</h1>

            <div className="details-meta">
              <span><FaCalendarAlt aria-hidden="true" /> {formatLongDate(event.date)}</span>
              <span><FaClock aria-hidden="true" /> {formatTimeRange(event.date, event.durationHours)}</span>
              <span><FaMapMarkerAlt aria-hidden="true" /> {event.venue}</span>
              <span><FaUsers aria-hidden="true" /> Hosted by {event.hostClub}</span>
            </div>

            <section className="details-card">
              <h2>About this event</h2>
              <p>{event.description}</p>
            </section>

            <section className="details-card">
              <h2>Location</h2>
              <div className="details-map" role="img" aria-label={`Map preview for ${event.venue}`}>
                <span className="details-map-pin"><FaMapMarkerAlt aria-hidden="true" /></span>
                {distance && <span className="details-map-user" aria-hidden="true" />}
              </div>
              <p className="details-location-name">{event.venue} — UTAS Muscat</p>
              <p className="details-location-meta">
                {distance
                  ? `${distance} from you · About ${minutes} min walk`
                  : 'Turn on location to see how far this is from you'}
              </p>
            </section>
          </div>

          <aside className="details-sidebar">
            <div className="details-price-row">
              <span className="details-price">{formatPrice(event)}</span>
              <span className={event.isFull ? 'details-status full' : 'details-status'}>
                {event.isFull ? 'Full' : 'Open'}
              </span>
            </div>

            <div className="details-seats">
              <div className="details-seats-label">
                <span>Seats left</span>
                <span>{event.seatsLeft} of {event.capacity}</span>
              </div>
              <div className="details-seats-bar">
                <span style={{ width: `${barWidth}%` }} />
              </div>
            </div>

            {registration ? (
              <div className={registration.status === 'confirmed' ? 'details-registered' : 'details-registered waitlist'}>
                <h2>
                  {registration.status === 'confirmed'
                    ? "You're registered"
                    : `Waitlist #${registration.waitlistPosition}`}
                </h2>
                <p>
                  {registration.status === 'confirmed'
                    ? `Attending ${formatMode(registration.mode)} with ${registration.attendees} ${registration.attendees === 1 ? 'seat' : 'seats'}.`
                    : 'We will move you up automatically if a seat opens.'}
                </p>
                <Link to="/my-events" className="details-link">Go to My Events</Link>
              </div>
            ) : !isStudent ? (
              <div className="details-registered">
                <h2>Student registration</h2>
                <p>Only student accounts can register for events.</p>
                <Link to="/admin/events" className="details-link">Manage events</Link>
              </div>
            ) : eventStarted ? (
              <div className="details-registered">
                <h2>This event has ended</h2>
                <p>Browse the events page for what is coming up next.</p>
                <Link to="/events" className="details-link">Browse events</Link>
              </div>
            ) : (
              <>
                <div className="details-field">
                  <label>Attend as</label>
                  <div className="details-radios">
                    <label className={!canAttendInPerson ? 'details-radio disabled' : 'details-radio'}>
                      <input
                        type="radio"
                        name="mode"
                        value="in-person"
                        checked={mode === 'in-person'}
                        disabled={!canAttendInPerson}
                        onChange={() => setMode('in-person')}
                      />
                      In person
                    </label>
                    <label className={!canAttendOnline ? 'details-radio disabled' : 'details-radio'}>
                      <input
                        type="radio"
                        name="mode"
                        value="online"
                        checked={mode === 'online'}
                        disabled={!canAttendOnline}
                        onChange={() => setMode('online')}
                      />
                      Online stream
                    </label>
                  </div>
                </div>

                <div className="details-field">
                  <label htmlFor="details-friends">Bringing a friend?</label>
                  <select
                    id="details-friends"
                    value={friends}
                    onChange={(event_) => setFriends(Number(event_.target.value))}
                  >
                    <option value={0}>Just me</option>
                    <option value={1}>+1 friend</option>
                    <option value={2}>+2 friends</option>
                  </select>
                </div>

                {registerError && <p className="details-error">{registerError}</p>}

                <button
                  type="button"
                  className="details-register"
                  onClick={handleRegister}
                  disabled={registering}
                >
                  {registering
                    ? 'Reserving...'
                    : event.isFull
                      ? 'Join the waitlist'
                      : 'Register for this event'}
                </button>

                <p className="details-footnote">You can cancel anytime from My Events.</p>
              </>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
};

export default EventDetails;
