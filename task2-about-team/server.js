/* ==========================================================
   Hasnain Karimain Academy — About Page + Team Management
   Node.js + Express backend with JSON file storage.
   No native dependencies — works on any Node version (18+).
   ========================================================== */

const path     = require("path");
const fs       = require("fs");
const express  = require("express");
const multer   = require("multer");

const app  = express();
const PORT = process.env.PORT || 3000;

// ---------- Setup folders ----------
const DATA_DIR    = path.join(__dirname, "data");
const UPLOAD_DIR  = path.join(__dirname, "public", "uploads");
const PUBLIC_DIR  = path.join(__dirname, "public");
const DB_FILE     = path.join(DATA_DIR, "team.json");

fs.mkdirSync(DATA_DIR,   { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ---------- "Database" — JSON file storage ----------
const SEED_MEMBERS = [
  {
    name: "Hasnain Karimain",
    role: "Founder & CEO",
    bio:  "Founder of Hasnain Karimain Educational Academy. Software engineer turned educator, passionate about training the next generation of Pakistani developers.",
    image: "https://i.pravatar.cc/400?img=12",
    linkedin: "https://linkedin.com/",
    github:   "https://github.com/"
  },
  {
    name: "Ayesha Khan",
    role: "Lead Developer",
    bio:  "Full-stack engineer with 6+ years building production systems in Node.js and React. Mentors students through real-world projects.",
    image: "https://i.pravatar.cc/400?img=47",
    linkedin: "https://linkedin.com/",
    github:   "https://github.com/"
  },
  {
    name: "Bilal Ahmed",
    role: "UI/UX Designer",
    bio:  "Designer focused on accessible, opinionated interfaces. Believes good design starts with respect for the user's time.",
    image: "https://i.pravatar.cc/400?img=33",
    linkedin: "https://linkedin.com/",
    github:   "https://github.com/"
  },
  {
    name: "Sana Malik",
    role: "AI Engineer",
    bio:  "Works on applied ML — recommendation systems, computer vision, and the rare model that actually ships to users.",
    image: "https://i.pravatar.cc/400?img=45",
    linkedin: "https://linkedin.com/",
    github:   "https://github.com/"
  },
  {
    name: "Usman Tariq",
    role: "Project Manager",
    bio:  "Keeps the trains running. Ten years of shipping software at agencies and product companies across Lahore and Dubai.",
    image: "https://i.pravatar.cc/400?img=68",
    linkedin: "https://linkedin.com/",
    github:   "https://github.com/"
  },
  {
    name: "Fatima Raza",
    role: "Frontend Developer",
    bio:  "React, Tailwind, and a soft spot for typography. Co-leads our weekly frontend bootcamp for interns.",
    image: "https://i.pravatar.cc/400?img=49",
    linkedin: "https://linkedin.com/",
    github:   "https://github.com/"
  }
];

// Load DB into memory; create with seed if missing
let dbState = { nextId: 1, members: [] };

function loadDb() {
  if (!fs.existsSync(DB_FILE)) {
    dbState.members = SEED_MEMBERS.map((m) => ({
      id: dbState.nextId++,
      ...m,
      created_at: new Date().toISOString()
    }));
    saveDb();
    console.log("✓ Seeded database with 6 sample team members.");
  } else {
    try {
      const raw  = fs.readFileSync(DB_FILE, "utf8");
      const json = JSON.parse(raw);
      dbState = json;
      console.log(`✓ Loaded ${dbState.members.length} members from data/team.json`);
    } catch (err) {
      console.error("Error reading data/team.json — starting fresh.", err);
      dbState = { nextId: 1, members: [] };
      dbState.members = SEED_MEMBERS.map((m) => ({
        id: dbState.nextId++, ...m, created_at: new Date().toISOString()
      }));
      saveDb();
    }
  }
}

function saveDb() {
  fs.writeFileSync(DB_FILE, JSON.stringify(dbState, null, 2), "utf8");
}

loadDb();

// ---------- Middleware ----------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(PUBLIC_DIR));

// Multer — image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, "_");
    cb(null, Date.now() + "-" + safe);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 4 * 1024 * 1024 }, // 4 MB
  fileFilter: (req, file, cb) => {
    if (/^image\/(jpeg|png|gif|webp)$/.test(file.mimetype)) cb(null, true);
    else cb(new Error("Only JPG/PNG/GIF/WEBP images are allowed."));
  }
});

function getImagePath(file, providedUrl) {
  if (file)        return `/uploads/${file.filename}`;
  if (providedUrl) return providedUrl.trim();
  return "https://i.pravatar.cc/400";
}

// ---------- API ROUTES ----------

// GET all (with optional ?search=&role=)
app.get("/api/members", (req, res) => {
  const { search = "", role = "" } = req.query;
  let list = dbState.members.slice();

  if (search) {
    const q = search.toLowerCase();
    list = list.filter((m) => m.name.toLowerCase().includes(q));
  }
  if (role && role !== "all") {
    list = list.filter((m) => m.role === role);
  }
  list.sort((a, b) => a.id - b.id);
  res.json(list);
});

// GET unique roles
app.get("/api/roles", (req, res) => {
  const roles = [...new Set(dbState.members.map((m) => m.role))].sort();
  res.json(roles);
});

// GET one
app.get("/api/members/:id", (req, res) => {
  const id  = Number(req.params.id);
  const row = dbState.members.find((m) => m.id === id);
  if (!row) return res.status(404).json({ error: "Not found" });
  res.json(row);
});

// POST create
app.post("/api/members", upload.single("imageFile"), (req, res) => {
  try {
    const { name, role, bio, imageUrl = "", linkedin = "", github = "" } = req.body;
    if (!name || !role || !bio) {
      return res.status(400).json({ error: "name, role and bio are required" });
    }
    const member = {
      id: dbState.nextId++,
      name: String(name).trim(),
      role: String(role).trim(),
      bio:  String(bio).trim(),
      image: getImagePath(req.file, imageUrl),
      linkedin: String(linkedin).trim(),
      github:   String(github).trim(),
      created_at: new Date().toISOString()
    };
    dbState.members.push(member);
    saveDb();
    res.status(201).json(member);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update
app.put("/api/members/:id", upload.single("imageFile"), (req, res) => {
  try {
    const id  = Number(req.params.id);
    const idx = dbState.members.findIndex((m) => m.id === id);
    if (idx < 0) return res.status(404).json({ error: "Not found" });

    const existing = dbState.members[idx];
    const {
      name     = existing.name,
      role     = existing.role,
      bio      = existing.bio,
      imageUrl = "",
      linkedin = existing.linkedin,
      github   = existing.github
    } = req.body;

    let image = existing.image;
    if (req.file)      image = `/uploads/${req.file.filename}`;
    else if (imageUrl) image = imageUrl.trim();

    const updated = {
      ...existing,
      name: String(name).trim(),
      role: String(role).trim(),
      bio:  String(bio).trim(),
      image,
      linkedin: String(linkedin).trim(),
      github:   String(github).trim()
    };
    dbState.members[idx] = updated;
    saveDb();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE
app.delete("/api/members/:id", (req, res) => {
  const id  = Number(req.params.id);
  const idx = dbState.members.findIndex((m) => m.id === id);
  if (idx < 0) return res.status(404).json({ error: "Not found" });
  dbState.members.splice(idx, 1);
  saveDb();
  res.json({ success: true });
});

// Multer / generic error handler
app.use((err, req, res, next) => {
  if (err) return res.status(400).json({ error: err.message });
  next();
});

// ---------- Start ----------
app.listen(PORT, () => {
  console.log(`\n✓ Hasnain Karimain Academy — About + Team server`);
  console.log(`  Public site:  http://localhost:${PORT}/`);
  console.log(`  Admin panel:  http://localhost:${PORT}/admin.html\n`);
});
