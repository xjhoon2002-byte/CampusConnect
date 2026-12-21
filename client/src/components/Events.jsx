import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useSearchParams } from 'react-router-dom';
import { FaCalendarAlt } from 'react-icons/fa';
import { fetchEvents } from '../features/EventSlice';
import useGeolocation from '../hooks/useGeolocation';
import { EVENT_CATEGORIES, formatFilterDate } from '../utils/eventFormat';
import AppHeader from './AppHeader';
import EventCard, { EventSkeleton } from './EventCard';
import '../Events.css';

const Events = () => {
  const { user } = useSelector((state) => state.user);
  const { events, isLoading, isError, message } = useSelector((state) => state.event);
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { position } = useGeolocation();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') ?? '',
    category: 'All categories',
    date: '',
    available: true,
  });

  // The header search always navigates to /events?search=..., so keep the box in sync.
  const urlSearch = searchParams.get('search') ?? '';
  const [lastUrlSearch, setLastUrlSearch] = useState(urlSearch);
  if (lastUrlSearch !== urlSearch) {
    setLastUrlSearch(urlSearch);
    setFilters((current) => ({ ...current, search: urlSearch }));
  }

  useEffect(() => {
    if (!user) return undefined;

    const timer = setTimeout(() => {
      dispatch(fetchEvents(filters));
    }, 250);

    return () => clearTimeout(timer);
  }, [dispatch, filters, user]);

  if (!user) return <Navigate to="/login" replace />;

  const updateFilter = (field) => (event) => {
    const value = field === 'available' ? event.target.checked : event.target.value;
    setFilters((current) => ({ ...current, [field]: value }));
  };

  const clearFilters = () => {
    setFilters({ search: '', category: 'All categories', date: '', available: true });
  };

  const firstName = user.uname.split(' ')[0];
  const showSkeleton = isLoading && events.length === 0;

  return (
    <div className="events-page">
      <AppHeader
        active="events"
        searchValue={filters.search}
        onSearchChange={(value) => setFilters((current) => ({ ...current, search: value }))}
      />

      <main className="events-main">
        <h1 className="events-greeting">
          Hi {firstName}, here&apos;s what&apos;s on <span aria-hidden="true">👋</span>
        </h1>

        <section className="events-filters" aria-label="Filter events">
          <div className="events-filter">
            <label htmlFor="event-category">Category</label>
            <select id="event-category" value={filters.category} onChange={updateFilter('category')}>
              {EVENT_CATEGORIES.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div className="events-filter">
            <label htmlFor="event-date">Date</label>
            <div className="events-date-field">
              <span className={filters.date ? 'events-date-text' : 'events-date-text is-empty'}>
                {filters.date ? formatFilterDate(filters.date) : 'Any date'}
              </span>
              <FaCalendarAlt className="events-date-icon" aria-hidden="true" />
              <input
                id="event-date"
                type="date"
                className="events-date-input"
                value={filters.date}
                onChange={updateFilter('date')}
              />
            </div>
          </div>

          <label className="events-available">
            <input
              type="checkbox"
              checked={filters.available}
              onChange={updateFilter('available')}
            />
            <span>Seats still available</span>
          </label>
        </section>

        {isError && (
          <div className="events-state">
            <h2>Could not load events</h2>
            <p>{message}</p>
            <button type="button" className="events-state-btn" onClick={() => dispatch(fetchEvents(filters))}>
              Try again
            </button>
          </div>
        )}

        {!isError && showSkeleton && <EventSkeleton />}

        {!isError && !isLoading && events.length === 0 && (
          <div className="events-state">
            <h2>No events found</h2>
            <p>Try another category, date or search term.</p>
            <button type="button" className="events-state-btn" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}

        {!isError && events.length > 0 && (
          <div className="events-grid" aria-busy={isLoading}>
            {events.map((event) => (
              <EventCard key={event.id} event={event} position={position} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Events;
