# CampusPulse Patch Notes

This document summarizes the recent commits and updates on `main` for **CampusPulse**.

---

## Dec 04, 2026 — Repo Cleanup, TIET Brand Logo, `#EB1C24` Theme, SRS v2.0, Filters Dropdown, Content Reporting, Account Switcher & Event Linking

### Presentation Onboarding Flow (`firstlogin@thapar.edu`)
**Scope:** `code/src/views/OnboardingView.jsx`, `code/src/App.jsx`, `code/src/api.js`, `code/src/mockData.js`
- Added a dedicated 3-step onboarding wizard (`OnboardingView.jsx`) triggered whenever logging in or registering with `firstlogin@thapar.edu` for presentation/demo walkthroughs.
- Collects **Academic Year**, **Branch / Department**, and **Campus Societies** (plus optional society role/flair), followed by a concise **Platform Tour** highlighting Campus Buzz & Filters, the 15-Cluster TIET Map, Saved Schedule & 3-Tier Privacy, and Society Flairs & Role Switcher.
- Preserved `demo@thapar.edu` and all other accounts to drop straight into the main feed without interruption.

### Repository Structure Cleanup
**Scope:** Removed redundant `code/client/` duplicate frontend mirror (`45` files)
- Standardized on a single frontend source tree under `code/` (`code/src/`, `code/public/`, `code/server/`) while keeping the full UCS503P template structure (`docs/`, `journals/`, `project-proposal/`, `project-report-*`, `mkdocs.yml`) intact.

### Official Thapar `ti` Logo & `#EB1C24` Brand Palette (`46e4b9a`)
**Scope:** `code/public/ti_logo.png`, `code/client/public/ti_logo.png`, `code/index.html`, `code/client/index.html`, `code/tailwind.config.js`, `code/src/**`, `code/client/src/**`, `code/server/main.py`
- Installed the uploaded Thapar `ti` logo as `/ti_logo.png` (browser favicon in `index.html`, primary mark on `LoginView.jsx`, and header logo beside **CampusPulse** in `FeedView.jsx`).
- Updated all primary red accents, gradients, shadows, borders, and focus rings across CSS tokens, Tailwind config, components, views, and mock/server seeds from coral (`#FF385C`) to Thapar Red (`#EB1C24`, hover `#C8141B`).

### Comprehensive SRS v2.0 Update (Markdown, MkDocs & PDF) (`b0695c6`)
**Scope:** `project-report-prototype-stage/srs.md`, `docs/project-report-prototype-stage/srs.md`, `generate_srs_pdf.py`, `CampusPulse_SRS_Document.pdf`, `assets/srs_diagrams/*.png`
- Updated SRS to **Version 2.0** aligned with the **TIET UCS503P** project template (`tiet-ucs503/ucs503p-202627odd-template`).
- Documented **Project Scope** (in-scope / out-of-scope), **Project Objectives & Measurable Evaluation Criteria**, **Stakeholders & User Classes**, **Key Features (`SF-01`–`SF-09`)**, **Functional (`FR-01`–`FR-12`) & Non-Functional (`NFR-01`–`NFR-08`) Requirements**, **Constraints, Assumptions & Business Rules**, and updated **Mermaid + Matplotlib diagrams** (Architecture, Role/Flair Hierarchy, ERD, Use-Case, Activity & Reporting Sequence).

### Filters Dropdown & Post/Comment Reporting Queue (`d7deeb8`)
**Scope:** `code/src/components/FilterPills.jsx`, `code/src/components/ReportModal.jsx`, `code/src/components/PostCard.jsx`, `code/src/components/PostDiscussionModal.jsx`, `code/src/views/AdminView.jsx`, `code/src/api.js`, `code/src/mockData.js` (and `code/client/src/*` mirror)
- **Compact Filters Dropdown (`FilterPills.jsx`):** Replaced the horizontal tag strip in Feed with a single **Filters** dropdown menu (`Filters: All ▾`) featuring a two-column category grid, active selection badge, and one-click `Clear` reset.
- **Report Posts & Comments (`ReportModal.jsx`, `PostCard.jsx`, `PostDiscussionModal.jsx`):** Added **Report** flag buttons on feed post cards, inside the Campus Discussion post summary, and on every individual comment thread reply, with reason selection and optional notes.
- **Admin Reported Content Queue (`AdminView.jsx`):** Added a dedicated **Reported Content** tab and `Reported Items` metric on the Admin Dashboard where System Admins can review flagged posts/comments (`Pending` / `All`) and either **Dismiss** the report or **Delete Post / Delete Comment**.

### View Website From All 3 Account Types & Link Events to Campus Places (`dd0632f`)
**Scope:** `code/src/views/ProfileView.jsx`, `code/src/views/MapView.jsx`, `code/src/components/BottomSheet.jsx`, `code/src/components/Navbar.jsx`, `code/src/views/FeedView.jsx`, `code/src/App.jsx`, `code/src/api.js`, `code/src/mockData.js` (and `code/client/src/*` mirror)
- **3-Account-Type View Switcher on Profile (`ProfileView.jsx`):** Added a **View Website As** switcher (`Student`, `Society`, `Admin`) at the top of the Profile page—plus an active society selector when viewing in Society mode—updating navigation tabs (`Admin` tab), Feed posting permissions, and Profile modules instantaneously across the entire app.
- **Link Events to Campus Places (`MapView.jsx` & `BottomSheet.jsx`):**
  - Added **Link Event** buttons on the map overlay bar, selected place card, location list cards, and mobile `BottomSheet`.
  - Added a **Link Event to Campus Place** modal supporting both linking an existing event and creating + linking a new event directly to any campus cluster pin.
  - Added event count badges on place cards, green-ringed pin indicators for places hosting events, and **Events at this Place** with `Unlink` controls.

### Fix `Verify Backend Modules` GitHub Actions Failure (`270fcab`)
**Scope:** `code/server/requirements.txt`, `pyproject.toml`
- Updated `sqlalchemy` to `sqlalchemy[asyncio]` and explicitly added `greenlet` and `bcrypt` dependencies so SQLAlchemy async engines initialize cleanly in CI (`ModuleNotFoundError: No module named 'greenlet'`).

---

## Oct 29, 2026 — Profile Stability & Compact Accordion UI

### `da0be6f` — Collapsible Society Application Card
**Scope:** `code/src/views/ProfileView.jsx`, `code/client/src/views/ProfileView.jsx`
- Converted the **Apply for Official Society Account** section into a compact, collapsible accordion dropdown (`applySocietyExpanded` state) so it no longer takes up excessive vertical space on student profiles.
- Added a clickable header with a rotating `ChevronDown` indicator, an `Apply` / `Collapse` pill toggle button, and a `Cancel` button inside the expanded form.

### `5e7b37e` — Blank-Screen Crash Fix & React ErrorBoundary
**Scope:** `code/src/App.jsx`, `code/client/src/App.jsx`, `code/src/views/ProfileView.jsx`, `code/client/src/views/ProfileView.jsx`
- Fixed a missing `User` icon import from `lucide-react` in `ProfileView.jsx` that caused a runtime crash when rendering the Student Profile card.
- Wrapped main tab views (`FeedView`, `MapView`, `ProfileView`, `AdminView`) inside a React `ErrorBoundary` component in `App.jsx` with a fallback recovery UI and a **Reload App** button to prevent blank-screen crashes.

---

## Oct 18, 2026 — Unified Login, Google OAuth & Optional Flair Add-On

### `1a33fa2` — Unified Login, Real Google OAuth & Student-First Profile
**Scope:** `code/index.html`, `code/client/index.html`, `code/src/views/LoginView.jsx`, `code/client/src/views/LoginView.jsx`, `code/src/views/ProfileView.jsx`, `code/client/src/views/ProfileView.jsx`, `code/src/mockData.js`, `code/client/src/mockData.js`
- **Unified Login Form:** Removed the separate Society vs. Student role selector, society dropdown, and society logo upload from `LoginView.jsx` in favor of a single clean sign-in/register flow.
- **Automatic Role Resolution:** Updated `MockStore.login` and `MockStore.googleLogin` in `mockData.js` to automatically infer `admin`, `society`, or `student` roles based on email address.
- **Google Identity Services (GIS) Integration:** Loaded `https://accounts.google.com/gsi/client` in `index.html` and wired **Continue with Google** to `google.accounts.oauth2.initTokenClient` (with a setup modal fallback when `VITE_GOOGLE_CLIENT_ID` is not configured).
- **Student-First Profile Layout:**
  - Removed the `Society Flair Approval Chain` card from the left column of `ProfileView.jsx`.
  - Added a dedicated **Student Profile & Bio** card in the right column.
  - Made **Society Flair** a compact, collapsible **Optional Add-on** (`flairAddonExpanded`) and hid the `Hierarchy Flair Approvals` queue for regular students without pending approvals.

### `4283551` — Google OAuth 2.0 Backend & Client Wiring
**Scope:** `code/server/routers/auth.py`, `code/server/schemas.py`, `code/src/api.js`, `code/client/src/api.js`, `code/src/mockData.js`, `code/client/src/mockData.js`, `code/src/views/LoginView.jsx`, `code/client/src/views/LoginView.jsx`
- Added `POST /api/auth/google` (`google_login`) and `GoogleAuthRequest` schema on the FastAPI backend to decode Google credentials/userinfo, auto-provision first-time users, sync avatars, and issue CampusPulse JWT tokens.
- Added `authApi.googleLogin` and `MockStore.googleLogin` for offline/client-only fallback support.

---

## Oct 16, 2026 — Campus Map Grouping, Profile Calendar & Flair Hierarchy

### `194a811` — Grouped Campus Map Clusters & Hostels Category
**Scope:** `code/src/views/MapView.jsx`, `code/client/src/views/MapView.jsx`, `code/src/mockData.js`, `code/client/src/mockData.js`, `code/src/api.js`, `code/client/src/api.js`, `code/server/main.py`
- Grouped Thapar campus locations into **15 calibrated clusters** across:
  - **Hostels (5 groups):** Boys South Row (`A, B, C, D, O`), Boys West & Mid-West (`M, J, H`), Boys North (`K, L`), Girls Central (`E, G, I, N, F`), Girls & PG South (`PG-1, PG-2, Q`).
  - **Academic (3 groups):** CS Block / LT / LP / Central Library, Core Engineering Blocks (`B–H, TAN`), East Campus (`TSLAS, Mechanical Workshop, ELC`).
  - **Society Hub (2 groups):** Venture Lab / STEP / TIFAC-CORE / Health Centre, Open Air Theatre (OAT) / COS / Fete Area.
  - **Food (1 group):** Kravings, Central Canteen, Aahar & TSLAS Canteen.
  - **Sports (2 groups):** Outdoor Sports (`Synthetic Track, Cricket, Tennis`), Indoor Sports Complex & Swimming Pool.
  - **Recreational (2 groups):** Central Park (Nirvana) / Shiv Mandir / Gurudwara, Faculty Residences (`F.R. A–J`) & Staff Quarters.
- Added the `Hostels` filter pill in `MapView.jsx` and ensured `MockStore.init()` and `mapApi.getPins()` refresh stale cached pin sets.

### `6b925bb` & `2e93a04` — Saved & Registered Calendar Events on Profile
**Scope:** `code/src/views/ProfileView.jsx`, `code/client/src/views/ProfileView.jsx`, `code/src/api.js`, `code/client/src/api.js`, `code/src/mockData.js`, `code/client/src/mockData.js`
- Added `MockStore.saveCalendarEvent()` and `MockStore.getUserCalendarEvents()` plus `eventsApi.saveToCalendar` / `eventsApi.getSavedCalendarEvents`.
- Added the **Saved & Registered Events** card below **Campus Affiliation** in `ProfileView.jsx` showing event date, society, `Registered` / `Saved` status, venue, weekday/time, and a `Remove` action.

### `ff6fa26` — 3-Tier Society Hierarchy & Flair Approval Chain
**Scope:** `code/src/views/ProfileView.jsx`, `code/client/src/views/ProfileView.jsx`, `code/src/components/SocietyFlairBadge.jsx`, `code/client/src/components/SocietyFlairBadge.jsx`, `code/src/api.js`, `code/client/src/api.js`, `code/src/mockData.js`, `code/client/src/mockData.js`
- Implemented tiered society flair requests and level-above approvals:
  - **Official Society Account** approves **Executive Board (EB)**.
  - **Executive Board (EB)** approves **Core / Executive Committee**.
  - **Core / Executive Committee** approves **Members**.

### `5e6ee52` & `f024a04` — Static Campus Map Image, 90° Rotation, Overlay Controls & SRS PDF
**Scope:** `code/src/views/MapView.jsx`, `code/client/src/views/MapView.jsx`, `code/public/campus_map*.jpg`, `code/client/public/campus_map*.jpg`, `code/server/main.py`, `CampusPulse_SRS_Document.pdf`, `generate_srs_pdf.py`, `assets/srs_diagrams/`, `project-report-prototype-stage/srs.md`
- Replaced external map tile APIs with static Thapar campus map images (`campus_map_0.jpg`, `campus_map_90cw.jpg`, `campus_map_90ccw.jpg`, `campus_map_180.jpg`), defaulting to 90° clockwise rotation with a **Rotate 90°** toggle.
- Moved zoom (`+` / `-`), **Rotate**, **Reset View**, and category filter pills into an overlay layer (`zIndex: 1000`) outside `<MapContainer>` so controls stay visible while zooming.
- Generated `CampusPulse_SRS_Document.pdf` and supporting SRS diagrams.
