import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaRegCalendarAlt, FaRegClock } from 'react-icons/fa';
import { logout } from '../Features/UserSlice';
import '../Home.css';

// Sample events for the home page. Replace with data from the API when events are built.
const week = [
  {
    day: 'Sun',
    name: 'Sunday',
    events: [
      { title: 'Intro to Git workshop', type: 'Workshop', time: '10:00 AM', place: 'Computer Lab 3' },
      { title: 'Photography Club meetup', type: 'Club', time: '2:00 PM', place: 'Student Centre' },
    ],
  },
  {
    day: 'Mon',
    name: 'Monday',
    events: [
      { title: 'Finding your first tech job', type: 'Talk', time: '11:00 AM', place: 'Main Hall' },
      { title: 'Study group: Databases', type: 'Study', time: '3:00 PM', place: 'Library, Level 2' },
    ],
  },
  {
    day: 'Tue',
    name: 'Tuesday',
    events: [
      { title: 'Campus volunteering day', type: 'Volunteering', time: '9:00 AM', place: 'Main Gate' },
      { title: 'Debate Club open session', type: 'Club', time: '1:00 PM', place: 'Room B12' },
    ],
  },
  {
    day: 'Wed',
    name: 'Wednesday',
    events: [
      { title: 'Hackathon kickoff', type: 'Competition', time: '10:00 AM', place: 'Innovation Lab' },
      { title: 'Omani heritage fair', type: 'Culture', time: '12:00 PM', place: 'Campus Courtyard' },
    ],
  },
  {
    day: 'Thu',
    name: 'Thursday',
    events: [
      { title: 'Badminton tournament', type: 'Sports', time: '3:00 PM', place: 'Sports Hall' },
      { title: 'End of week coffee social', type: 'Social', time: '5:00 PM', place: 'Student Centre' },
    ],
  },
];

const steps = [
  { title: 'Create your account', text: 'Register with your student ID and campus email.' },
  { title: 'Pick what interests you', text: 'Browse talks, clubs, workshops and sports by day.' },
  { title: 'Save your seat', text: 'Reserve your place and keep your week in one list.' },
];

// Sunday to Thursday opens on today. Friday and Saturday open on Sunday.
const firstDayToShow = () => {
  const today = new Date().getDay();
  return today <= 4 ? today : 0;
};

const Home = () => {
  const { user } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const [selectedDay, setSelectedDay] = useState(firstDayToShow);
  const shownDay = week[selectedDay];
  const firstName = user?.uname.split(' ')[0];

  return (
    <div className="cc-home">
      <section className="cc-hero">
        <nav className="cc-nav" aria-label="Main">
          <Link to="/" className="cc-logo">
            <span className="cc-logo-icon"><FaRegCalendarAlt /></span>
            campusConnect
          </Link>

          <div className="cc-nav-actions">
            {user ? (
              <>
                <span className="cc-nav-user">{user.uname}</span>
                <button type="button" className="cc-btn cc-btn-outline" onClick={() => dispatch(logout())}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="cc-nav-link">Log in</Link>
                <Link to="/register" className="cc-btn cc-btn-white">Create account</Link>
              </>
            )}
          </div>
        </nav>

        <div className="cc-hero-body">
          <div className="cc-hero-text">
            <h1>{user ? `Welcome back, ${firstName}.` : 'Your campus week, all in one place.'}</h1>
            <p>
              {user
                ? 'Here is what is happening on campus this week.'
                : 'Find events, join clubs and save your seat. Built by students, for students.'}
            </p>
            {!user && (
              <div className="cc-hero-actions">
                <Link to="/register" className="cc-btn cc-btn-white cc-btn-large">Create student account</Link>
                <Link to="/login" className="cc-btn cc-btn-outline cc-btn-large">Log in</Link>
              </div>
            )}
          </div>

          <div className="cc-week">
            <h2>This week on campus</h2>

            <div className="cc-days">
              {week.map((item, index) => (
                <button
                  key={item.day}
                  type="button"
                  className={index === selectedDay ? 'cc-day active' : 'cc-day'}
                  aria-pressed={index === selectedDay}
                  aria-label={item.name}
                  onClick={() => setSelectedDay(index)}
                >
                  {item.day}
                </button>
              ))}
            </div>

            <ul className="cc-events">
              {shownDay.events.map((event) => (
                <li key={event.title} className="cc-event">
                  <span className="cc-event-type">{event.type}</span>
                  <h3>{event.title}</h3>
                  <p>
                    <span><FaRegClock aria-hidden="true" /> {event.time}</span>
                    <span><FaMapMarkerAlt aria-hidden="true" /> {event.place}</span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {!user && (
        <section className="cc-steps">
          <h2>Get started in three steps</h2>
          <ol>
            {steps.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      <footer className="cc-footer">
        <span className="cc-footer-brand">campusConnect</span>
        <span>Built by students, for students.</span>
      </footer>
    </div>
  );
};

export default Home;
