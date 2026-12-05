# SyncVerse

**Live Demo:** [https://syncverse-8gc2.vercel.app/](https://syncverse-8gc2.vercel.app/)

SyncVerse is a video calling web app. You can start a meeting, share the code with a friend, and talk right from your browser. There is nothing to download.

## Why I Built This

I wanted to understand how video calling apps work behind the scenes. Building SyncVerse helped me learn WebRTC, real-time communication with Socket.IO, and how to connect a React frontend to a Node.js backend.

## Features

- Sign up and log in with a username and password
- Start a new meeting in one click
- Join a meeting using its code
- Video and audio calls between browsers
- Screen sharing
- Chat during the meeting
- View your meeting history and rejoin old meetings

## Built With

**Frontend:** React, Vite, Material UI, React Router, Axios

**Backend:** Node.js, Express, Socket.IO

**Database:** MongoDB with Mongoose

**Other:** WebRTC, JWT, bcrypt

## How It Works

When you join a meeting, the server helps the browsers find each other using Socket.IO. Once they are connected, video and audio are sent between the browsers using WebRTC. Chat messages go through the server and are cleared when everyone leaves the room.

## Run It On Your Computer

You will need Node.js (version 22.12 or newer) and a MongoDB database.

**1. Clone the project**

```bash
git clone https://github.com/SShivam-tech-5/Syncverse.git
cd Syncverse
```

**2. Set up the backend**

Create a file named `.env` inside the `backend` folder:

```env
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=any_long_random_text
PORT=8000
```

Then run:

```bash
cd backend
npm install
npm run dev
```

**3. Set up the frontend**

Open `frontend/src/environment.js` and change the server address to `http://localhost:8000`.

Then open a new terminal in the project folder and run:

```bash
cd frontend
npm install
npm run dev
```

Open the link shown in the terminal, and you are ready to go.

## What I Want to Improve

- Make group calls more stable
- Fix the stop screen sharing button
- Show participant names on their videos
- Support calls on strict networks using a TURN server
- Add tests

## Author

Made by **Shivam**.

GitHub: [@SShivam-tech-5](https://github.com/SShivam-tech-5)

If you like this project, consider giving it a star.
