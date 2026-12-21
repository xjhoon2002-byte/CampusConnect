import AppHeader from './AppHeader';
import '../Events.css';
import '../About.css';

const developers = [
  {
    name: 'Asma Al Abri',
    role: 'Backend & Database Developer , UI Developer , Frontend Developer',
    initial: 'A',
    tags: ['Express API', 'MongoDB', 'Location service', 'Docker' , 'React UI' , 'redux toolkit' , 'testing'],
  },
  {
    name: 'Juhina Al Farsi',
    role: 'Backend & Database Developer , UI Developer , Frontend Developer',
    initial: 'J',
    tags: ['Express API', 'MongoDB', 'Location service', 'Docker' , 'React UI' , 'redux toolkit' , 'testing'],
  },
];

const stack = [
  { name: 'MongoDB · Express · React · Node.js', note: 'The MERN stack behind campusConnect.' },
  { name: 'Redux Toolkit', note: 'State management' },
  { name: 'Vitest + React Testing Library', note: 'Automated tests' },
  { name: 'Docker', note: 'Containerization & deployment' },
];

const references = [
  { label: 'React documentation', href: 'https://react.dev/' },
  { label: 'Redux Toolkit docs', href: 'https://redux-toolkit.js.org/' },
  { label: 'MongoDB & Mongoose docs', href: 'https://mongoosejs.com/docs/' },
  { label: 'Browser Geolocation API (MDN)', href: 'https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API' },
  { label: 'Leaflet maps & OpenStreetMap tiles', href: 'https://leafletjs.com/' },
  { label: 'Nominatim geocoding search', href: 'https://nominatim.org/' },
];

const aiTools = [
  {
    name: 'deep seek, Claude',
    note: 'Used for debugging API and Redux issues, and drafting automated test cases.',
  },
];

const About = () => (
  <div className="events-page">
    <AppHeader active="about" />

    <main className="events-main about-main">
      <h1 className="about-title">About the Developers</h1>

      <section className="about-grid" aria-label="The developers">
        {developers.map((developer) => (
          <article key={developer.name} className="about-card about-developer">
            <span className="about-avatar" aria-hidden="true">{developer.initial}</span>
            <div>
              <h2>{developer.name}</h2>
              <p className="about-role">{developer.role}</p>
              <div className="about-tags">
                {developer.tags.map((tag) => (
                  <span key={tag} className="about-tag">{tag}</span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="about-grid about-lower">
        <article className="about-card">
          <h2 className="about-card-title">Tech stack</h2>
          <ul className="about-list">
            {stack.map((item) => (
              <li key={item.name}>
                <span>{item.name}</span>
                <small>{item.note}</small>
              </li>
            ))}
          </ul>
        </article>

        <article className="about-card">
          <h2 className="about-card-title">References</h2>
          <ul className="about-list about-references">
            {references.map((item) => (
              <li key={item.href}>
                <a href={item.href} target="_blank" rel="noreferrer">{item.label}</a>
                <small>{new URL(item.href).hostname}</small>
              </li>
            ))}
          </ul>
        </article>

        <article className="about-card about-ai">
          <h2 className="about-card-title">AI tools used</h2>
          <ul className="about-list">
            {aiTools.map((tool) => (
              <li key={tool.name}>
                <span>{tool.name}</span>
                <small>{tool.note}</small>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </main>
  </div>
);

export default About;
