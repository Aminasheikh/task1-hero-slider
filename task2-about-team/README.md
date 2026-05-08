# Task 2 — Dynamic About Page with Team Management System

A full-stack **About page** for **Hasnain Karimain Educational Academy** with company info, a dynamic team grid, and a working admin panel for adding/editing/deleting team members.

> Built as part of the Web Development Internship Program at Hasnain Karimain Educational Academy.

---

## ✨ Features

### Public About Page
- Company intro: name, mission, vision, services
- Dedicated **Services** section (Web Development, AI & Data, Internships, Corporate Training)
- Dynamic team grid pulled from a backend via REST API
- 6 seeded team members (sample data; editable from admin)
- **Search** by name and **filter** by role
- **Modal** popup with full profile
- Hover effects on cards (scale, image zoom, social-icon overlay)
- **Dark / light mode toggle** (persisted in localStorage)
- **Scroll-in animations** (custom AOS-lite using IntersectionObserver)
- Lazy loading on profile images
- Fully responsive (mobile / tablet / desktop)

### Admin Panel (`/admin.html`)
- ➕ Add new team member
- ✏️ Edit existing member
- ❌ Delete member
- Image: paste a URL **or** upload a file (multipart, validated)
- Validation + inline status messages

### Backend
- REST API: `GET /api/members`, `GET /api/members/:id`, `POST /api/members`, `PUT /api/members/:id`, `DELETE /api/members/:id`, `GET /api/roles`
- Storage: **JSON file** (`data/team.json`) — created and seeded automatically on first run
- File upload via Multer (size + type validated)
- **No native dependencies** — runs on any Node.js version 18+ without compilation

---

## 🛠 Tech Stack

| Layer | Choice |
|---|---|
| Runtime | Node.js (≥ 18, tested on v22 and v24) |
| Server | Express |
| Storage | JSON file (file-system based) |
| Uploads | Multer |
| Frontend | HTML5 + custom CSS + Vanilla JavaScript |
| Fonts | Google Fonts — Fraunces + Outfit |

**Why JSON file storage?** The task description explicitly allows it (*"Team data should be fetched from: JSON file OR Database"*), and it removes any native build step — meaning the project clones-and-runs on any machine with Node.js, no compiler toolchain required. Switching to MySQL / MongoDB later is a single-file edit (`server.js`).

---

## 📁 Project Structure

```
task2-about-team/
├── server.js                 # Express server + REST API
├── package.json
├── data/
│   └── team.json            # auto-generated on first run
├── public/
│   ├── index.html           # public About page
│   ├── admin.html           # admin panel
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── about.js
│   │   └── admin.js
│   └── uploads/             # uploaded images go here
└── README.md
```

---

## 🚀 How to Run

### 1. Install Node.js (18 or newer)
Download from <https://nodejs.org>.

### 2. Install dependencies
```bash
cd task2-about-team
npm install
```

### 3. Start the server
```bash
npm start
```

You'll see:
```
✓ Seeded database with 6 sample team members.
✓ Hasnain Karimain Academy — About + Team server
  Public site:  http://localhost:3000/
  Admin panel:  http://localhost:3000/admin.html
```

### 4. Open in browser
- Public site → <http://localhost:3000>
- Admin panel → <http://localhost:3000/admin.html>

The data file (`data/team.json`) is created automatically on first run and seeded with 6 sample members. Edits made via the admin panel persist between server restarts.

---

## 📡 API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET`    | `/api/members`              | List all (supports `?search=&role=`) |
| `GET`    | `/api/members/:id`          | Get one member |
| `POST`   | `/api/members`              | Create (multipart for file uploads) |
| `PUT`    | `/api/members/:id`          | Update |
| `DELETE` | `/api/members/:id`          | Delete |
| `GET`    | `/api/roles`                | Distinct roles list |

Body fields for create/update:
`name`, `role`, `bio`, `imageUrl` (or `imageFile` upload), `linkedin`, `github`.

---

## 📋 Requirements Checklist

| Requirement | Status |
|---|---|
| Company intro (name, mission, vision, services) | ✅ |
| Dedicated Services section | ✅ |
| At least 4–6 team members | ✅ (6) |
| Image, name, role, bio, social links per member | ✅ |
| Team data fetched from JSON file | ✅ |
| Admin panel — Add / Edit / Delete | ✅ |
| Image upload OR URL | ✅ (both) |
| Search by name | ✅ |
| Filter by role | ✅ |
| Card layout + hover effects | ✅ |
| Fully responsive | ✅ |
| **Modal with full profile** *(bonus)* | ✅ |
| **Scroll animations** *(bonus)* | ✅ |
| **Dark/Light mode toggle** *(bonus)* | ✅ |
| **Lazy loading images** *(bonus)* | ✅ |

---

## 🌐 Hosting Notes

This is a Node.js app — it will not run on plain GitHub Pages (which only serves static files). For a live demo, deploy on a free Node-friendly host:

- **Render** — <https://render.com> (free tier, easiest)
- **Railway** — <https://railway.app>
- **Glitch** / **Replit** — also fine for demos

When deployed, add the live link here: `<your-link>`

---

## 👤 Author

Submitted for the **Web Development Internship Program** at  
**Hasnain Karimain Educational Academy** — Software House &amp; Training Center.
