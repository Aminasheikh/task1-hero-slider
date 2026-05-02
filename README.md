# Task 1 — Dynamic Home Page with Hero Slider

A modern, responsive home page for **Hasnain Karimain Educational Academy** with an animated, JSON-driven hero slider that highlights featured projects and services.

> Built as part of the Web Development Internship Program at Hasnain Karimain Educational Academy.

---

## ✨ Features

- **Full-width hero slider** with image, title, description, and call-to-action on every slide.
- **Auto-rotation** every 5 seconds, with a live progress bar.
- **Navigation controls** — previous/next arrows and slide indicator dots.
- **Keyboard accessible** — left/right arrow keys navigate slides; CTA buttons are properly tab-managed.
- **Touch swipe** support on mobile.
- **Smooth fade transitions** between slides + slow Ken-Burns zoom on the active image (parallax-style effect).
- **Hover interactions** — pause-on-hover, scale/colour transitions on buttons and links.
- **Responsive** — scales cleanly from mobile (≈360 px) to large desktop.
- **Dynamic JSON-driven slides** — slide data lives in `data/slides.json` and is rendered at runtime (the optional "Advanced" requirement). An embedded fallback ensures the slider also runs from `file://`.
- **SEO & a11y** — semantic HTML5, `alt` text via ARIA labels, `prefers-reduced-motion` support, ARIA roles for the carousel.

---

## 🛠 Tech Stack

| Layer | Choice |
|---|---|
| Markup | HTML5 (semantic) |
| Styles | Pure CSS (custom properties, no framework) |
| Behaviour | Vanilla JavaScript (no jQuery, no Swiper) |
| Fonts | Google Fonts — *Fraunces* (display serif) + *Outfit* (sans) |
| Images | Unsplash placeholders |

I deliberately wrote a custom slider in vanilla JS instead of dropping in Swiper/Slick — it shows real DOM, state, and event-handling skills, which is the point of the internship task.

---

## 📁 Project Structure

```
task1-hero-slider/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── data/
│   └── slides.json
└── README.md
```

---

## 🚀 How to Run

### Option 1 — Just open `index.html`
Double-click `index.html`. The embedded fallback slide data will be used (browsers block `fetch()` from the file:// protocol).

### Option 2 — Local server (recommended, loads JSON)
```bash
# Python 3
python -m http.server 8000

# OR Node
npx serve .
```
Then open <http://localhost:8000>.

### Option 3 — Live demo
Once deployed (GitHub Pages / Netlify / Vercel), the slider fetches `data/slides.json` automatically. **Add your live link here:** `<your-link>`

---

## 🎨 Design Choices

- **Editorial dark theme** (warm cream on charcoal) instead of the typical "purple gradient on white" SaaS look.
- **Display serif (Fraunces) + clean sans (Outfit)** pairing for an editorial / magazine feel.
- **Burnt-orange accent** with a gold secondary — distinctive without being loud.
- **Subtle film grain** overlay on each slide for atmospheric depth.
- **Animated word reveal** on slide change — eyebrow → headline → description → CTA stagger up sequentially.

---

## 📋 Requirements Checklist

| Requirement | Status |
|---|---|
| Full-width carousel | ✅ |
| Image / title / description / CTA per slide | ✅ |
| Auto-rotate every 4–5s | ✅ (5s) |
| Prev/next arrows | ✅ |
| Slide indicators (dots) | ✅ |
| Responsive (desktop / tablet / mobile) | ✅ |
| Smooth fade/slide transitions | ✅ |
| Hover effects on buttons | ✅ |
| Parallax-style image effect | ✅ (Ken-Burns zoom) |
| **Dynamic content from JSON** *(advanced)* | ✅ |
| Semantic HTML5 | ✅ |
| Alt text / ARIA labels | ✅ |
| Keyboard navigation | ✅ |

---

## 👤 Author

Submitted for the **Web Development Internship Program** at  
**Hasnain Karimain Educational Academy** — Software House & Training Center.
