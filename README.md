# CampusSphere — Unified Student Community & Campus Collaboration Platform

**CampusSphere** is a mobile-first web application prototype designed to connect college students through four primary collaboration pillars:

1. **Society & Clubs Discovery Hub** — Explore campus organizations across 7 categories, inspect coordinator details and upcoming events, bookmark clubs, and submit membership requests.
2. **Peer Skill-Barter** — Connect via a **Skills I Can Teach ↔ Skills I Want to Learn** model powered by a transparent, rule-based mutual matching engine with match explanations and Online/In-Person session requests.
3. **Micro-Communities / Study Squads** — Discover, create, join, or request access to public and private study squads with group capacity limits, announcements, member rosters, and a local discussion feed.
4. **Campus Pulse** — Community-driven campus issue reporting with unique `CP-2026-XXXX` IDs, image validation (JPG/PNG/WEBP/GIF up to 2 MB), duplicate-safe upvoting, 4-stage status tracking (`Submitted` → `Under Review` → `In Progress` → `Resolved`), and a supporting Staff Admin review interface.

---

## Architecture & File Structure

| File | Responsibility |
|---|---|
| [index.html](file:///c:/Users/acer/OneDrive/Documents/CAMPUS%20CONNECT/index.html) | Mobile-first application shell, 6-tab primary navigation (`Home`, `Societies`, `Skills`, `Squads`, `Pulse`, `Profile`), modal sheet, toast container, and desktop frame switcher |
| [styles.css](file:///c:/Users/acer/OneDrive/Documents/CAMPUS%20CONNECT/styles.css) | Minimal design system (Deep Navy `#173B59`, Teal `#1F9D78`, neutral surfaces) and responsive layouts |
| [data.js](file:///c:/Users/acer/OneDrive/Documents/CAMPUS%20CONNECT/data.js) | Normalized entity models, input/file validation, transparent rule-based skill matching, domain operations, and `localStorage` persistence (`campussphere_state_v2`) |
| [app.js](file:///c:/Users/acer/OneDrive/Documents/CAMPUS%20CONNECT/app.js) | Screen router, UI state separation, event binding, HTML escaping, and interactive workflows |
| [manifest.json](file:///c:/Users/acer/OneDrive/Documents/CAMPUS%20CONNECT/manifest.json) | Web app manifest metadata |

---

## Prototype Scope & Known Limitations

- **Local Persistence Only:** All data (profiles, societies, skill requests, study squads, Campus Pulse reports, votes, and notifications) is persisted locally in the browser via `localStorage`. There is no backend server or multi-user real-time sync.
- **Demo Authentication & Role Switching:** Sign-in, registration, and the **Staff Admin View** toggle operate purely on the client side for demonstration purposes and do **not** provide production authentication or server-side authorization.
- **Demonstration Data:** All sample societies, student profiles, study squads, and Campus Pulse updates are demonstration records clearly labeled as demo data. No external college authorities or AI services are integrated.

---

## Instructions to Run

1. Open [index.html](file:///c:/Users/acer/OneDrive/Documents/CAMPUS%20CONNECT/index.html) directly in any modern mobile or desktop browser (Chrome, Edge, Safari, Firefox) — no build tools or package manager required.
2. On desktop screens, use the top bar **Phone Frame: On/Off** button to toggle between a 420px mobile frame and a wider responsive view.
3. Click **Demo as Student** (or **Create Profile**) to explore all four modules, or **Demo as Staff Admin** to review and update Campus Pulse report statuses.
