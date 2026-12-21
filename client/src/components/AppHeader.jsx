import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaSearch, FaSignOutAlt } from 'react-icons/fa';
import { logout } from '../features/UserSlice';
import BrandMark from './BrandMark';
import '../Events.css';

const studentLinks = [
  { key: 'events', to: '/events', label: 'Events' },
  { key: 'my-events', to: '/my-events', label: 'My Events' },
  { key: 'about', to: '/about', label: 'About' },
];

const adminLinks = [
  { key: 'events', to: '/events', label: 'Events' },
  { key: 'manage', to: '/admin/events', label: 'Manage Events' },
  { key: 'create', to: '/admin/events/new', label: 'Create Event' },
];

const AppHeader = ({ active, searchValue, onSearchChange, onSearchSubmit }) => {
  const { user } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [localSearch, setLocalSearch] = useState('');

  const controlled = typeof searchValue === 'string';
  const value = controlled ? searchValue : localSearch;
  const links = user?.role === 'admin' ? adminLinks : user ? studentLinks : [];

  const handleSearchChange = (event) => {
    if (controlled) onSearchChange?.(event.target.value);
    else setLocalSearch(event.target.value);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const term = value.trim();
    if (onSearchSubmit) {
      onSearchSubmit(term);
      return;
    }
    navigate(term ? `/events?search=${encodeURIComponent(term)}` : '/events');
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  return (
    <header className="events-header">
      <Link to={user ? (user.role === 'admin' ? '/admin/events' : '/events') : '/'} className="events-brand">
        <span className="events-brand-icon"><BrandMark /></span>
        <span>campusConnect</span>
      </Link>

      <form className="events-search" role="search" onSubmit={handleSearchSubmit}>
        <FaSearch className="events-search-icon" aria-hidden="true" />
        <input
          type="search"
          value={value}
          onChange={handleSearchChange}
          placeholder="Search events, clubs or venues..."
          aria-label="Search events"
        />
      </form>

      <nav className="events-nav" aria-label="Main">
        {links.map((link) => (
          <Link
            key={link.key}
            to={link.to}
            className={active === link.key ? 'events-nav-link active' : 'events-nav-link'}
          >
            {link.label}
          </Link>
        ))}

        {user?.role === 'admin' && (
          <span className="events-nav-role" title="Signed in as an administrator">Admin</span>
        )}

        {user ? (
          <button type="button" className="events-logout" onClick={handleLogout}>
            <FaSignOutAlt aria-hidden="true" /> Log out
          </button>
        ) : (
          <>
            <Link to="/login" className="events-nav-link">Log in</Link>
            <Link to="/register" className="events-logout">Get started</Link>
          </>
        )}
      </nav>
    </header>
  );
};

export default AppHeader;
