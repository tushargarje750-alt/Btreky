# BTreky 🏔️

A full-stack **Trek Booking Web Application** for discovering, booking, and managing trekking expeditions across India. BTreky combines a modern React frontend with a Node.js/Express backend, MongoDB database, and AI-powered features via the Groq LLM API.

**[Try the live demo →](https://tushargarje750-alt.github.io/Btreky/)** The real app running entirely in your browser. Sign in with the demo accounts shown on the login form, book a trek, leave a review, ask the AI recommender, or open the admin dashboard. See [Live Demo](#live-demo) for how it works.

---

## Table of Contents

- [Live Demo](#live-demo)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Pages & Routes](#pages--routes)
- [AI Features](#ai-features)
- [Email Reminders](#email-reminders)
- [Admin Panel](#admin-panel)
- [Database Seeding](#database-seeding)
- [Tests](#tests)
- [Deployment](#deployment)
- [Screenshots](#screenshots)

---

## Live Demo

**https://tushargarje750-alt.github.io/Btreky/**

The demo is the same React app, built with `REACT_APP_DEMO=true` and published to GitHub Pages by [`.github/workflows/deploy-demo.yml`](.github/workflows/deploy-demo.yml) on every push to `master`. It needs no server, database, or API keys:

- **API calls are answered in the browser** by [`src/demo/demoApi.js`](src/demo/demoApi.js), which mirrors the real API's routes, validation rules, and responses. Accounts, bookings, reviews, and trek edits are saved in the visitor's `localStorage`; **Reset demo** in the bottom bar clears them.
- **Two demo accounts** are built in: a traveller (`demo@btreky.app` / `demo1234`) and an admin (`admin@btreky.app` / `admin1234`). They exist only in the visitor's browser.
- **AI answers were generated ahead of time with Groq**, using the same prompts and code as the live API: one recommendation for each of the 192 quiz answer combinations, and one packing list per trek.
- **Reminder emails can't be sent from a browser**, so My Bookings links to the two emails rendered for a sample booking.
- The demo uses hash URLs (`/#/trek/…`) because GitHub Pages can't send every path to `index.html`.

To run the demo locally:

```bash
npm run start:demo
```

To rebuild the demo's data after changing the treks, the recommender, or the prompts (needs `GROQ_API_KEY` in `server/.env`; AI results already in the files are reused, `--refresh` regenerates them all):

```bash
cd server
npm run demo:data
```

This writes `src/demo/data/*.json` and `public/demo-emails/*.html`. The demo goes live once GitHub Pages is set to deploy from **GitHub Actions** (repository **Settings → Pages → Source**).

---

## Features

- **Trek Discovery** — Browse a curated catalog of treks and filter by destination, price, and travel date (the date filter shows treks that are in season that month)
- **Detailed Trek Pages** — View full trek info: difficulty, duration, altitude, season, highlights, and Google Maps location
- **User Authentication** — Register and login with secure JWT-based auth (7-day token expiry)
- **Trek Booking** — Book treks with custom date and group size; auto-calculated total amount
- **My Bookings** — View all past and upcoming bookings; cancel upcoming bookings
- **Reviews & Ratings** — Leave 1–5 star ratings and written reviews on treks you have booked; one review per user per trek
- **AI Trek Recommender** — 4-step questionnaire (fitness, budget, duration, region) → the server ranks matching treks, then Groq AI picks one and explains why (signed-in users)
- **AI Packing List Generator** — Generates a detailed packing checklist based on trek difficulty, altitude, duration, and season (signed-in users)
- **Email Reminders** — Automated reminder emails sent 2 days and 12 hours before each booked trek
- **Admin Dashboard** — Full CRUD for treks, platform statistics, and recent activity overview
- **Role-Based Access** — Separate user and admin roles with protected routes and middleware
- **Abuse Protection** — Rate limits on login/sign-up and on the AI endpoints, input validation on every write

---

## Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 19.0.0 | UI framework |
| React Router DOM | 7.17.0 | Client-side routing |
| SASS | 1.86.0 | CSS preprocessing |
| React Icons | 5.5.0 | Icon library |
| React Scripts | 5.0.1 | Build tooling (CRA) |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Node.js | — | Runtime environment |
| Express | 4.18.2 | Web framework |
| Mongoose | 8.3.4 | MongoDB ODM |
| JSON Web Token | 9.0.2 | Authentication |
| bcryptjs | 2.4.3 | Password hashing |
| Groq SDK | 1.2.1 | AI API (gpt-oss-20b by default) |
| Nodemailer | 8.0.11 | Email service |
| node-cron | 4.2.1 | Scheduled tasks |
| dotenv | 16.4.5 | Environment config |
| nodemon | 3.1.0 | Dev auto-restart |

### Database
- **MongoDB Atlas** — Cloud-hosted NoSQL database

---

## Project Structure

```
btreky/
├── .github/workflows/
│   ├── ci.yml                      # Server tests + frontend builds on every push and PR
│   └── deploy-demo.yml             # Publishes the live demo to GitHub Pages
├── public/
│   ├── index.html                  # HTML entry point
│   └── demo-emails/                # Reminder email previews used by the demo
├── src/                            # React frontend
│   ├── index.js                    # React DOM render
│   ├── App.js                      # Main app + routing
│   ├── api.js                      # API base URL, fetch helper, date helpers
│   ├── app.css
│   ├── Assets/                     # Images and videos
│   ├── Components/
│   │   ├── BookingModal/           # Trek booking popup
│   │   ├── Footer/
│   │   ├── Home/                   # Landing/hero section
│   │   ├── Main/                   # Trek listing grid
│   │   ├── Navbar/
│   │   ├── PackingList/            # AI packing list display
│   │   └── ReviewSection/          # Ratings & reviews
│   ├── Pages/
│   │   ├── Admin/                  # Admin dashboard
│   │   ├── Auth/                   # Login & register
│   │   ├── MyBookings/             # User bookings
│   │   ├── Recommender/            # AI recommender
│   │   └── TrekDetail/             # Single trek page
│   ├── context/
│   │   └── AuthContext.jsx         # Auth state, login modal, authFetch (logs out on 401)
│   ├── data/
│   │   └── images.js               # Image key mappings
│   └── demo/                       # Demo build only
│       ├── demoApi.js              # In-browser stand-in for the API
│       ├── DemoBanner.jsx          # "Live demo" bar with Reset
│       ├── config.js               # Demo flag and demo accounts
│       └── data/                   # Treks, recommendations, packing lists (generated)
├── server/                         # Express backend
│   ├── index.js                    # Server entry point (port 5000)
│   ├── .env                        # Environment variables (not committed)
│   ├── .gitignore
│   ├── data/
│   │   └── treks.js                # Trek catalogue (used by the seed and the demo)
│   ├── middleware/
│   │   ├── auth.js                 # JWT verification
│   │   ├── adminAuth.js            # Admin role check
│   │   ├── rateLimit.js            # In-memory rate limiter
│   │   └── validateId.js           # 404 for malformed MongoDB ids
│   ├── models/
│   │   ├── User.js                 # User schema
│   │   ├── Trek.js                 # Trek schema
│   │   ├── Booking.js              # Booking schema
│   │   └── Review.js               # Review schema
│   ├── routes/
│   │   ├── auth.js                 # Register & login
│   │   ├── treks.js                # Trek listing & detail
│   │   ├── bookings.js             # Booking CRUD
│   │   ├── reviews.js              # Review CRUD
│   │   ├── admin.js                # Admin-only operations
│   │   └── ai.js                   # AI recommend & packing list
│   ├── scripts/
│   │   └── exportDemoData.js       # Builds the demo's data files (npm run demo:data)
│   ├── services/
│   │   ├── ai.js                   # Groq prompts shared by the API and the demo export
│   │   └── reminderService.js      # Cron-based email reminders
│   ├── utils/
│   │   ├── recommend.js            # Rule-based trek ranking for the recommender
│   │   ├── season.js               # Reads "October – March" style seasons
│   │   └── text.js                 # Regex escaping, string checks
│   ├── test/                       # Unit tests (node --test)
│   ├── seed.js                     # Seed trek data
│   ├── seedAdmin.js                # Create the admin user from .env
│   └── testReminder.js             # Send sample reminder emails
├── package.json                    # Frontend dependencies
└── README.md
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [npm](https://www.npmjs.com/) v9 or higher
- A [MongoDB Atlas](https://www.mongodb.com/atlas) account (free tier works)
- A [Groq API key](https://console.groq.com/) (free)
- A Gmail account with an [App Password](https://support.google.com/accounts/answer/185833) for email reminders

---

### Backend Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file (see [Environment Variables](#environment-variables)):
   ```bash
   cp .env.example .env
   ```

4. Fill in your credentials in `.env`.

5. (Optional) Seed the database with sample treks:
   ```bash
   npm run seed
   ```

6. (Optional) Create an admin user. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`, then run:
   ```bash
   npm run seed:admin
   ```

7. Start the development server:
   ```bash
   npm run dev
   ```
   The backend runs on **http://localhost:5000**

---

### Frontend Setup

1. From the project root, install dependencies:
   ```bash
   npm install
   ```

2. Start the React development server:
   ```bash
   npm start
   ```
   The frontend runs on **http://localhost:3000** and proxies API calls to the backend automatically.

---

## Environment Variables

Create a `.env` file inside the `server/` directory with the following keys:

```env
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000
GROQ_API_KEY=your_groq_api_key
EMAIL_USER=your_gmail_address
EMAIL_PASS=your_gmail_app_password
CLIENT_ORIGIN=http://localhost:3000
TRUST_PROXY=
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_admin_password
```

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key used to sign JWT tokens |
| `PORT` | Port for the Express server (default: 5000) |
| `GROQ_API_KEY` | API key from [console.groq.com](https://console.groq.com) (free tier available). Without it the recommender still works using rule-based matching; the packing list is unavailable |
| `GROQ_MODEL` | Optional Groq model (default `openai/gpt-oss-20b`). Change it if Groq retires the default |
| `EMAIL_USER` | Gmail address used to send reminder emails |
| `EMAIL_PASS` | Gmail App Password (not your regular password) |
| `CLIENT_ORIGIN` | Comma-separated frontend origins allowed by CORS (default: `http://localhost:3000`) |
| `TRUST_PROXY` | Set to `1` when the API runs behind a hosting proxy, so rate limits see real visitor IPs |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Admin account created by `npm run seed:admin` (password at least 10 characters) |

The frontend reads one optional variable, `REACT_APP_API_URL`, at build time (see [Deployment](#deployment)).

### Keeping secrets out of git

Real keys and passwords go only in `server/.env`, which git ignores. Two checks back this up:

- A **pre-commit hook** refuses commits that add a `.env` file, an API key, a database password, or a filled-in `GROQ_API_KEY`, `EMAIL_PASS`, `JWT_SECRET` or `ADMIN_PASSWORD`. Turn it on once per clone:
  ```bash
  git config core.hooksPath .githooks
  ```
- **CI** runs the same check ([`scripts/check-secrets.sh`](scripts/check-secrets.sh)) on every push and pull request.

If a key ever does get pushed, delete it at its provider (for Groq, console.groq.com/keys) and create a new one: removing it from git does not make it safe again.

> **Note:** Never commit your `.env` file. It is already listed in `server/.gitignore`.

---

## API Endpoints

### Auth — `/api/auth`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Login and receive JWT | No |

Login and register are limited to 20 attempts per IP every 15 minutes.

### Treks — `/api/treks`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/treks?query=&maxPrice=&month=` | List treks. `query` matches name or location, `maxPrice` is the highest fee, `month` (1–12) keeps treks in season that month | No |
| GET | `/api/treks/:id` | Get single trek details | No |

### Bookings — `/api/bookings`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/bookings` | Create a booking: `{ trekId, date: "YYYY-MM-DD", people: 1–20 }`. Past dates are rejected | Yes |
| GET | `/api/bookings/my` | Get logged-in user's bookings | Yes |
| DELETE | `/api/bookings/:id` | Cancel an upcoming booking (sets its status to `cancelled`) | Yes |

### Reviews — `/api/reviews`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/reviews/trek/:trekId` | Get reviews and the average rating for a trek | No |
| POST | `/api/reviews` | Post a review: `{ trekId, rating: 1–5, comment }`. Requires a confirmed booking for that trek | Yes |
| DELETE | `/api/reviews/:id` | Delete own review | Yes |

### Admin — `/api/admin`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/admin/stats` | Platform statistics | Admin |
| GET | `/api/admin/treks` | List all treks (admin view) | Admin |
| POST | `/api/admin/treks` | Create a new trek | Admin |
| PUT | `/api/admin/treks/:id` | Update a trek | Admin |
| DELETE | `/api/admin/treks/:id` | Delete a trek | Admin |

### AI — `/api/ai`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/ai/recommend` | Get a trek recommendation: `{ fitnessLevel, budget, duration, region }` using the quiz's answer labels | Yes |
| POST | `/api/ai/packing-list` | Generate a packing list: `{ trekId }` | Yes |

Each signed-in user can make 10 AI requests every 10 minutes.

### Health
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Server health check |

---

## Pages & Routes

| Frontend Route | Component | Description |
|---|---|---|
| `/` | `Home` + `Main` | Landing page with hero section and trek listing |
| `/trek/:id` | `TrekDetail` | Full trek detail with booking option |
| `/my-bookings` | `MyBookings` | View and manage your bookings |
| `/recommend` | `TrekRecommender` | AI-powered trek recommendation |
| `/admin` | `AdminDashboard` | Admin-only management panel |

Login and sign-up open as a pop-up (`Auth`) from the navbar, or whenever an action needs you to be signed in.

---

## AI Features

BTreky uses the **Groq API** to power two AI features. The default model is `openai/gpt-oss-20b`; set `GROQ_MODEL` in `server/.env` to use another one from your Groq account's model list. Groq's free tier is enough for development and for generating the demo's data.

### Trek Recommender
A 4-step questionnaire collects:
1. Fitness level (beginner / intermediate / advanced)
2. Budget range (₹ per person)
3. Trip duration (days)
4. Preferred region (Maharashtra, Himalayas, Kashmir, or any)

The server scores every trek against the answers (difficulty and budget count most, then duration, then region) and sends the top five to Groq AI, which picks one and writes a personalized explanation. If the AI is unavailable or returns a trek that isn't on the list, the top-scoring trek is shown with a plain explanation instead.

Both AI features use Groq's structured outputs, so every answer has the fields the app needs (a numbered pick and an explanation, or all five packing-list sections). If Groq rejects an incomplete answer, the request is retried up to three times.

### Packing List Generator
Triggered from a trek detail page (signed-in users). The server looks the trek up by id, then AI generates a comprehensive, categorized packing checklist tailored to the specific trek's:
- Difficulty level
- Maximum altitude
- Duration
- Best season

---

## Email Reminders

A `node-cron` job runs every hour to check for upcoming bookings and sends HTML reminder emails via Gmail (Nodemailer):

- **2 days before** the trek — preparation checklist and trek overview
- **12 hours before** the trek — final reminder with essential gear checklist

Reminders are sent only once per event (`reminders.twoDaysSent` and `reminders.sameDaySent` flags on the Booking model). If one email fails, the rest of the batch still goes out, and the failed one is retried the next hour while the booking is still inside its window.

To send yourself both sample emails right away:
```bash
cd server && node testReminder.js you@example.com
```

---

## Admin Panel

Access the admin dashboard at `/admin` (requires an account with `role: "admin"`).

**Admin capabilities:**
- View platform stats: total treks, total users, total bookings, recent bookings
- Create new treks with full details (title, location, difficulty, fees, duration, altitude, description, highlights, season, map coordinates)
- Edit existing trek details
- Delete treks

To create an admin user, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`, then run:
```bash
cd server && npm run seed:admin
```
If an account with that email already exists, it is promoted to admin and its password is left unchanged.

---

## Database Seeding

To populate the database with sample trek data:

```bash
cd server
npm run seed
```

This runs `seed.js`, which adds 24 Indian treks to MongoDB. Treks are matched by name, so running it again updates them in place: existing bookings and reviews keep their trek, and treks added from the admin panel are left alone.

---

## Tests

The server has unit tests for the search, season, recommender, rate-limit, and id-validation helpers. They use Node's built-in test runner, so there is nothing extra to install:

```bash
cd server
npm test
```

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs these tests on Node 20 and 22 and builds both the app and the demo with `CI=true` (lint warnings fail the build) on every push and pull request.

---

## Deployment

The [live demo](#live-demo) needs no hosting beyond GitHub Pages. To run the full app with a real database, AI, and emails, one common setup is the frontend on Vercel or Netlify and the API on Render or Railway, with MongoDB Atlas.

**API**
- Root directory: `server`, start command: `npm start`
- Set the variables from [Environment Variables](#environment-variables), with `CLIENT_ORIGIN` set to your frontend URL (for example `https://btreky.vercel.app`) and `TRUST_PROXY=1`
- In MongoDB Atlas, allow connections from your API host

**Frontend**
- Build command: `npm run build`, output directory: `build`
- Set `REACT_APP_API_URL` to your API URL (for example `https://btreky-api.onrender.com`)
- Add a rewrite from `/*` to `/index.html` so routes like `/trek/:id` work on refresh

---

## Screenshots

From the [live demo](https://tushargarje750-alt.github.io/Btreky/).

| Home and search | AI packing list |
|---|---|
| ![Home page with destination search, travel date and price filters](docs/screenshots/home.jpg) | ![AI packing list for Roopkund Trek with five categories and a progress bar](docs/screenshots/packing-list.jpg) |
| **AI trek recommender** | **Admin dashboard** |
| ![AI recommender suggesting Kedarkantha Trek with a personalised explanation](docs/screenshots/recommender.jpg) | ![Admin dashboard with platform stats and recent bookings](docs/screenshots/admin.jpg) |

---

## License

This project is open source and available under the [MIT License](LICENSE).
