# BTreky 🏔️

A full-stack **Trek Booking Web Application** for discovering, booking, and managing trekking expeditions across India. BTreky combines a modern React frontend with a Node.js/Express backend, MongoDB database, and AI-powered features via the Groq LLM API.

---

## Table of Contents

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
- [Screenshots](#screenshots)

---

## Features

- **Trek Discovery** — Browse a curated catalog of treks with filters for destination, date, and price range
- **Detailed Trek Pages** — View full trek info: difficulty, duration, altitude, season, highlights, and Google Maps location
- **User Authentication** — Register and login with secure JWT-based auth (7-day token expiry)
- **Trek Booking** — Book treks with custom date and group size; auto-calculated total amount
- **My Bookings** — View all past and upcoming bookings; cancel bookings
- **Reviews & Ratings** — Leave 1–5 star ratings and written reviews; one review per user per trek
- **AI Trek Recommender** — 4-step questionnaire (fitness, budget, duration, region) → Groq AI suggests the best matching trek
- **AI Packing List Generator** — Automatically generates a detailed packing checklist based on trek difficulty, altitude, duration, and season
- **Email Reminders** — Automated reminder emails sent 2 days and 12 hours before each booked trek
- **Admin Dashboard** — Full CRUD for treks, platform statistics, and recent activity overview
- **Role-Based Access** — Separate user and admin roles with protected routes and middleware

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
| Groq SDK | 1.2.1 | AI API (LLaMA 3.1 8B) |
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
├── public/
│   └── index.html                  # HTML entry point
├── src/                            # React frontend
│   ├── index.js                    # React DOM render
│   ├── App.js                      # Main app + routing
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
│   │   └── AuthContext.jsx         # Auth state (user, token, login/logout)
│   └── data/
│       ├── images.js               # Image key mappings
│       └── treks.js                # Static trek data
├── server/                         # Express backend
│   ├── index.js                    # Server entry point (port 5000)
│   ├── .env                        # Environment variables (not committed)
│   ├── .gitignore
│   ├── middleware/
│   │   ├── auth.js                 # JWT verification
│   │   └── adminAuth.js            # Admin role check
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
│   ├── services/
│   │   └── reminderService.js      # Cron-based email reminders
│   ├── seed.js                     # Seed trek data
│   └── seedAdmin.js                # Seed admin user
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

6. (Optional) Create an admin user:
   ```bash
   node seedAdmin.js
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
```

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key used to sign JWT tokens |
| `PORT` | Port for the Express server (default: 5000) |
| `GROQ_API_KEY` | API key from [console.groq.com](https://console.groq.com) |
| `EMAIL_USER` | Gmail address used to send reminder emails |
| `EMAIL_PASS` | Gmail App Password (not your regular password) |

> **Note:** Never commit your `.env` file. It is already listed in `server/.gitignore`.

---

## API Endpoints

### Auth — `/api/auth`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Login and receive JWT | No |

### Treks — `/api/treks`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/treks` | List all treks (supports filters) | No |
| GET | `/api/treks/:id` | Get single trek details | No |

### Bookings — `/api/bookings`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/bookings` | Create a new booking | Yes |
| GET | `/api/bookings/my` | Get logged-in user's bookings | Yes |
| PATCH | `/api/bookings/:id/cancel` | Cancel a booking | Yes |

### Reviews — `/api/reviews`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/reviews/:trekId` | Get reviews for a trek | No |
| POST | `/api/reviews` | Post a review | Yes |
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
| POST | `/api/ai/recommend` | Get AI trek recommendation | No |
| POST | `/api/ai/packing-list` | Generate AI packing list | No |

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
| `/auth` | `Auth` | Login and registration |

---

## AI Features

BTreky uses the **Groq API** (LLaMA 3.1 8B Instant model) to power two AI features:

### Trek Recommender
A 4-step questionnaire collects:
1. Fitness level (beginner / intermediate / advanced)
2. Budget range (₹ per person)
3. Trip duration (days)
4. Preferred region (Himachal, Uttarakhand, Kashmir, etc.)

The responses are sent to Groq AI, which analyzes all available treks and returns the best match with a personalized explanation.

### Packing List Generator
Triggered from a trek detail page. AI generates a comprehensive, categorized packing checklist tailored to the specific trek's:
- Difficulty level
- Maximum altitude
- Duration
- Best season

---

## Email Reminders

A `node-cron` job runs every hour to check for upcoming bookings and sends HTML reminder emails via Gmail (Nodemailer):

- **2 days before** the trek — preparation checklist and trek overview
- **12 hours before** the trek — final reminder with essential gear checklist

Reminders are sent only once per event (`reminderSent2Days` and `reminderSentFinal` flags on the Booking model).

---

## Admin Panel

Access the admin dashboard at `/admin` (requires an account with `role: "admin"`).

**Admin capabilities:**
- View platform stats: total treks, total users, total bookings, recent bookings
- Create new treks with full details (title, location, difficulty, fees, duration, altitude, description, highlights, season)
- Edit existing trek details
- Delete treks

To create an admin user, run:
```bash
cd server && node seedAdmin.js
```

---

## Database Seeding

To populate the database with sample trek data:

```bash
cd server
npm run seed
```

This runs `seed.js` which inserts a set of pre-configured Indian treks into MongoDB.

---

## Screenshots

> Add screenshots here after deploying or running locally.

| Page | Preview |
|---|---|
| Home | *(coming soon)* |
| Trek Detail | *(coming soon)* |
| AI Recommender | *(coming soon)* |
| Admin Dashboard | *(coming soon)* |

---

## License

This project is open source and available under the [MIT License](LICENSE).
