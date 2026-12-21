const path = require("path");
const express = require("express");
const pool = require("./db");

// Express server setup & static middleware (Owner: Nurasyl)
const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const CATEGORY_LABELS = {
  production: "Production",
  post: "Post-Production",
  sound: "Sound & Mastering"
};

function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Route 1: GET /api/services — return all service cards, optional ?category= filter (Owner: Sergey)
app.get("/api/services", async (req, res) => {
  try {
    const category = req.query.category;

    if (category) {
      const filtered = await pool.query(
        "SELECT id, name, category, category_label, price, turnaround, image, alt, description FROM services WHERE category = $1 ORDER BY id ASC",
        [category]
      );
      return res.json(filtered.rows);
    }

    const result = await pool.query(
      "SELECT id, name, category, category_label, price, turnaround, image, alt, description FROM services ORDER BY id ASC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("GET /api/services failed:", err);
    res.status(500).json({ error: "Could not load services from the database." });
  }
});

// Route 2: POST /api/services — validate and add a new service card from admin (Owner: Lev)
app.post("/api/services", async (req, res) => {
  const { name, category, price, turnaround, image, description } = req.body || {};

  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanCategory = typeof category === "string" ? category.trim() : "";
  const cleanTurnaround = typeof turnaround === "string" ? turnaround.trim() : "";
  const cleanDesc = typeof description === "string" ? description.trim() : "";
  const numericPrice = Number(price);

  if (cleanName.length < 3) {
    return res.status(400).json({ error: "Service name must be at least 3 characters." });
  }
  if (!Object.prototype.hasOwnProperty.call(CATEGORY_LABELS, cleanCategory)) {
    return res.status(400).json({ error: "Choose a valid category (production, post, or sound)." });
  }
  if (!Number.isInteger(numericPrice) || numericPrice <= 0) {
    return res.status(400).json({ error: "Price must be a positive whole number." });
  }
  if (cleanTurnaround.length < 2) {
    return res.status(400).json({ error: "Turnaround time is required." });
  }
  if (cleanDesc.length < 10) {
    return res.status(400).json({ error: "Description must be at least 10 characters." });
  }

  const categoryLabel = CATEGORY_LABELS[cleanCategory];
  const cleanImage =
    typeof image === "string" && image.trim().startsWith("images/")
      ? image.trim()
      : "images/service-commercial.svg";
  const generatedAlt = `${cleanName} — ${categoryLabel} service illustration`;

  try {
    const result = await pool.query(
      `INSERT INTO services (name, category, category_label, price, turnaround, image, alt, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, name, category, category_label, price, turnaround, image, alt, description`,
      [cleanName, cleanCategory, categoryLabel, numericPrice, cleanTurnaround, cleanImage, generatedAlt, cleanDesc]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("POST /api/services failed:", err);
    res.status(500).json({ error: "Could not save the new service." });
  }
});

// Route 3: DELETE /api/services/:id — delete a service card by id (Owner: Nurasyl)
app.delete("/api/services/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(404).json({ error: "Service not found." });
  }

  try {
    const result = await pool.query(
      "DELETE FROM services WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Service not found." });
    }

    res.status(204).end();
  } catch (err) {
    console.error("DELETE /api/services/:id failed:", err);
    res.status(500).json({ error: "Could not delete the service." });
  }
});

// Route 4: POST /api/bookings — validate and save visitor project brief (Owner: Madi)
app.post("/api/bookings", async (req, res) => {
  const { clientName, clientEmail, shootDate, crewSize, department, projectNotes } = req.body || {};

  const cleanName = typeof clientName === "string" ? clientName.trim() : "";
  const cleanEmail = typeof clientEmail === "string" ? clientEmail.trim() : "";
  const cleanDate = typeof shootDate === "string" ? shootDate.trim() : "";
  const cleanDept = typeof department === "string" ? department.trim() : "";
  const cleanNotes = typeof projectNotes === "string" ? projectNotes.trim() : "";
  const numericCrew = Number(crewSize);
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

  if (cleanName.length < 2) {
    return res.status(400).json({ error: "Name is required (at least 2 characters)." });
  }
  if (!emailPattern.test(cleanEmail)) {
    return res.status(400).json({ error: "Enter a valid email like name@mail.kz." });
  }
  if (!isoDatePattern.test(cleanDate) || cleanDate < getTodayIsoDate()) {
    return res.status(400).json({ error: "Choose a shoot date from today on." });
  }
  if (!Number.isInteger(numericCrew) || numericCrew < 1 || numericCrew > 30) {
    return res.status(400).json({ error: "Crew size must be a whole number from 1 to 30." });
  }
  if (cleanDept === "") {
    return res.status(400).json({ error: "Please select a primary department." });
  }
  if (cleanNotes.length < 15 || cleanNotes.length > 300) {
    return res.status(400).json({ error: "Project notes must be between 15 and 300 characters." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO bookings (client_name, client_email, shoot_date, crew_size, department, project_notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, client_name, client_email, TO_CHAR(shoot_date, 'YYYY-MM-DD') AS shoot_date,
                 crew_size, department, project_notes, created_at`,
      [cleanName, cleanEmail, cleanDate, numericCrew, cleanDept, cleanNotes]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("POST /api/bookings failed:", err);
    res.status(500).json({ error: "Could not save your booking brief." });
  }
});

// Route 5: GET /api/bookings — list all visitor submissions for admin page (Owner: Aliya)
app.get("/api/bookings", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, client_name, client_email, TO_CHAR(shoot_date, 'YYYY-MM-DD') AS shoot_date,
              crew_size, department, project_notes, created_at
       FROM bookings
       ORDER BY created_at DESC, id DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error("GET /api/bookings failed:", err);
    res.status(500).json({ error: "Could not load bookings from the database." });
  }
});

// Return JSON 404 for unknown API endpoints
app.use("/api", (req, res) => {
  res.status(404).json({ error: "API route not found." });
});

app.listen(PORT, () => {
  console.log(`Steppe Frame Studio server running at http://localhost:${PORT}`);
});
