-- Enforces NOT NULL and CHECK constraints on services and bookings tables
-- Steppe Frame Studio — PostgreSQL Schema (Owner: Lev)
-- Rebuilds both tables from scratch

DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS services;

-- Table 1: Studio production & post-production service cards
CREATE TABLE services (
  id             SERIAL PRIMARY KEY,
  name           VARCHAR(120) NOT NULL,
  category       VARCHAR(30)  NOT NULL CHECK (category IN ('production', 'post', 'sound')),
  category_label VARCHAR(50)  NOT NULL,
  price          INTEGER      NOT NULL CHECK (price > 0),
  turnaround     VARCHAR(60)  NOT NULL,
  image          VARCHAR(200) NOT NULL DEFAULT 'images/service-commercial.svg',
  alt            VARCHAR(220) NOT NULL DEFAULT 'Studio service illustration',
  description    TEXT         NOT NULL
);

-- Table 2: Visitor project brief submissions from booking.html
CREATE TABLE bookings (
  id            SERIAL PRIMARY KEY,
  client_name   VARCHAR(100) NOT NULL,
  client_email  VARCHAR(120) NOT NULL,
  shoot_date    DATE         NOT NULL,
  crew_size     INTEGER      NOT NULL CHECK (crew_size >= 1 AND crew_size <= 30),
  department    VARCHAR(80)  NOT NULL,
  project_notes TEXT         NOT NULL,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);
