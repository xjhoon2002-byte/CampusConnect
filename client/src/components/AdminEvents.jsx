import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaCalendarAlt } from 'react-icons/fa';
import {
  cancelEvent,
  fetchAdminEvents,
  resetAdminEventStatus,
} from '../features/AdminEventSlice';
import { formatPrice, formatTime } from '../utils/eventFormat';
import AppHeader from './AppHeader';
import '../Events.css';
import '../Admin.css';

const shortDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
};

const AdminEvents = () => {
  const { user } = useSelector((state) => state.user);
  const { events, isLoading, isError, message, cancellingId, cancelError } =
    useSelector((state) => state.adminEvent);
  const dispatch = useDispatch();
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState(location.state?.message ?? '');

  useEffect(() => {
    if (!user) return undefined;
    const timer = setTimeout(() => dispatch(fetchAdminEvents(search)), 250);
    return () => clearTimeout(timer);
  }, [dispatch, search, user]);

  useEffect(() => () => dispatch(resetAdminEventStatus()), [dispatch]);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/events" replace />;

  const handleCancel = async (event) => {
    const confirmed = window.confirm(
      `Cancel "${event.title}"? Every active registration will be cancelled.`
    );
    if (!confirmed) return;

    const result = await dispatch(cancelEvent(event.id));
    if (cancelEvent.fulfilled.match(result)) {
      setNotice('Event cancelled and registrations updated.');
      dispatch(fetchAdminEvents(search));
    }
  };

  return (
    <div className="events-page">
      <AppHeader active="manage" />

      <main className="events-main admin-main">
        <div className="admin-heading">
          <div>
            <h1 className="admin-title">Manage Events</h1>
            <p className="admin-subtitle">
              Create and manage events on behalf of clubs and campus groups.
            </p>
          </div>
          <Link to="/admin/events/new" className="admin-primary">Create Event</Link>
        </div>

        {notice && <div className="admin-banner">{notice}</div>}
        {(isError || cancelError) && (
          <div className="admin-banner error">{cancelError || message}</div>
        )}

        <section className="admin-search-card" aria-label="Search events">
          <label htmlFor="admin-search">Search events</label>
          <input
            id="admin-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by event title or venue"
          />
        </section>

        <p className="admin-count">
          <FaCalendarAlt aria-hidden="true" /> {events.length} events shown
        </p>

        <section className="admin-table-card">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Date &amp; time</th>
                <th>Venue</th>
                <th>Registered / capacity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <td>
                    <strong>{event.title}</strong>
                    <small>
                      {event.category} · {event.hostClub} · {formatPrice(event)}
                    </small>
                  </td>
                  <td>
                    {shortDate(event.date)}
                    <small>{formatTime(event.date)}</small>
                  </td>
                  <td>{event.venue}</td>
                  <td>
                    {event.seatsTaken > 0 ? `${event.seatsTaken} / ${event.capacity}` : '—'}
                    <small>
                      {event.seatsLeft === 0 ? 'No seats left' : `${event.seatsLeft} seats left`}
                    </small>
                  </td>
                  <td>
                    <span
                      className={
                        event.status === 'published'
                          ? 'admin-status published'
                          : 'admin-status cancelled'
                      }
                    >
                      {event.status === 'published' ? 'Published' : 'Cancelled'}
                    </span>
                  </td>
                  <td>
                    {event.status === 'published' ? (
                      <div className="admin-actions">
                        <Link to={`/admin/events/${event.id}/edit`} className="admin-edit">
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="admin-cancel"
                          onClick={() => handleCancel(event)}
                          disabled={cancellingId === event.id}
                        >
                          {cancellingId === event.id ? 'Cancelling...' : 'Cancel event'}
                        </button>
                      </div>
                    ) : (
                      <span className="admin-muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {isLoading && events.length === 0 && (
            <p className="admin-empty">Loading events...</p>
          )}

          {!isLoading && events.length === 0 && (
            <div className="admin-empty">
              <p>No events match this search.</p>
              <button type="button" onClick={() => setSearch('')}>Clear search</button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default AdminEvents;
