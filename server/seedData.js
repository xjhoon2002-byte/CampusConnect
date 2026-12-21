// Seeds the campus clubs, sample events and the demo student: npm run seed
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Club from './models/Club.js';
import Event from './models/Event.js';
import Registration from './models/Registration.js';
import User from './models/User.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campusconnect';

const demoEmail = 'asma.demo2@utas.edu.om';
const demoPassword = 'Student@123';
const adminEmail = (process.env.ADMIN_EMAIL || 'admin@utas.edu.om').toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';

const upcoming = (daysFromNow, hour, minute) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(hour, minute, 0, 0);
  return date;
};

const daysAgo = (days, hour, minute) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return date;
};

const clubs = [
  {
    name: 'Design Club',
    description: 'Student designers who run UI/UX workshops and portfolio reviews.',
    memberCount: 120,
    founded: new Date('2019-09-01'),
  },
  {
    name: 'Computing Society',
    description: 'Talks, hackathons and study sessions for computing students.',
    memberCount: 240,
    founded: new Date('2017-09-01'),
  },
  {
    name: 'Sports Council',
    description: 'Organises inter-college tournaments and campus fitness events.',
    memberCount: 310,
    founded: new Date('2015-01-15'),
  },
  {
    name: 'Career Club',
    description: 'CV clinics, interview practice and employer networking evenings.',
    memberCount: 180,
    founded: new Date('2018-02-10'),
  },
  {
    name: 'Cultural Committee',
    description: 'Celebrates Omani heritage and international student cultures.',
    memberCount: 150,
    founded: new Date('2016-10-01'),
  },
  {
    name: 'Volunteer Network',
    description: 'Beach clean-ups, school visits and community service projects.',
    memberCount: 95,
    founded: new Date('2020-09-01'),
  },
  {
    name: 'Photography Club',
    description: 'Photo walks and editing sessions for every skill level.',
    memberCount: 75,
    founded: new Date('2021-03-01'),
  },
];

const upcomingEvents = [
  {
    title: 'Intro to UI/UX Design with Figma',
    description:
      'A hands-on beginner workshop where you will learn the basics of user interface design, build your first clickable prototype in Figma and get feedback from senior students. Bring your laptop — no experience needed.',
    category: 'Workshop',
    hostClub: 'Design Club',
    venue: 'Lab 204, Block C',
    location: { lat: 23.5884, lng: 58.3835 },
    date: upcoming(2, 18, 0),
    durationHours: 2,
    price: 0,
    capacity: 40,
    baseSeats: 21,
    format: 'In person',
    requireStudentId: true,
  },
  {
    title: 'Omani Heritage Night',
    description: 'Traditional food, music and stories from across the Sultanate.',
    category: 'Cultural',
    hostClub: 'Cultural Committee',
    venue: 'Open Courtyard',
    location: { lat: 23.5878, lng: 58.3822 },
    date: upcoming(4, 19, 0),
    durationHours: 2,
    price: 0,
    capacity: 500,
    baseSeats: 150,
    format: 'In person',
    requireStudentId: false,
  },
  {
    title: 'CV & LinkedIn Clinic',
    description: 'Bring your CV and get practical feedback from the career team.',
    category: 'Career',
    hostClub: 'Career Club',
    venue: 'Career Centre',
    location: { lat: 23.589, lng: 58.384 },
    date: upcoming(6, 13, 0),
    durationHours: 1.5,
    price: 0,
    capacity: 40,
    baseSeats: 15,
    format: 'In person',
    requireStudentId: false,
  },
  {
    title: 'AI in Healthcare: Guest Lecture',
    description: 'A guest speaker from the health sector talks about AI in everyday care.',
    category: 'Tech Talk',
    hostClub: 'Computing Society',
    venue: 'Main Auditorium',
    location: { lat: 23.5872, lng: 58.3815 },
    date: upcoming(8, 11, 0),
    durationHours: 1.5,
    price: 0,
    capacity: 120,
    baseSeats: 55,
    format: 'Hybrid',
    requireStudentId: false,
  },
  {
    title: 'CodeSprint 24-Hour Hackathon',
    description: 'Form a team, build a working prototype and present it to the judges.',
    category: 'Hackathon',
    hostClub: 'Computing Society',
    venue: 'Innovation Hub',
    location: { lat: 23.59, lng: 58.385 },
    date: upcoming(11, 9, 0),
    durationHours: 12,
    price: 0,
    capacity: 60,
    baseSeats: 48,
    format: 'In person',
    requireStudentId: true,
  },
  {
    title: 'Inter-College Padel Tournament',
    description: 'Doubles tournament open to students from every college.',
    category: 'Sports',
    hostClub: 'Sports Council',
    venue: 'Sports Complex',
    location: { lat: 23.586, lng: 58.38 },
    date: upcoming(13, 18, 30),
    durationHours: 3,
    price: 5,
    capacity: 32,
    baseSeats: 23,
    format: 'In person',
    requireStudentId: true,
  },
  {
    title: 'Beach Clean-up Drive',
    description: 'Join the volunteering team for a morning clean-up at Al Azaiba Beach.',
    category: 'Volunteering',
    hostClub: 'Volunteer Network',
    venue: 'Al Azaiba Beach',
    location: { lat: 23.595, lng: 58.37 },
    date: upcoming(15, 7, 0),
    durationHours: 3,
    price: 0,
    capacity: 80,
    baseSeats: 40,
    format: 'In person',
    requireStudentId: false,
  },
  {
    title: 'Photography Club Sunset Walk',
    description: 'A relaxed sunset walk with the photography club. Bring your camera.',
    category: 'Club',
    hostClub: 'Photography Club',
    venue: 'Qurum Beach',
    location: { lat: 23.61, lng: 58.47 },
    date: upcoming(17, 17, 0),
    durationHours: 1.5,
    price: 2,
    capacity: 45,
    baseSeats: 25,
    format: 'In person',
    requireStudentId: false,
  },
];

// Past events give the demo student a realistic "attended" history.
const pastEvents = [
  {
    title: 'Resume Writing Bootcamp',
    description: 'A practical session on writing a CV that gets past screening tools.',
    category: 'Career',
    hostClub: 'Career Club',
    venue: 'Career Centre',
    location: { lat: 23.589, lng: 58.384 },
    date: daysAgo(10, 14, 0),
    durationHours: 2,
    price: 0,
    capacity: 60,
    baseSeats: 40,
    format: 'In person',
    requireStudentId: false,
  },
  {
    title: 'Campus Welcome Fair',
    description: 'Meet every club on campus and find your people in one afternoon.',
    category: 'Cultural',
    hostClub: 'Cultural Committee',
    venue: 'Open Courtyard',
    location: { lat: 23.5878, lng: 58.3822 },
    date: daysAgo(20, 16, 0),
    durationHours: 3,
    price: 0,
    capacity: 300,
    baseSeats: 200,
    format: 'In person',
    requireStudentId: false,
  },
  {
    title: 'Intro to Cloud Computing',
    description: 'Understand how cloud services work and deploy a small app.',
    category: 'Tech Talk',
    hostClub: 'Computing Society',
    venue: 'Main Auditorium',
    location: { lat: 23.5872, lng: 58.3815 },
    date: daysAgo(30, 10, 0),
    durationHours: 2,
    price: 0,
    capacity: 80,
    baseSeats: 60,
    format: 'Hybrid',
    requireStudentId: false,
  },
  {
    title: 'Inter-College Football Final',
    description: 'The final match of the inter-college football season.',
    category: 'Sports',
    hostClub: 'Sports Council',
    venue: 'Sports Complex',
    location: { lat: 23.586, lng: 58.38 },
    date: daysAgo(40, 17, 30),
    durationHours: 2.5,
    price: 0,
    capacity: 200,
    baseSeats: 180,
    format: 'In person',
    requireStudentId: false,
  },
  {
    title: 'Photography Walk: Old Muscat',
    description: 'A guided photo walk through the old streets of Muscat.',
    category: 'Club',
    hostClub: 'Photography Club',
    venue: 'Old Muscat',
    location: { lat: 23.6216, lng: 58.5934 },
    date: daysAgo(50, 16, 0),
    durationHours: 2.5,
    price: 0,
    capacity: 30,
    baseSeats: 20,
    format: 'In person',
    requireStudentId: false,
  },
];

await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
await Promise.all([User.init(), Club.init(), Event.init(), Registration.init()]);

// 1. Clubs
const clubDocs = {};
for (const club of clubs) {
  clubDocs[club.name] = await Club.findOneAndUpdate(
    { name: club.name },
    { $set: { ...club, isActive: true } },
    { upsert: true, returnDocument: 'after' }
  );
}

// 2. Events (with the base seats taken by other students)
const seededEvents = [];
for (const item of [...upcomingEvents, ...pastEvents]) {
  const { baseSeats, hostClub, ...fields } = item;
  const event = await Event.findOneAndUpdate(
    { title: item.title },
    {
      $set: {
        ...fields,
        hostClub: clubDocs[hostClub]._id,
        isFree: fields.price === 0,
        seatsTaken: baseSeats,
        status: 'published',
      },
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );
  event.baseSeats = baseSeats;
  seededEvents.push(event);
}

// 3. Demo accounts
const demoUser = await User.findOneAndUpdate(
  { email: demoEmail },
  {
    $set: {
      uname: 'Asma Al Balushi',
      email: demoEmail,
      password: await bcrypt.hash(demoPassword, 10),
      role: 'student',
      studentId: '20210001',
      dob: new Date('2003-04-12'),
      department: 'IT',
      year: 3,
    },
  },
  { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
);

await User.findOneAndUpdate(
  { email: adminEmail },
  {
    $set: {
      uname: process.env.ADMIN_NAME || 'Campus Admin',
      email: adminEmail,
      password: await bcrypt.hash(adminPassword, 10),
      role: 'admin',
    },
    $unset: { studentId: '', dob: '', department: '', year: '' },
  },
  { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
);

// Older sample data stored the field as `major`; drop it so documents match the schema.
await User.collection.updateMany({ major: { $exists: true } }, { $unset: { major: '' } });

// 4. Demo registrations (3 upcoming + 5 attended)
const eventByTitle = Object.fromEntries(seededEvents.map((event) => [event.title, event]));
await Registration.deleteMany({ event: { $in: seededEvents.map((event) => event._id) } });

const registrations = [
  { title: 'Intro to UI/UX Design with Figma', mode: 'in-person', status: 'confirmed', attended: false },
  { title: 'Inter-College Padel Tournament', mode: 'in-person', status: 'confirmed', attended: false },
  { title: 'AI in Healthcare: Guest Lecture', mode: 'online', status: 'confirmed', attended: false },
  { title: 'Resume Writing Bootcamp', mode: 'in-person', status: 'confirmed', attended: true },
  { title: 'Campus Welcome Fair', mode: 'in-person', status: 'confirmed', attended: true },
  { title: 'Intro to Cloud Computing', mode: 'online', status: 'confirmed', attended: true },
  { title: 'Inter-College Football Final', mode: 'in-person', status: 'confirmed', attended: true },
  { title: 'Photography Walk: Old Muscat', mode: 'in-person', status: 'confirmed', attended: true },
];

for (const item of registrations) {
  const event = eventByTitle[item.title];
  await Registration.create({
    student: demoUser._id,
    event: event._id,
    status: item.status,
    attendees: 1,
    mode: item.mode,
    attended: item.attended,
    registeredAt: new Date(event.date.getTime() - 3 * 24 * 60 * 60 * 1000),
  });

  await Event.updateOne({ _id: event._id }, { $inc: { seatsTaken: 1 } });
}

const counts = {
  clubs: await Club.countDocuments(),
  events: await Event.countDocuments(),
  registrations: await Registration.countDocuments(),
};

console.log(
  `Seed complete: ${counts.clubs} clubs, ${counts.events} events, ${counts.registrations} registrations.`
);
console.log(`Demo student: ${demoEmail} / ${demoPassword}`);
console.log(`Admin: ${adminEmail} / ${adminPassword}`);

await mongoose.disconnect();
