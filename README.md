# SyncVerse

**Live Demo:** [https://syncverse-8gc2.vercel.app/](https://syncverse-8gc2.vercel.app/)

SyncVerse is a full-stack, browser-based video conferencing application built with **React**, **Vite**, **Node.js**, **Express**, **MongoDB**, **Socket.IO**, and **WebRTC**. Start a meeting, share the code or link, and connect directly from your browser — no downloads required.

---

## Why I Built This

I wanted to understand how video calling apps work behind the scenes. Building SyncVerse helped me learn WebRTC peer-to-peer connections, real-time signaling and messaging with Socket.IO, JWT-based authentication, and connecting a React frontend to a Node.js and MongoDB backend.

---

## Features

- **Real-Time Video & Audio Calls** — Peer-to-peer calling powered by WebRTC (`stun:stun.l.google.com:19302`) with Socket.IO signaling.
- **Camera & Mic Controls** — Toggle audio and video during calls, with a floating mirrored local Picture-in-Picture (PiP) self-view.
- **Screen Sharing** — Share and stop sharing your screen directly from the call controls.
- **Live In-Meeting Chat** — Real-time room chat via Socket.IO; new joiners receive chat history for the active room.
- **Automatic Room Cleanup** — When everyone leaves a room, the server deletes the room's connection list and clears its chat history so rejoining starts fresh.
- **JWT Authentication** — Sign up and log in with `bcrypt` password hashing and signed JSON Web Tokens (`jsonwebtoken`, 7-day expiry) verified via Express middleware.
- **Meeting History** — Generate a new meeting code in one click, join rooms by code, and view or rejoin past meetings saved in MongoDB.
- **Direct Room Links** — Join any meeting room directly via `/:url`.
- **Responsive Dark UI** — Built with Material UI and custom responsive CSS for desktop and mobile devices.

---

## How It Works

When a user joins a meeting URL, Socket.IO manages room membership and relays WebRTC signaling messages (`offer`, `answer`, and ICE candidates) so browsers can establish direct peer-to-peer video and audio connections. In-meeting chat messages are relayed through Socket.IO and stored in memory only while the room is active; once the last participant disconnects, both the room entry and chat history are cleared.

---

## Tech Stack

### Frontend
- **React 19** & **Vite 8**
- **React Router DOM 7**
- **Material UI (MUI 9)**, **Emotion**, **Styled Components**
- **Axios** (REST API client)
- **Socket.IO Client** (real-time signaling & chat)

### Backend
- **Node.js** (ES Modules) & **Express 5**
- **Socket.IO 4** (signaling, presence & chat)
- **MongoDB** & **Mongoose 9**
- **JWT (`jsonwebtoken`)** & **bcrypt** (authentication & password hashing)
- **CORS**, **dotenv**, **http-status**

---

## Project Structure

```text
Syncverse/
├── backend/
│   ├── src/
│   │   ├── app.js                      # Express + Socket.IO server entry point
│   │   ├── controllers/
│   │   │   ├── socketManager.js        # WebRTC signaling, rooms & chat logic
│   │   │   └── user.controller.js      # Auth & meeting history handlers
│   │   ├── middleware/
│   │   │   └── auth.middleware.js      # JWT verification middleware
│   │   ├── models/
│   │   │   ├── meeting.model.js        # Meeting history Mongoose schema
│   │   │   └── user.models.js          # User Mongoose schema
│   │   └── routes/
│   │       └── users.routes.js         # /api/v1/users routes
│   └── package.json
├── frontend/
│   ├── public/                         # Static assets (logo, images, favicon)
│   ├── src/
│   │   ├── components/
│   │   │   └── Navbar.jsx              # Shared navigation bar
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx         # Auth & API state context
│   │   ├── pages/
│   │   │   ├── landing.jsx             # Landing page (/)
│   │   │   ├── authentication.jsx      # Sign in / Sign up (/auth)
│   │   │   ├── home.jsx                # Meeting dashboard (/home)
│   │   │   ├── history.jsx             # Past meetings (/history)
│   │   │   ├── about.jsx               # About the developer (/about)
│   │   │   └── VideoMeet.jsx           # Video call room (/:url)
│   │   ├── styles/
│   │   │   └── videoComponent.module.css
│   │   ├── utils/
│   │   │   └── withAuth.jsx            # Client-side auth guard HOC
│   │   ├── App.jsx                     # Route configuration
│   │   ├── environment.js              # Backend server URL config
│   │   ├── App.css
│   │   └── responsive.css
│   ├── vercel.json                     # SPA rewrite config for Vercel
│   └── package.json
└── .gitignore
```

---

## Frontend Routes

| Route | Component | Description |
| --- | --- | --- |
| `/` | `LandingPage` | Public landing page |
| `/auth` | `Authentication` | Sign in and sign up forms |
| `/home` | `HomeComponent` | Protected dashboard to create or join meetings |
| `/history` | `History` | List of previously joined meetings |
| `/about` | `About` | Information about the creator |
| `/:url` | `VideoMeetComponent` | Live WebRTC video meeting room |

---

## Backend API Endpoints

Base URL: `/api/v1/users`

| Method | Endpoint | Auth | Request Payload / Params | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/register` | Public | `{ name, username, password }` | Registers a new user with a hashed password |
| `POST` | `/login` | Public | `{ username, password }` | Authenticates user and returns a signed JWT (`{ token }`) |
| `POST` | `/add_to_activity` | JWT | Body: `{ token, meeting_code }` | Saves a meeting code to the user's history |
| `GET` | `/get_all_activity` | JWT | Query: `?token=<jwt>` | Returns all saved meetings for the authenticated user |

Protected routes are guarded by `verifyToken` middleware, which reads the token from `req.query.token` or `req.body.token` and returns `401 Unauthorized` if it is missing, invalid, or expired.

---

## Socket.IO Events

| Event | Direction | Description |
| --- | --- | --- |
| `join-call` | Client → Server | Joins a meeting room identified by room path |
| `user-joined` | Server → Clients | Notifies room members when a participant joins |
| `signal` | Bidirectional | Relays WebRTC SDP/ICE signaling messages between peers |
| `chat-message` | Bidirectional | Broadcasts chat messages within the room and replays history on join |
| `user-left` | Server → Clients | Notifies remaining members when a participant disconnects |
| `disconnect` | Built-in | Removes the user and clears room state & chat history if empty |

---

## Environment Variables

Create `backend/.env` with the following variables (do **not** commit `.env` files):

```env
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret_key
PORT=8000
```

| Variable | Required | Description |
| --- | --- | --- |
| `MONGO_URL` | Yes | MongoDB connection URI |
| `JWT_SECRET` | Yes | Secret key used to sign and verify JWT tokens |
| `PORT` | No | Server port (defaults to `8000`) |

---

## Local Development Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (version **22.12** or newer)
- A MongoDB database (e.g., [MongoDB Atlas](https://www.mongodb.com/atlas) or local MongoDB)

### 1. Clone the Repository

```bash
git clone https://github.com/SShivam-tech-5/Syncverse.git
cd Syncverse
```

### 2. Set Up & Run the Backend

```bash
cd backend
npm install
```

Create `backend/.env` using the environment variables above, then start the server:

```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

The backend runs on `http://localhost:8000` by default.

### 3. Set Up & Run the Frontend

Open `frontend/src/environment.js` and temporarily point it to your local backend:

```js
const server = "http://localhost:8000";
export default server;
```

Then in a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL printed in the terminal (default `http://localhost:5173`).

To create a production build:

```bash
npm run build
```

---

## Deployment

- **Backend (Render):**
  - Deployed at `https://syncverse0.onrender.com` with start command `npm start` inside `backend/`.
  - Set `MONGO_URL` and `JWT_SECRET` in the Render **Environment** settings (`.env` files are ignored by Git).
- **Frontend (Vercel):**
  - Live at [https://syncverse-8gc2.vercel.app/](https://syncverse-8gc2.vercel.app/).
  - Configured with `frontend/vercel.json` SPA rewrites (`/(.*) → /index.html`) so refreshing or directly visiting routes like `/home`, `/history`, `/about`, or `/:url` works without `404` errors.

---

## Author

Made by **Shivam Verma** — Computer Science Student | Developer | Builder

- GitHub: [@SShivam-tech-5](https://github.com/SShivam-tech-5)
- Email: [veramshivam620@gmail.com](mailto:veramshivam620@gmail.com)

If you like this project, consider giving it a star!
