# Inkwell — Full-stack blog application

A MERN-style blog platform featuring JWT authentication, MongoDB persistence, protected CRUD endpoints, and server-side ownership authorization. The interface is built in React and styled as a responsive editorial reading experience.

## Features
- Register and login with securely hashed passwords (`bcryptjs`)
- JWT-protected API and browser session persistence
- Browse all stories, read story details, create, update, and delete posts
- **Ownership is enforced in the API** for update/delete operations; UI controls are only shown to the owner as a convenience
- Mongoose `User` and `Blog` models with relationship population and timestamps
- Input validation, useful API errors, loading and empty states

## Setup
1. Install [Node.js 18+](https://nodejs.org/) and MongoDB (local or Atlas).
2. `cd blog-app`
3. `npm install`
4. Copy `.env.example` to `.env` and set `MONGO_URI` and a strong `JWT_SECRET`.
5. Start both applications: `npm run dev`
6. Open the Vite URL (normally `http://localhost:5173`).

The Express API runs at `http://localhost:5000`. The Vite client proxies `/api` requests to it during development.

## API
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated |
| GET | `/api/blogs` | Authenticated |
| GET | `/api/blogs/mine` | Authenticated |
| GET | `/api/blogs/:id` | Authenticated |
| POST | `/api/blogs` | Authenticated |
| PUT | `/api/blogs/:id` | Owner only |
| DELETE | `/api/blogs/:id` | Owner only |

Send the token as `Authorization: Bearer <token>`.
