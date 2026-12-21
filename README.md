# campusConnect

A campus event platform for UTAS students. Students discover events, register
(alone or with up to two friends), join a waitlist when an event is full, and
manage their registrations. Admins create, edit and cancel events on behalf of
campus clubs.

Built with the MERN stack and Redux Toolkit.

## Screens

| Route | Screen |
| --- | --- |
| `/` | Landing page |
| `/login` | Login (student or admin role) |
| `/register` | Student registration |
| `/events` | Events list with search, category, date, seats and distance filters |
| `/events/:id` | Event details, registration and waitlist |
| `/my-events` | Upcoming registrations and student activity stats |
| `/about` | About the Developers, references and AI tools |
| `/admin/events` | Admin: manage events table |
| `/admin/events/new` | Admin: create event |
| `/admin/events/:id/edit` | Admin: edit event |

## Run it

You need Node.js and a MongoDB database (local or MongoDB Atlas).

**Terminal 1: backend**

```bash
cd server
npm install
cp .env.example .env    # Windows: copy .env.example .env
# set MONGO_URI, JWT_SECRET and the admin account values in .env
npm run seed
npm run dev
```

**Terminal 2: frontend**

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173.

### Demo accounts

`npm run seed` creates or resets the sample data and these accounts:

| Role | Email | Password |
| --- | --- | --- |
| Student | `asma.demo2@utas.edu.om` | `Student@123` |
| Admin | `admin@utas.edu.om` | `Admin@12345` |

The admin email and password come from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in
`server/.env`. Admin accounts cannot be created from the public registration form.

### MongoDB Atlas

Set `MONGO_URI` in `server/.env` to the Atlas connection string. The seed script
uses the same variable, so the API and the seed always talk to the same database.

## Sample data

`npm run seed` is idempotent: it updates the named sample documents instead of
duplicating them and resets the demo student's registrations.

- 7 clubs
- 8 upcoming published events and 5 past events
- 8 demo registrations (3 upcoming, 5 attended, 12 learning hours)

The guidelines require at least three collections with at least five documents
each, covering Text, Number, Boolean and Date fields:

| Collection | Documents | Examples of field types |
| --- | --- | --- |
| `events` | 13 | title (Text), capacity (Number), isFree (Boolean), date (Date) |
| `registrations` | 8 | mode (Text), attendees (Number), attended (Boolean), registeredAt (Date) |
| `clubs` | 7 | name (Text), memberCount (Number), isActive (Boolean), founded (Date) |

## Server-side validation and rules

The API validates every write before saving:

- Registration: UTAS (`@utas.edu.om`) or Gmail address, student ID of 6–10
  letters or numbers, age 16+, password of 8+ characters with a letter and a
  number, valid department and year.
- Login: the selected role must match the account role; JWTs protect student and
  admin routes.
- Events: valid title, category, host club, venue, future date, description,
  capacity, non-negative price and coordinates inside the UTAS Muscat campus.
- Event registration: duplicate active registrations are rejected, capacity is
  checked atomically with friends included, and a full event puts the student on
  the waitlist.
- Cancelling a registration frees the seats and promotes the earliest waitlisted
  students. Cancelling an event cancels its active registrations.

## Location

The events list and event details ask the browser for the student's permission
and calculate the real distance to each venue with the browser Geolocation API.
The admin event form shows an interactive OpenStreetMap (Leaflet) locked to the
**UTAS Muscat campus in Al Khuwair**. Search for a campus building, click the map
or drag the pin to choose the exact venue; the browser's current position is a
one-click shortcut when the admin is on campus. Panning outside the campus is
blocked and the server rejects any coordinates outside it, so every event is
pinned to a real spot on campus.

## Tests

Client tests use Vitest, jsdom, React Testing Library and jest-dom.

```bash
cd client
npm test
```

There are four React tests, one per main screen:

- `components/__test__/Login.test.jsx` – admin login, role selection and redirect
- `components/__test__/Registration.test.jsx` – student email, ID and password validation
- `components/__test__/Events.test.jsx` – event list from the API and the search request
- `components/__test__/EventDetails.test.jsx` – registering and moving to My Events

```bash
npm run lint
npm run build
```

## API

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Create a student account |
| POST | `/api/auth/login` | Public | Log in and receive a JWT |
| GET | `/api/events` | Public | Published, upcoming events with search/filter |
| GET | `/api/events/:id` | Public | Event details plus the student's registration |
| GET | `/api/clubs` | Public | Active clubs for the admin form |
| POST | `/api/registrations` | Student | Register (or join the waitlist) |
| GET | `/api/registrations/mine` | Student | Upcoming registrations and stats |
| PATCH | `/api/registrations/:id/cancel` | Student | Cancel and promote the waitlist |
| GET | `/api/admin/events` | Admin | Manage events (search by title or venue) |
| GET | `/api/admin/events/:id` | Admin | Event for editing |
| POST | `/api/admin/events` | Admin | Publish an event |
| PUT | `/api/admin/events/:id` | Admin | Update an event |
| PATCH | `/api/admin/events/:id/cancel` | Admin | Cancel an event and its registrations |

## Project structure

```text
client/src/
  components/    landing, auth, events, my events, about, admin pages
    __test__/    Vitest/React Testing Library tests and helpers
  features/      Redux Toolkit slices (user, events, registrations, admin, clubs)
  validations/   Formik/Yup schemas
  hooks/         useGeolocation
  utils/         campus bounds, date, distance and price helpers
  setup.js       Vitest setup (jest-dom, cleanup)
server/
  models/        User, Event, Registration, Club
  routes/        auth, events, registrations, admin events, clubs
  middleware/    JWT auth and role guards
  lib/           shared event serialization and helpers
  seedData.js    sample clubs, events, registrations and demo accounts
```

## AI tools

for AI tools we used deepseek , and claude for debugging and, extra functionalities, and for writing test cases 