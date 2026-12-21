import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FaMapMarkerAlt, FaRegClock, FaUsers } from 'react-icons/fa';
import api from '../api';
import BrandMark from './BrandMark';
import { homePathForRole } from '../utils/eventFormat';
import '../Home.css';

const fallbackCards = [
  {
    id: 'preview-1',
    category: 'Workshop',
    title: 'Intro to UI/UX Design with Figma',
    venue: 'Lab 204, Block C',
    price: 0,
    seatsLeft: 18,
    slug: 'workshop',
    dateLabel: 'THU, 23 OCT · 4:00 PM',
  },
  {
    id: 'preview-2',
    category: 'Sports',
    title: 'Inter-College Padel Tournament',
    venue: 'Sports Complex',
    price: 5,
    seatsLeft: 8,
    slug: 'sports',
    dateLabel: 'SAT, 25 OCT · 6:30 PM',
  },
];

const previewCard = (event, index) => {
  if (!event) return fallbackCards[index];
  const date = new Date(event.date);
  return {
    ...event,
    slug: event.category.toLowerCase().replace(/\s+/g, '-'),
    dateLabel: Number.isNaN(date.getTime())
      ? ''
      : `${date.toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase()}, ${date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).toUpperCase()} · ${date.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase()}`,
  };
};

const Home = () => {
  const { user } = useSelector((state) => state.user);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    let active = true;
    api
      .get('/events')
      .then(({ data }) => {
        if (active) setEvents(data.events.slice(0, 2));
      })
      .catch(() => {
        if (active) setEvents([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const primary = user
    ? { to: homePathForRole(user.role), label: 'Browse events' }
    : { to: '/register', label: "Get started — it's free" };
  const secondary = user
    ? { to: user.role === 'admin' ? '/admin/events' : '/my-events', label: user.role === 'admin' ? 'Manage events' : 'My events' }
    : { to: '/login', label: 'I already have an account' };

  const cards = [previewCard(events[0], 0), previewCard(events[1], 1)];

  return (
    <div className="landing-page">
      <header className="landing-header">
        <Link to="/" className="landing-brand">
          <span className="landing-brand-icon"><BrandMark /></span>
          <span>campusConnect</span>
        </Link>
      </header>

      <main className="landing-main">
        <section className="landing-copy">
          <span className="landing-pill">
            <FaMapMarkerAlt aria-hidden="true" /> Made for UTAS students
          </span>

          <h1>
            Never miss what&apos;s happening <span>on campus.</span>
          </h1>

          <p>
            Discover workshops, club meetups, talks and sports near you. Register in one
            tap and keep all your events in one place.
          </p>

          <div className="landing-actions">
            <Link to={primary.to} className="landing-btn primary">{primary.label}</Link>
            <Link to={secondary.to} className="landing-btn secondary">{secondary.label}</Link>
          </div>
        </section>

        <section className="landing-visual" aria-label="A preview of campus events">
          <div className="landing-panel">
            {cards.map((card, index) => (
              <article key={card.id} className={`landing-card landing-card-${index + 1}`}>
                <div className={`event-cover event-cover-${card.slug}`}>
                  <span className="event-tag">{card.category}</span>
                </div>
                <div className="landing-card-body">
                  <p className="landing-card-date">{card.dateLabel}</p>
                  <h2>{card.title}</h2>
                  <p className="landing-card-meta">
                    <span><FaMapMarkerAlt aria-hidden="true" /> {card.venue}</span>
                  </p>
                  <div className="landing-card-footer">
                    <span className={card.price === 0 ? 'event-price' : 'event-price paid'}>
                      {card.price === 0 ? 'Free' : `${card.price} OMR`}
                    </span>
                    <span className="landing-card-seats">
                      <FaUsers aria-hidden="true" /> {card.seatsLeft} seats left
                    </span>
                  </div>
                </div>
              </article>
            ))}
            <span className="landing-panel-glow" aria-hidden="true" />
          </div>
          <p className="landing-panel-caption">
            <FaRegClock aria-hidden="true" /> Your whole campus week, one quiet place.
          </p>
        </section>
      </main>
    </div>
  );
};

export default Home;
