# CampusCircle

**Tagline:** One Campus. One Community. Everyone Contributes.  
**Motto:** Solve Problems. Exchange Skills. Play Together.

CampusCircle is a mobile-first, zero-dependency interactive application prototype built for student communities and campus innovation labs.

## Quick Start

1. Double-click `index.html` in `c:\Users\acer\OneDrive\Documents\CAMPUS CONNECT` to open CampusCircle directly in any modern mobile or desktop browser (Chrome, Edge, Safari, Firefox) — no build tools or internet required.
2. On desktop screens, use the top bar toggle (**Phone Frame: On/Off**) to preview the 412px mobile viewport or expand to wide mobile mode.
3. Use **Demo as Student** or **Staff Admin Portal** on the Login screen for instant 1-tap evaluation.

## Implemented Modules & 14 Screens

1. **Welcome & Login Screen** — Branded splash, student credentials login, and instant Student / Staff Admin demo buttons.
2. **Student Registration Screen** — Full onboarding with Department, Year, Roll Number, Skills to Teach, and Skills to Learn.
3. **Home Dashboard** — Personalized greeting, notifications badge, 3 interactive pillar hero cards, recent reports, trending skills, active peer teachers, top gamers, and live activity feed.
4. **Problem Reporting Screen** — Title with smart category suggestion, category & campus location selectors, description, photo upload + sample campus photo, anonymous toggle, and unique `CC-2026-XXXX` ID generation.
5. **Complaint Tracking Screen** — Filter by `Pending`, `In Progress`, `Resolved`, or `My Reports`; search by ID/keyword; community "Support" upvotes; and live timeline modal.
6. **Skill Exchange Screen** — Search and filter across 9 skill categories, Smart Match suggestions, and Manage Requests tab.
7. **Student Discovery & Profiles** — Detailed peer profile cards with verified badges, ratings, sessions completed, skills offered, and skills wanted.
8. **Learning Request Screen** — Schedule a skill-swap session (in-person campus spot or online) and demonstrate two-way Accept/Decline/Simulate Peer Reply.
9. **Game Zone Screen** — Optional lightweight study-break hub with Daily Challenge, Achievement Badges, and 6 games.
10. **Individual Game Screens** — Playable **Flappy Campus**, **Campus Chess** (vs Bot or 2P), **Tic-Tac-Toe** (vs Bot or 2P), **Sudoku 9×9** (validator + hints + timer), **2048 Merge** (swipe + keyboard + D-pad), and **Arcade Snake**.
11. **Gaming Leaderboard** — Fair skill-weighted scoring (personal bests + win-rate efficiency + daily challenge bonus), Weekly & All-Time tabs, per-game filters, and clear distinction between **Sample Campus League** and **Live You** scores.
12. **Notifications Screen** — Real-time updates across complaints, skill requests, and game achievements.
13. **Student Profile Screen** — Editable skill chips, contribution metrics, game badges, demo data reset, and logout.
14. **Administration Dashboard** — Staff analytics, category breakdown chart, team responsibility assignment, and live status updates (`Pending` → `In Progress` → `Resolved`) synced back to students.

## Architecture (Future-Ready)

- [index.html](file:///c:/Users/acer/OneDrive/Documents/CAMPUS%20CONNECT/index.html) — Mobile app shell & navigation chrome
- [styles.css](file:///c:/Users/acer/OneDrive/Documents/CAMPUS%20CONNECT/styles.css) — Brand palette (`#173B59` Navy, `#20A477` Green, `#FFFFFF` / `#F5F7FA`) and responsive mobile system
- [data.js](file:///c:/Users/acer/OneDrive/Documents/CAMPUS%20CONNECT/data.js) — Persistent `localStorage` state, sample datasets, AI keyword categorization helper, and fair scoring engine
- [games.js](file:///c:/Users/acer/OneDrive/Documents/CAMPUS%20CONNECT/games.js) — All 6 self-contained playable games with clean lifecycle mounting/unmounting
- [app.js](file:///c:/Users/acer/OneDrive/Documents/CAMPUS%20CONNECT/app.js) — Screen router, interactive journeys A/B/C, modals, and admin synchronization
