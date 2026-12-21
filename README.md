# Steppe Frame Studio — Film Production & Post-Production Platform

Steppe Frame Studio is a full-stack web application for an Almaty-based commercial, documentary, and narrative film production and post-production studio. Built for **CSS 2001 (Fundamentals of Web Technologies)** using semantic HTML5, pure Flexbox CSS, vanilla JavaScript, **Node.js + Express**, and **PostgreSQL**, the platform lets brands, agencies, and film directors browse live studio crew and post-production packages from PostgreSQL, filter and sort rates, calculate production budgets, explore behind-the-scenes case studies, and submit validated shoot briefs, while an internal Producer Admin Panel lets studio producers review client submissions and add or delete service cards in real time.

---

## Team and Who Did What

Each of the 5 team members owns **1 public HTML page** (with 2 Flexbox sections), **2 Midterm 2 JavaScript features**, **1 Express + PostgreSQL API route**, and **1 Final Assessment database or frontend integration module**:

| Member | Public Page & Flexbox Layouts | Midterm 2 JS Features | Final Server, Database & Frontend Work |
|---|---|---|---|
| **Nurasyl** | `public/index.html` — Split Hero + 4-Stage Production Pipeline | **R1** Burger Menu (`public/js/common.js`) + Premiere Countdown Timer (`public/js/home.js`) | Express app & middleware setup (`server.js`), PostgreSQL pool (`db.js`), `DELETE /api/services/:id` route, and Admin Delete handler (`public/js/admin.js`) |
| **Sergey** | `public/services.html` — Filterable Catalog Cards + Camera Specs Table | **R3** Dynamic Cards with Search & Filter + Multi-Mode Sort (`public/js/services.js`) | `GET /api/services` route with optional `?category=` SQL filter (`server.js`), `database/seed.sql` (10 services + 3 bookings), and `fetch("/api/services")` with loading & retry states (`public/js/services.js`) |
| **Lev** | `public/portfolio.html` — BTS Cinema Slider + Zigzag Case Studies | BTS Image Slider + Case-Study Modal Window (`public/js/portfolio.js`) | `database/schema.sql` (`services` and `bookings` tables with constraints) and `POST /api/services` route with server-side `400` validation (`server.js`) |
| **Aliya** | `public/pricing.html` — `3:2` Split Budget Dashboard + Narrow FAQ Column | Live Production Budget Calculator + Exclusive FAQ Accordion (`public/js/pricing.js`) | `GET /api/bookings` route (`server.js`) and Producer Admin Panel (`public/admin.html` + `public/js/admin.js` — submissions list & add-card form) |
| **Madi** | `public/booking.html` — `1:2` Producer Booking Desk + Bento Campus Mosaic | **R2** Remembered Dark/Light Theme (`public/js/common.js`) + **R4** Form Validation (`public/js/booking.js`) | `POST /api/bookings` route with server-side `400` validation (`server.js`) and `fetch("/api/bookings", { method: "POST" })` integration (`public/js/booking.js`) |

### Project Structure

```text
webproject/
├── server.js               # Express server, static hosting, and 5 JSON API routes
├── db.js                   # PostgreSQL connection pool reading credentials from .env
├── package.json            # Dependencies (express, pg, dotenv) and start/dev scripts
├── .env.example            # Safe template for environment variables (no real password)
├── .gitignore              # Excludes node_modules/, .env, and .DS_Store
├── database/
│   ├── schema.sql          # Drops and creates the services and bookings tables
│   └── seed.sql            # Inserts 10 real studio services and 3 sample bookings
└── public/
    ├── index.html          # Home page (Nurasyl)
    ├── services.html       # Services catalog loaded from PostgreSQL (Sergey)
    ├── portfolio.html      # BTS slider & case studies (Lev)
    ├── pricing.html        # Live budget calculator & FAQ (Aliya)
    ├── booking.html        # Client shoot brief form saved to PostgreSQL (Madi)
    ├── admin.html          # Internal Producer Admin Panel (not in public menu — Aliya)
    ├── css/
    │   └── styles.css      # Pure Flexbox design system, light/dark themes, responsive rules
    ├── js/
    │   ├── common.js       # Burger menu (R1) + Dark/Light theme in localStorage (R2)
    │   ├── home.js         # Live premiere countdown timer
    │   ├── services.js     # async/await fetch("/api/services"), search, filter, and sort
    │   ├── portfolio.js    # BTS image slider + accessible case-study modal
    │   ├── pricing.js      # Live production budget calculator + FAQ accordion
    │   ├── booking.js      # Client validation + async/await POST /api/bookings
    │   └── admin.js        # Admin submissions list, POST new card, DELETE card
    └── images/             # 17 custom SVG cinema & studio illustrations
```

---

## Fixes (Part 1 — Midterm 1 & Midterm 2 Feedback)

| Feedback (what was wrong) | What we changed | File(s) |
|---|---|---|
| No mistakes in the Midterm feedback | No mistakes in the Midterm feedback | — |

---

## How to Run on a New Computer (Step by Step)

### Prerequisites
- **Node.js** v20 or newer (`node -v` and `npm -v`)
- **PostgreSQL** v14 or newer running locally (`psql --version`)

### 1. Clone the repository and open the folder

```bash
git clone <your-repository-url>
cd webproject
```

### 2. Create and seed the PostgreSQL database

Replace `postgres` with your local PostgreSQL username if needed (for example, your macOS username when using `Postgres.app`):

```bash
psql -h localhost -p 5432 -U postgres -d postgres -c "CREATE DATABASE steppe_frame_db;"
psql -h localhost -p 5432 -U postgres -d steppe_frame_db -f database/schema.sql
psql -h localhost -p 5432 -U postgres -d steppe_frame_db -f database/seed.sql
```

### 3. Configure environment variables

Copy `.env.example` to `.env` and fill in your local PostgreSQL credentials:

```bash
cp .env.example .env
```

Example `.env`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password_here
DB_NAME=steppe_frame_db
```

*(Leave `DB_PASSWORD=` empty if your local PostgreSQL user uses passwordless local trust authentication.)*

### 4. Install packages and start the server

```bash
npm install
npm run dev
```

*(You can also run `npm start` for standard execution without file watching.)*

### 5. Open the application in your browser

- **Public website:** http://localhost:3000
- **Producer Admin Panel** *(not linked in the public navigation)*: http://localhost:3000/admin.html

---

## API Routes

All 5 API endpoints communicate in JSON, validate visitor input on the server, and execute parameterized SQL queries (`$1, $2, ...`) against PostgreSQL:

| Method | Route | What it does | Status Codes & Response | Owner |
|---|---|---|---|---|
| `GET` | `/api/services` | Returns all studio service cards ordered by `id` (supports optional `?category=production\|post\|sound` query filter) | `200` + JSON array of service objects (`500` on DB error) | Sergey |
| `POST` | `/api/services` | Validates and inserts a new service card from the Producer Admin Panel | `201` + created service object / `400` `{ "error": "..." }` if a field is missing or invalid | Lev |
| `DELETE` | `/api/services/:id` | Deletes a service card by numeric `id` from the Producer Admin Panel | `204` (no body) when deleted / `404` `{ "error": "Service not found." }` if `id` does not exist | Nurasyl |
| `POST` | `/api/bookings` | Validates and saves a visitor shoot brief submitted from `booking.html` | `201` + saved booking object / `400` `{ "error": "..." }` if validation fails | Madi |
| `GET` | `/api/bookings` | Returns all visitor project brief submissions newest-first for the Producer Admin Panel | `200` + JSON array of booking objects (`500` on DB error) | Aliya |

---

## Database Tables and Their Fields

Defined in `database/schema.sql` and populated with 10 real studio services and 3 sample client bookings in `database/seed.sql`.

### 1. `services` (Studio Crew & Post-Production Cards)

| Column | Type | Constraints / Rules | Purpose |
|---|---|---|---|
| `id` | `SERIAL` | `PRIMARY KEY` | Auto-incrementing unique identifier for each service card |
| `name` | `VARCHAR(120)` | `NOT NULL` | Display title of the production crew or finishing suite |
| `category` | `VARCHAR(30)` | `NOT NULL CHECK (category IN ('production', 'post', 'sound'))` | Machine category key used for filtering |
| `category_label` | `VARCHAR(50)` | `NOT NULL` | Human-readable badge text (`Production`, `Post-Production`, `Sound & Mastering`) |
| `price` | `INTEGER` | `NOT NULL CHECK (price > 0)` | Rate in KZT (must be a positive whole number) |
| `turnaround` | `VARCHAR(60)` | `NOT NULL` | Billing unit or delivery duration (e.g., `Per shoot day`, `2–4 days`) |
| `image` | `VARCHAR(200)` | `NOT NULL DEFAULT 'images/service-commercial.svg'` | Relative path to the SVG illustration inside `public/images/` |
| `alt` | `VARCHAR(220)` | `NOT NULL DEFAULT 'Studio service illustration'` | Accessible `alt` description for the card image |
| `description` | `TEXT` | `NOT NULL` | Full summary of crew, equipment, and deliverables |

### 2. `bookings` (Visitor Shoot Brief Submissions)

| Column | Type | Constraints / Rules | Purpose |
|---|---|---|---|
| `id` | `SERIAL` | `PRIMARY KEY` | Auto-incrementing unique booking reference number |
| `client_name` | `VARCHAR(100)` | `NOT NULL` | Name of the client, producer, or agency contact |
| `client_email` | `VARCHAR(120)` | `NOT NULL` | Contact email address for sending the call-sheet estimate |
| `shoot_date` | `DATE` | `NOT NULL` | Preferred start or shoot date (`YYYY-MM-DD`) |
| `crew_size` | `INTEGER` | `NOT NULL CHECK (crew_size >= 1 AND crew_size <= 30)` | Estimated on-set crew and cast headcount (`1` to `30`) |
| `department` | `VARCHAR(80)` | `NOT NULL` | Selected primary studio department or service package |
| `project_notes` | `TEXT` | `NOT NULL` | Project concept, shoot locations, deliverables, and timeline (`15–300` chars) |
| `created_at` | `TIMESTAMP` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Automatic server timestamp recording when the brief was saved |
