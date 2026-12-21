import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { FaMapMarkerAlt } from 'react-icons/fa';
import {
  clearAdminEvent,
  createEvent,
  fetchAdminEvent,
  resetAdminEventStatus,
  updateEvent,
} from '../features/AdminEventSlice';
import { fetchClubs } from '../features/ClubSlice';
import useGeolocation from '../hooks/useGeolocation';
import LocationMap from './LocationMap';
import { EventValidation } from '../validations/EventValidation';
import { CAMPUS_VIEWBOX, isOnCampus } from '../utils/campus';
import {
  EVENT_CATEGORIES,
  categorySlug,
  formatEventDate,
  formatPrice,
} from '../utils/eventFormat';
import AppHeader from './AppHeader';
import '../Events.css';
import '../Admin.css';

const pad = (value) => String(value).padStart(2, '0');

const toDateInput = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const toTimeInput = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '16:00';
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const timeLabel = (value) => {
  const [hour, minute] = value.split(':').map(Number);
  const date = new Date(2000, 0, 1, hour, minute);
  return date
    .toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true })
    .toUpperCase();
};

const timeOptions = [];
for (let minutes = 7 * 60; minutes <= 22 * 60; minutes += 30) {
  const value = `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
  timeOptions.push({ value, label: timeLabel(value) });
}

const todayInput = () => {
  const date = new Date();
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const AdminEventForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.user);
  const { clubs } = useSelector((state) => state.club);
  const {
    currentEvent,
    currentLoading,
    saving,
    saveError,
    lastSaved,
  } = useSelector((state) => state.adminEvent);
  const geo = useGeolocation({ auto: false });

  const [submitAttempted, setSubmitAttempted] = useState(false);
  // Remember which event the pin belongs to, so switching between events never
  // shows a stale pin and no state reset effect is needed.
  const [pickedPin, setPickedPin] = useState({ forId: null, value: null });
  const routeKey = id ?? 'new';
  const picked = pickedPin.forId === routeKey ? pickedPin.value : null;
  const setPicked = (value) => setPickedPin({ forId: routeKey, value });
  const [place, setPlace] = useState('');
  const [placeError, setPlaceError] = useState('');
  const [placeFound, setPlaceFound] = useState('');
  const [searching, setSearching] = useState(false);
  const [outsidePick, setOutsidePick] = useState(false);

  const gpsOnCampus =
    geo.position && isOnCampus(geo.position) ? geo.position : null;
  const gpsOffCampus = Boolean(geo.position) && !gpsOnCampus;

  // Most recent choice wins: pin, then the admin's GPS fix, then the saved event.
  const location =
    picked ?? gpsOnCampus ?? (isEdit ? currentEvent?.location ?? null : null);
  const savedOffCampus =
    isEdit &&
    !picked &&
    !gpsOnCampus &&
    Boolean(currentEvent?.location) &&
    !isOnCampus(currentEvent.location);

  const handlePlaceSearch = async () => {
    const query = place.trim();
    if (!query) return;

    setSearching(true);
    setPlaceError('');
    setPlaceFound('');
    try {
      // bounded=1 keeps Nominatim inside the campus viewbox.
      const params = new URLSearchParams({
        format: 'jsonv2',
        limit: 1,
        bounded: 1,
        countrycodes: 'om',
        viewbox: CAMPUS_VIEWBOX,
        q: query,
      });
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?${params.toString()}`,
        { headers: { Accept: 'application/json' } }
      );
      if (!response.ok) throw new Error('Search failed');

      const results = await response.json();
      const match = results[0];
      const point = match && {
        lat: Number(match.lat),
        lng: Number(match.lon),
      };

      if (!match) {
        setPlaceError('No place found on the UTAS Muscat campus. Try a building name or click the map.');
      } else if (!isOnCampus(point)) {
        setPlaceError('That place is outside the UTAS Muscat campus. Click the map to pin the venue.');
      } else {
        setPlaceFound(match.display_name);
        setPicked(point);
      }
    } catch {
      setPlaceError('Could not search right now. Click the map to pin the venue instead.');
    } finally {
      setSearching(false);
    }
  };

  // Any manual pin move replaces the searched place, so its label no longer applies.
  const handlePinChange = (value) => {
    if (!isOnCampus(value)) {
      setOutsidePick(true);
      return;
    }

    setOutsidePick(false);
    setPlaceFound('');
    setPicked(value);
  };

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    dispatch(fetchClubs());
    if (isEdit) dispatch(fetchAdminEvent(id));
    else dispatch(clearAdminEvent());
    return () => dispatch(resetAdminEventStatus());
  }, [dispatch, id, isEdit, user]);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/events" replace />;
  if (isEdit && currentLoading && !currentEvent) {
    return (
      <div className="events-page">
        <AppHeader active="manage" />
        <main className="events-main">
          <p className="admin-empty">Loading event...</p>
        </main>
      </div>
    );
  }

  const pinError =
    geo.status === 'denied'
      ? 'Location permission was denied. Allow it in the browser, or click the map to pin the venue.'
      : geo.status === 'unsupported'
        ? 'This browser cannot read your location, but you can still click the map.'
        : outsidePick
          ? 'Choose a point inside the UTAS Muscat campus.'
          : gpsOffCampus
            ? 'Your current location is outside the UTAS Muscat campus. Click the map to pin the venue instead.'
            : submitAttempted && !isOnCampus(location)
              ? 'Click the map to pin the venue inside the UTAS Muscat campus.'
              : '';

  const initialValues = {
    title: currentEvent?.title ?? '',
    category: currentEvent?.category ?? 'Workshop',
    hostClub: currentEvent?.hostClubId ?? '',
    date: currentEvent ? toDateInput(currentEvent.date) : '',
    time: currentEvent ? toTimeInput(currentEvent.date) : '16:00',
    venue: currentEvent?.venue ?? '',
    capacity: currentEvent?.capacity ?? '',
    price: currentEvent?.price ?? 0,
    description: currentEvent?.description ?? '',
    format: currentEvent?.format ?? 'In person',
    isFree: currentEvent?.isFree ?? true,
    requireStudentId: currentEvent?.requireStudentId ?? false,
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    if (!isOnCampus(location)) {
      setSubmitAttempted(true);
      setSubmitting(false);
      return;
    }

    const payload = {
      title: values.title.trim(),
      category: values.category,
      hostClub: values.hostClub,
      venue: values.venue.trim(),
      description: values.description.trim(),
      date: new Date(`${values.date}T${values.time}`).toISOString(),
      durationHours: currentEvent?.durationHours ?? 2,
      capacity: Number(values.capacity),
      price: values.isFree ? 0 : Number(values.price),
      isFree: values.isFree,
      requireStudentId: values.requireStudentId,
      format: values.format,
      location,
    };

    const thunk = isEdit ? updateEvent : createEvent;
    const result = await dispatch(
      isEdit ? thunk({ id, values: payload }) : thunk(payload)
    );

    if (thunk.fulfilled.match(result)) {
      navigate('/admin/events', {
        replace: true,
        state: { message: isEdit ? 'Event updated.' : 'Event published.' },
      });
    }
    setSubmitting(false);
  };

  return (
    <div className="events-page">
      <AppHeader active={isEdit ? 'manage' : 'create'} />

      <main className="events-main admin-main">
        <div className="admin-heading">
          <div>
            <h1 className="admin-title">{isEdit ? 'Edit event' : 'Create an event'}</h1>
            <p className="admin-subtitle">
              As an admin, you can create and manage events on behalf of clubs and campus groups.
            </p>
          </div>
        </div>

        {lastSaved && <div className="admin-banner">{lastSaved}</div>}
        {saveError && <div className="admin-banner error">{saveError}</div>}

        <Formik
          initialValues={initialValues}
          validationSchema={EventValidation}
          enableReinitialize
          onSubmit={handleSubmit}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <div className="admin-form-layout">
              <Form className="admin-form-card">
                <div className="admin-field">
                  <label htmlFor="title">Event title</label>
                  <Field id="title" name="title" type="text" placeholder="Intro to UI/UX Design with Figma" />
                  <ErrorMessage name="title" component="p" className="admin-field-error" />
                </div>

                <div className="admin-two-col">
                  <div className="admin-field">
                    <label htmlFor="category">Category</label>
                    <Field id="category" name="category" as="select">
                      {EVENT_CATEGORIES.filter((category) => category !== 'All categories').map((category) => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </Field>
                    <ErrorMessage name="category" component="p" className="admin-field-error" />
                  </div>
                  <div className="admin-field">
                    <label htmlFor="hostClub">Hosted by (Club)</label>
                    <Field id="hostClub" name="hostClub" as="select">
                      <option value="">Select a club</option>
                      {clubs.map((club) => (
                        <option key={club.id} value={club.id}>{club.name}</option>
                      ))}
                    </Field>
                    <ErrorMessage name="hostClub" component="p" className="admin-field-error" />
                  </div>
                </div>

                <div className="admin-two-col">
                  <div className="admin-field">
                    <label htmlFor="date">Date</label>
                    <Field id="date" name="date" type="date" min={todayInput()} />
                    <ErrorMessage name="date" component="p" className="admin-field-error" />
                  </div>
                  <div className="admin-field">
                    <label htmlFor="time">Start time</label>
                    <Field id="time" name="time" as="select">
                      {timeOptions.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </Field>
                    <ErrorMessage name="time" component="p" className="admin-field-error" />
                  </div>
                </div>

                <div className="admin-field">
                  <label htmlFor="venue">Venue</label>
                  <Field id="venue" name="venue" type="text" placeholder="Lab 204, Block C" />
                  <ErrorMessage name="venue" component="p" className="admin-field-error" />

                  <div className="admin-map-search">
                    <input
                      type="search"
                      value={place}
                      onChange={(event) => setPlace(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault();
                          handlePlaceSearch();
                        }
                      }}
                      placeholder="Search inside UTAS Muscat, e.g. Main Auditorium"
                      aria-label="Search for a venue inside the UTAS Muscat campus"
                    />
                    <button
                      type="button"
                      onClick={handlePlaceSearch}
                      disabled={searching}
                    >
                      {searching ? 'Searching...' : 'Find'}
                    </button>
                  </div>
                  {placeError && <p className="admin-field-error">{placeError}</p>}
                  {placeFound && (
                    <p className="admin-map-found">Found: {placeFound}</p>
                  )}
                  {savedOffCampus && (
                    <p className="admin-map-warning">
                      This event is saved outside the UTAS Muscat campus. Click the map to re-pin it on campus.
                    </p>
                  )}

                  <div className="admin-map-wrap">
                    <LocationMap value={location} onChange={handlePinChange} />
                  </div>
                  <p className="admin-map-hint">
                    {isOnCampus(location)
                      ? `Pinned at ${location.lat.toFixed(5)}, ${location.lng.toFixed(5)} on the UTAS Muscat campus — click the map or drag the pin to adjust.`
                      : 'UTAS Muscat campus only — click the map or search to pin the venue.'}
                  </p>

                  <button
                    type="button"
                    className="admin-pin"
                    onClick={() => {
                      setPlaceFound('');
                      setOutsidePick(false);
                      setPicked(null);
                      geo.request();
                    }}
                    disabled={geo.status === 'loading'}
                  >
                    <FaMapMarkerAlt aria-hidden="true" />
                    {geo.status === 'loading'
                      ? 'Reading your location...'
                      : 'Use my current location'}
                  </button>
                  {pinError && <p className="admin-field-error">{pinError}</p>}
                </div>

                <div className="admin-two-col">
                  <div className="admin-field">
                    <label htmlFor="capacity">Capacity (seats)</label>
                    <Field id="capacity" name="capacity" type="number" min={1} max={500} placeholder="40" />
                    <ErrorMessage name="capacity" component="p" className="admin-field-error" />
                  </div>
                  <div className="admin-field">
                    <label htmlFor="price">Ticket price (OMR)</label>
                    <Field
                      id="price"
                      name="price"
                      type="number"
                      min={0}
                      step="0.5"
                      placeholder="0.00"
                      disabled={values.isFree}
                    />
                    <ErrorMessage name="price" component="p" className="admin-field-error" />
                  </div>
                </div>

                <div className="admin-field">
                  <label htmlFor="description">Description</label>
                  <Field
                    id="description"
                    name="description"
                    as="textarea"
                    rows={3}
                    placeholder="What will attendees do or learn?"
                  />
                  <ErrorMessage name="description" component="p" className="admin-field-error" />
                </div>

                <div className="admin-field">
                  <label>Format</label>
                  <div className="admin-radios">
                    {['In person', 'Online stream', 'Hybrid'].map((option) => (
                      <label key={option} className="admin-radio">
                        <Field type="radio" name="format" value={option} />
                        {option}
                      </label>
                    ))}
                  </div>
                  <ErrorMessage name="format" component="p" className="admin-field-error" />
                </div>

                <div className="admin-checks">
                  <label className="admin-check">
                    <Field
                      type="checkbox"
                      name="isFree"
                      onChange={(event) => {
                        setFieldValue('isFree', event.target.checked);
                        if (event.target.checked) setFieldValue('price', 0);
                      }}
                    />
                    Free event
                  </label>
                  <label className="admin-check">
                    <Field type="checkbox" name="requireStudentId" />
                    Require student ID at check-in
                  </label>
                </div>

                <div className="admin-form-actions">
                  <Link to="/admin/events" className="admin-secondary">Cancel</Link>
                  <button type="submit" className="admin-primary" disabled={saving || isSubmitting}>
                    {saving || isSubmitting
                      ? 'Saving...'
                      : isEdit
                        ? 'Save changes'
                        : 'Publish event'}
                  </button>
                </div>
              </Form>

              <aside className="admin-preview-column">
                <div className="admin-preview-card">
                  <div className={`event-cover event-cover-${categorySlug(values.category)}`}>
                    <span className="event-tag">{values.category}</span>
                  </div>
                  <div className="event-body">
                    <p className="event-date">
                      {values.date && values.time
                        ? formatEventDate(`${values.date}T${values.time}`)
                        : 'Date & time'}
                    </p>
                    <h2 className="event-title">{values.title || 'Event title'}</h2>
                    <p className="event-venue">
                      <FaMapMarkerAlt aria-hidden="true" />
                      <span>{values.venue || 'Venue'}</span>
                    </p>
                    <div className="event-footer">
                      <span className={values.isFree ? 'event-price' : 'event-price paid'}>
                        {formatPrice({
                          price: values.isFree ? 0 : Number(values.price) || 0,
                          isFree: values.isFree,
                        })}
                      </span>
                      <span className="event-seats">
                        {Math.max(
                          0,
                          (Number(values.capacity) || 0) - (currentEvent?.seatsTaken ?? 0)
                        )}{' '}
                        seats left
                      </span>
                    </div>
                  </div>
                </div>
                <p className="admin-preview-label">LIVE PREVIEW</p>

                <div className="admin-tip">
                  <strong>Good to know</strong>
                  <p>Seats left and distance are calculated automatically once your event is published.</p>
                </div>
              </aside>
            </div>
          )}
        </Formik>
      </main>
    </div>
  );
};

export default AdminEventForm;
