# campusConnect

Home page, student registration and login. React + Redux on the client, Node + Express + MongoDB on the server.

## Run it

You need Node.js and MongoDB running on your computer.

**Terminal 1: backend**

```bash
cd server
npm install
npm run dev
```

**Terminal 2: frontend**

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173

## MongoDB on another PC

`server/.env` is already set up for this. Open it and change the IP in
`MONGO_URI=mongodb://192.168.1.15:27017/campusconnect` to the MongoDB PC's IPv4 address.

On the MongoDB PC: set `bindIp: 0.0.0.0` in `mongod.cfg`, restart the MongoDB service,
and allow TCP port 27017 in Windows Firewall. Both PCs must be on the same network.

## Using MongoDB Atlas instead

Copy `server/.env.example` to `server/.env` and set `MONGO_URI` to your Atlas connection string.

## Create the admin account

Students register on the website. Admin accounts cannot be created from the form.

1. Copy `server/.env.example` to `server/.env`.
2. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (8+ characters).
3. Run `npm run seed:admin` inside `server`.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create a student account |
| POST | `/api/auth/login` | Log in as a student or admin |
