import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaCheckCircle, FaMapMarkerAlt, FaRegClock } from 'react-icons/fa';
import {
  cancelRegistration,
  fetchMyRegistrations,
} from '../features/RegistrationSlice';
import useGeolocation from '../hooks/useGeolocation';
import {
  formatDateBadge,
  formatDistance,
  formatMode,
  formatTime,
} from '../utils/eventFormat';
import AppHeader from './AppHeader';
import '../Events.css';
import '../MyEvents.css';

const MyEvents = () => {
  const { user } = useSelector((state) => state.user);
  const {
    registrations,
    stats,
    isLoading,
    isError,
    message,
    cancellingId,
    cancelError,
  } = useSelector((state) => state.registration);
  const dispatch = useDispatch();
  const location = useLocation();
  const { position } = useGeolocation();
  const [notice, setNotice] = useState('');

  const registered = location.state?.registered;
  const waitlisted = location.state?.waitlisted;

  useEffect(() => {
    if (!user) return;
    dispatch(fetchMyRegistrations());
  }, [dispatch, user]);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/events" replace />;

  const handleCancel = async (registration) => {
    const confirmed = window.confirm(
      `Cancel your place at "${registration.event.title}"?`
    );
    if (!confirmed) return;

    const result = await dispatch(cancelRegistration(registration.id));
    if (cancelRegistration.fulfilled.match(result)) {
      setNotice('Your registration was cancelled.');
      dispatch(fetchMyRegistrations());
    }
  };

  return (
    <div className="events-page">
      <AppHeader active="my-events" />

      <main className="events-main myevents-main">
        <h1 className="myevents-title">My Events</h1>
        <p className="myevents-subtitle">Everything you&apos;ve registered for, in one place.</p>

        {registered && (
          <div className={waitlisted ? 'myevents-banner waitlist' : 'myevents-banner'}>
            <FaCheckCircle aria-hidden="true" />
            <span>
              {waitlisted
                ? `You're on the waitlist for "${registered}".`
                : `You're registered for "${registered}".`}
            </span>
          </div>
        )}

        {notice && <div className="myevents-banner neutral">{notice}</div>}
        {cancelError && <div className="myevents-banner error">{cancelError}</div>}

        <section className="myevents-stats" aria-label="Your activity">
          <div className="myevents-stat">
            <strong>{stats.upcomingCount}</strong>
            <span>Upcoming events</span>
          </div>
          <div className="myevents-stat">
            <strong>{stats.attendedCount}</strong>
            <span>Events attended</span>
          </div>
          <div className="myevents-stat">
            <strong>{stats.hours} hrs</strong>
            <span>Time spent learning</span>
          </div>
        </section>

        {isError && (
          <div className="events-state">
            <h2>Could not load your events</h2>
            <p>{message}</p>
            <button
              type="button"
              className="events-state-btn"
              onClick={() => dispatch(fetchMyRegistrations())}
            >
              Try again
            </button>
          </div>
        )}

        {!isError && isLoading && registrations.length === 0 && (
          <div className="myevents-list" aria-hidden="true">
            {[0, 1, 2].map((item) => (
              <div key={item} className="myevents-skeleton" />
            ))}
          </div>
        )}

        {!isError && !isLoading && registrations.length === 0 && (
          <div className="events-state">
            <h2>No events yet</h2>
            <p>Browse upcoming events and save your first seat.</p>
            <Link to="/events" className="events-state-btn">Browse events</Link>
          </div>
        )}

        {!isError && registrations.length > 0 && (
          <div className="myevents-list">
            {registrations.map((registration) => {
              const event = registration.event;
              const badge = formatDateBadge(event.date);
              const distance = formatDistance(position, event.location);

              return (
                <article key={registration.id} className="myevents-row">
                  <div className="myevents-date">
                    <strong>{badge.day}</strong>
                    <span>{badge.month}</span>
                  </div>

                  <div className="myevents-info">
                    <h2>{event.title}</h2>
                    <p>
                      <span><FaRegClock aria-hidden="true" /> {formatTime(event.date)}</span>
                      <span>
                        <FaMapMarkerAlt aria-hidden="true" /> {event.venue}
                        {distance && ` · ${distance}`}
                      </span>
                    </p>
                  </div>

                  <span className="myevents-mode">{formatMode(registration.mode)}</span>

                  <span
                    className={
                      registration.status === 'confirmed'
                        ? 'myevents-status confirmed'
                        : 'myevents-status waitlist'
                    }
                  >
                    {registration.status === 'confirmed'
                      ? 'Confirmed'
                      : `Waitlist #${registration.waitlistPosition}`}
                  </span>

                  <Link to={`/events/${event.id}`} className="myevents-view">View details</Link>

                  <button
                    type="button"
                    className="myevents-cancel"
                    onClick={() => handleCancel(registration)}
                    disabled={cancellingId === registration.id}
                  >
                    {cancellingId === registration.id ? 'Cancelling...' : 'Cancel'}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default MyEvents;
