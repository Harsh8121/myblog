# MyBlog — Full-Stack Blog Application

A modern full-stack MERN blog platform featuring JWT authentication, MongoDB Atlas cloud persistence, protected CRUD endpoints, and server-side ownership authorization. The application features a responsive, minimalist editorial reading and writing experience built with React (Vite) and Express.

---

## Live Links
- **Frontend (Vercel):** [https://myblog-Harsh8121.vercel.app](https://vercel.com) *(Update with your exact Vercel URL)*
- **Backend API (Render):** `https://myblog-9egy.onrender.com`

---

## Features
- **User Authentication:** Secure user registration and login with salted password hashing (`bcryptjs`) and stateless JSON Web Tokens (`jsonwebtoken`).
- **Session Management:** Client-side token persistence for uninterrupted reading and publishing sessions.
- **CRUD Operations:** Create, browse, read, edit, and delete blog posts with rich metadata and formatted content.
- **Server-Side Authorization:** Strict API-level ownership verification for updating and deleting stories; client UI dynamically reflects permissions.
- **Data Modeling:** Robust Mongoose schemas with data normalization, author population, and automated timestamps.
- **Production Ready:** Configured for separate deployment with cloud-hosted database clusters, cross-origin resource sharing (CORS), and environment variable isolation.

---

## Tech Stack
- **Frontend:** React 18, Vite, Modern CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas (Mongoose ODM)
- **Deployment:** Vercel (Frontend), Render (Backend)

---

## Project Structure
```text
myblog/
├── client/              # React frontend application
│   ├── src/             # Components, pages, and styling
│   └── index.html       # Vite entry point
├── server/              # Express backend application
│   ├── models/          # Mongoose data schemas (User, Blog)
│   ├── routes/          # Express route handlers (auth, blogs)
│   └── index.js         # Server entry point & DB connection
├── .env                 # Local environment variables
├── package.json         # Scripts and workspace dependencies
└── README.md
