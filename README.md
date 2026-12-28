# CyberTrick

CyberTrick is a full-stack e-commerce application with a Next.js frontend and an Express/MongoDB backend. It supports account authentication, product browsing, shopping cart management, wishlists, and admin product management.

## Features

- User registration and login with secure HTTP-only cookies
- Role-based access for regular users and administrators
- Product catalog, product details, and category filtering
- Shopping cart and wishlist management
- Admin dashboard for creating, editing, and deleting products
- MongoDB data persistence
- CORS and credentials configuration for local development

## Tech Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Axios
- Bootstrap 5
- ESLint

### Backend

- Node.js
- Express 5
- TypeScript
- MongoDB
- Mongoose
- JSON Web Tokens
- bcryptjs
- cookie-parser
- CORS
- dotenv

## Project Structure

```text
CYBERTASK/
├── README.md
├── client/                         # Next.js frontend
│   ├── public/
│   ├── src/
│   │   └── app/
│   │       ├── cart/               # Shopping cart page
│   │       ├── components/         # Shared UI components
│   │       ├── context/           # Shopping state context
│   │       ├── dashboard/         # Admin product dashboard
│   │       │   └── products/
│   │       │       ├── [id]/edit/
│   │       │       └── add/
│   │       ├── login/              # Login page
│   │       ├── products/           # Product listing and detail pages
│   │       │   └── [id]/
│   │       ├── register/           # Registration page
│   │       ├── services/           # Axios API configuration
│   │       ├── types/              # Shared frontend types
│   │       ├── wishlist/           # Wishlist page
│   │       ├── globals.css
│   │       ├── layout.tsx
│   │       └── page.tsx
│   ├── .env.local                  # Frontend environment variables
│   ├── next.config.ts
│   ├── package.json
│   └── tsconfig.json
└── server/                         # Express API backend
    ├── config/
    │   └── db.ts                   # MongoDB connection
    ├── controllers/                # Request handlers
    ├── middleware/                 # Authentication and role checks
    ├── models/                     # Mongoose models
    ├── routes/                     # API route definitions
    ├── utils/
    ├── .env                        # Backend environment variables
    ├── server.ts                   # Express application entry point
    ├── package.json
    └── tsconfig.json
```

## Prerequisites

Install the following before setup:

- Node.js 20 or newer
- npm
- MongoDB Community Server, or a MongoDB Atlas account
- Git, if cloning the repository

To verify Node.js and npm:

```powershell
node --version
npm --version
```

## Environment Variables

### Backend: `server/.env`

Create `server/.env` and configure it with the following variables:

```env
MONGO_URI=mongodb://localhost:27017/cybertrick
PORT=8000
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:3000
ADMIN_EMAIL=admin@example.com
--Using the email set in `ADMIN_EMAIL`, create an account through the registration page to receive administrator access.
NODE_ENV=development
```

| Variable | Required | Description |
| --- | --- | --- |
| `MONGO_URI` | Yes | MongoDB connection string. Use a local URI or MongoDB Atlas URI. |
| `PORT` | No | Backend server port. Defaults to `8000`. |
| `JWT_SECRET` | Yes | Secret used to sign authentication cookies/tokens. Use a unique, long random value. |
| `CLIENT_URL` | No | Frontend origin allowed by CORS. Defaults to `http://localhost:3000`. |
| `ADMIN_EMAIL` | Yes | Email address that receives the `admin` role during registration. |
| `NODE_ENV` | No | Set to `development` locally or `production` when deployed. It is used for secure cookie settings. |

Generate a strong JWT secret with PowerShell:

```powershell
[Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
```

Do not commit real secrets. The `server/.env` file is ignored by Git.



### Frontend: `client/.env.local`

Create `client/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | No | Full API base URL, including `/api`. Defaults to `http://localhost:8000/api`. |

Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser. Never place secrets in this file.

## MongoDB Setup

### Option 1: Local MongoDB

1. Install MongoDB Community Server.
2. Start the MongoDB service.
3. Confirm that MongoDB is listening on port `27017`.
4. Use:

```env
MONGO_URI=mongodb://localhost:27017/cybertrick
```

MongoDB and the database will be created automatically as the application writes data.

### Option 2: MongoDB Atlas

1. Create an Atlas project and database cluster.
2. Create a database user.
3. Allow your local IP address in **Network Access**.
4. Copy the connection string.
5. Replace `<username>`, `<password>`, and database name placeholders:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/cybertrick
```

## Installation

Open PowerShell in the project root and install dependencies for both applications.

### Install Backend Dependencies

```powershell
cd server
npm install
```

### Install Frontend Dependencies

```powershell
cd ..\client
npm install
```

Return to the project root before starting separate terminals:

```powershell
cd ..
```

## Running the Project Locally

Start MongoDB first if it is local, then run the backend and frontend in separate terminals.

### Terminal 1: Backend

```powershell
cd server
npm run dev
```

The API will normally run at:

```text
http://localhost:8000
```

Verify the health endpoint:

```text
http://localhost:8000/api/health
```

### Terminal 2: Frontend

```powershell
cd client
npm run dev
```

Open:

```text
http://localhost:3000
```

## Admin Account

Set `ADMIN_EMAIL` in `server/.env` to the email you want to grant administrator access.

1. Register an account using that email.
2. The application assigns the account the `admin` role.
3. Sign in and open the admin product dashboard.

Keep `ADMIN_EMAIL` in environment configuration rather than relying on test-only accounts.

## Available Scripts

### Frontend

Run from `client/`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production frontend build |
| `npm run start` | Start the built frontend |
| `npm run lint` | Run ESLint |

### Backend

Run from `server/`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the API with hot reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start` | Run the compiled backend from `dist/server.js` |
| `npm test` | Run the configured test script; no tests are currently implemented |

## API Overview

All API routes are served under `/api`.

| Resource | Methods | Authentication | Purpose |
| --- | --- | --- | --- |
| `/api/health` | `GET` | Public | API health check |
| `/api/auth/register` | `POST` | Public | Register a user |
| `/api/auth/login` | `POST` | Public | Sign in |
| `/api/auth/logout` | `POST` | Public | Sign out |
| `/api/auth/me` | `GET` | Required | Get the current user |
| `/api/products` | `GET`, `POST` | `GET`: public; `POST`: admin | List or create products |
| `/api/products/:id` | `GET`, `PATCH`, `DELETE` | `GET`: public; others: admin | Get, update, or delete a product |
| `/api/cart` | `GET`, `POST` | Required | Read or add cart items |
| `/api/cart/:productId` | `PATCH`, `DELETE` | Required | Update or remove a cart item |
| `/api/wishlist` | `GET`, `POST` | Required | Read or add wishlist items |
| `/api/wishlist/:productId` | `DELETE` | Required | Remove a wishlist item |

Protected routes require the authentication cookie generated during login or registration. The frontend Axios instance enables credentials so the cookie is sent with API requests.

## Production Build

### Build the Backend

```powershell
cd server
npm run build
npm run start
```

The compiled server is created in `server/dist/`.

### Build the Frontend

```powershell
cd client
npm run build
npm run start
```

For deployment, configure:

- `MONGO_URI` with a production MongoDB connection
- `JWT_SECRET` with a strong unique secret
- `CLIENT_URL` with the deployed frontend origin
- `ADMIN_EMAIL` with the production administrator email
- `NODE_ENV=production`
- `NEXT_PUBLIC_API_URL` with the deployed API URL, including `/api`

Authentication cookies are configured as secure in production. Also configure HTTPS and the same-site/cross-domain cookie requirements for your hosting provider.

## Security Notes

- Use strong, unique JWT secrets.
- Never commit `.env` or `.env.local` files.
- Never expose `JWT_SECRET`, MongoDB credentials, or database URLs through `NEXT_PUBLIC_*` variables.
- Change the admin email only through environment configuration and review role checks before production use.
- Keep MongoDB network access limited to necessary IP addresses or private network sources.

## Troubleshooting

### MongoDB connection failure

- Confirm MongoDB is running.
- Check `MONGO_URI` for typos or missing credentials.
- For Atlas, verify the database user and network access rules.

### CORS or cookie login failure

- Ensure `CLIENT_URL` exactly matches the frontend origin, such as `http://localhost:3000`.
- Ensure `NEXT_PUBLIC_API_URL` includes `/api`.
- Restart both servers after changing environment variables.
- Use the frontend and backend origins consistently when testing authentication.

### Frontend cannot reach the API

- Confirm the backend is running at port `8000`.
- Open `http://localhost:8000/api/health`.
- Confirm `client/.env.local` is in the frontend directory.

### Port is already in use

Change `PORT` in `server/.env` and update `NEXT_PUBLIC_API_URL` in `client/.env.local` to use the same port.