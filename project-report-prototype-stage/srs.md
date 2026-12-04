# Software Requirements Specification (SRS)
### for
# CampusPulse

**Version 2.0**

---

**Course:** UCS503P Software Engineering  
**Department:** Computer Science and Engineering  
**Institution:** Thapar Institute of Engineering & Technology (TIET), Patiala  
**Prepared by:** Tejas Korde (1024240034), Daanish Narang (1024240054), Harshit Garg (1024240138)  
**Date:** December 4, 2026  

---

## Table of Contents

1. [Introduction](#1-introduction)
   - [1.1 Purpose](#11-purpose)
   - [1.2 Project Objectives & Evaluation Criteria](#12-project-objectives--evaluation-criteria)
   - [1.3 Project Scope](#13-project-scope)
   - [1.4 Intended Audience & Document Conventions](#14-intended-audience--document-conventions)
2. [Stakeholders & Overall Description](#2-stakeholders--overall-description)
   - [2.1 Stakeholders](#21-stakeholders)
   - [2.2 User Classes & Role Hierarchy](#22-user-classes--role-hierarchy)
   - [2.3 Product Perspective & System Architecture](#23-product-perspective--system-architecture)
   - [2.4 Data Model & Entity Relationships](#24-data-model--entity-relationships)
   - [2.5 Operating Environment](#25-operating-environment)
3. [Key Features & System Workflows](#3-key-features--system-workflows)
   - [3.1 Key System Features & Priorities](#31-key-system-features--priorities)
   - [3.2 Use-Case Overview](#32-use-case-overview)
   - [3.3 Core Activity & Sequence Workflows](#33-core-activity--sequence-workflows)
4. [Specific Requirements](#4-specific-requirements)
   - [4.1 Functional Requirements](#41-functional-requirements)
   - [4.2 Non-Functional Requirements](#42-non-functional-requirements)
5. [Constraints, Assumptions & Business Rules](#5-constraints-assumptions--business-rules)
   - [5.1 Technical, Institutional & Operational Constraints](#51-technical-institutional--operational-constraints)
   - [5.2 Assumptions & Dependencies](#52-assumptions--dependencies)
   - [5.3 Business Rules](#53-business-rules)
6. [Future Evolution](#6-future-evolution)

---

## 1. Introduction

### 1.1 Purpose
In large residential universities such as **Thapar Institute of Engineering & Technology (TIET)**, announcements about technical workshops, hackathons, cultural nights, and society recruitments are scattered across informal WhatsApp groups, social media stories, and physical noticeboards. This fragmentation leads to missed opportunities, scheduling conflicts, difficulty locating campus buildings (especially for freshmen and visitors), and zero accountability for unverified posts.

**CampusPulse** is a full-stack campus social layer, event discovery feed, and interactive spatial navigation web application tailored for TIET. This Software Requirements Specification (SRS) defines the complete functional, non-functional, architectural, and operational requirements for CampusPulse v2.0, aligning with the **UCS503P** agile delivery and CI/CD standards.

### 1.2 Project Objectives & Evaluation Criteria
In accordance with the UCS503P project selection criteria (time-to-value, measurable validation, scalability, and CI/CD discipline), CampusPulse targets the following objectives and measurable success metrics:

| Objective ID | Objective | Measurable Evaluation Criterion |
|---|---|---|
| **OBJ-01** | **Centralize Campus Discovery** | Consolidate society announcements, events, and discussions into a single searchable feed where category filtering completes in `< 50 ms`. |
| **OBJ-02** | **Simplify Campus Navigation** | Provide an interactive, zero-external-API campus map with **15 grouped campus clusters** (Hostels, Academic, Society Hub, Food, Sports, Recreational) and **Event-to-Place linking** locating any building within `<= 3` clicks. |
| **OBJ-03** | **Enable Privacy-Aware Scheduling** | Allow students to save/register for events and enforce 3-tier visibility (`Only Me`, `Close Friends`, `All Friends`) on personal schedules. |
| **OBJ-04** | **Ensure Verified Governance & Safety** | Enforce hierarchical society verification, 3-tier society flair approvals (`Society Account -> EB -> Core/EC -> Member`), and post/comment reporting into an Admin moderation queue. |
| **OBJ-05** | **Deliver Continuous Reliability** | Maintain `< 1.5 s` First Contentful Paint (FCP), automatic offline fallback (`MockStore`), and 100% green CI/CD verification (`npm run build`, backend module checks, and `mkdocs build --strict`). |

### 1.3 Project Scope

#### In-Scope Functionality
- **Unified Authentication & SSO:** Single email/password sign-in and registration plus **Google OAuth 2.0 (`@thapar.edu`)** integration via Google Identity Services (GIS), with automatic role resolution (`student`, `society`, `admin`).
- **Campus Buzz Feed & Society Events:** Dual-mode feed with a compact **Filters** dropdown (`All`, `Tech`, `Non-Tech`, `Hackathon`, `Prize Pool`, `Certificate`, `Refreshments`, `Overnight`, `Cultural`, `Workshop`, `Free Entry`), interactive Society Stories reel, post creation for verified societies/admins, and Reddit-style threaded discussions (`PostDiscussionModal`).
- **Interactive TIET Campus Map (Explore):** Static high-resolution TIET map rendered via Leaflet `CRS.Simple` with 90-degree rotation support, persistent overlay controls (`Reset View`, `Rotate`, `+`, `-`), 15 grouped campus clusters, search/category filtering, and **Event-to-Place Linking** (link existing events or create + link new events directly to map pins).
- **Student Profile, Saved Calendar & Optional Society Flair:** Clean student profile featuring editable bio, **Saved & Registered Events** schedule card, collapsible **Apply for Official Society Account** accordion, optional collapsible **Society Flair** add-on with 3-tier approval workflow, and a **View Website As** 3-account-type switcher (`Student`, `Society`, `Admin`) for seamless evaluation.
- **Safety, Reporting & Admin Dashboard:** User-triggered **Report** workflows for posts and comments feeding directly into the Admin Dashboard's **Reported Content** review queue (`Dismiss` or `Delete Post / Delete Comment`), alongside **Society Approvals**, **Post Moderation**, and **Active Societies** views.
- **Offline Resilience & Error Recovery:** Client-side `MockStore` (`localStorage`) fallback when the backend is offline, plus React `ErrorBoundary` wrapping view components.

#### Out-of-Scope Boundaries
- Real-time turn-by-turn GPS outdoor/indoor routing (`Dijkstra`/`A*` pathfinding).
- Payment gateway processing for paid fest tickets or merchandise.
- Native iOS/Android binaries (CampusPulse is delivered as a responsive web SPA).

### 1.4 Intended Audience & Document Conventions
- **Developers & Architects:** Sections 2.3, 2.4, 4.1, and 5.1 (architecture, schema, functional requirements, constraints).
- **Evaluators & Faculty Instructors:** Sections 1.2, 1.3, 2.1, 3.1, and 3.3 (objectives, scope, stakeholders, features, workflows).
- **QA & DevOps Engineers:** Sections 4.2 and 5 (NFR targets, CI/CD checks, security rules).

---

## 2. Stakeholders & Overall Description

### 2.1 Stakeholders
CampusPulse serves both direct system users and institutional oversight stakeholders across TIET:

| Stakeholder Group | Role / Relationship | Primary Interest & Concerns | Interaction Touchpoints |
|---|---|---|---|
| **TIET Students (UG / PG)** | Primary End Users | Fast discovery of events, hackathons, free refreshments, campus navigation, and peer calendar privacy. | Feed, Filters Dropdown, Explore Map, Discussion Modal, Profile & Saved Events |
| **Freshmen & Campus Visitors** | Secondary End Users | Locating hostels, academic blocks (`TAN`, `LT/LP`, `CS Block`, `TSLAS`), dining courts, and sports grounds without getting lost. | Explore Map, Grouped Hostel/Academic Pins, Bottom Sheet |
| **Student Society Leads (EB / Core)** | Content Producers & Tier Approvers | Promoting events, attaching events to campus venues, building credibility, and approving junior committee flairs. | Create Post Modal, Link Event to Place, Society Hub, Flair Approval Queue |
| **System Administrators** | Governance & Moderation Authority | Verifying genuine society accounts, reviewing reported posts/comments, preventing spam/abuse, and maintaining map accuracy. | Admin Dashboard (`Approvals`, `Reported Content`, `Posts`, `Societies`) |
| **Faculty Coordinators & DoSA** | Institutional Sponsors | Ensuring policy compliance, authentic representation of TIET clubs, and safe student discourse. | Society Verification Policies & Admin Oversight |
| **Development & QA Team** | Builders & Maintainers | Modular codebases, CI/CD automation, strict documentation parity, and zero-crash runtime stability. | GitHub Actions CI, Vite Build, FastAPI, MkDocs |

### 2.2 User Classes & Role Hierarchy
Three primary user classes govern authorization, alongside a 3-tier internal hierarchy for optional student society flairs:

```mermaid
flowchart TD
    U["CampusPulse Authenticated Users"]
    U --> ST["Student (Personal Account)"]
    U --> SOC["Official Society Account (Approved Club)"]
    U --> ADM["System Administrator (tkorde_be@thapar.edu)"]

    subgraph Flair["Optional Student Society Flair Hierarchy (Level-Above Approval)"]
        SOC -->|"Approves"| EB["Executive Board (EB)"]
        EB -->|"Approves"| CORE["Core / Executive Committee"]
        CORE -->|"Approves"| MEM["Members"]
    end

    style U fill:#F3F4F6,stroke:#222222,color:#111827
    style ST fill:#EFF6FF,stroke:#2563EB,color:#1E3A8A
    style SOC fill:#FFF5F5,stroke:#FF385C,color:#9F1239
    style ADM fill:#18181B,stroke:#18181B,color:#FFFFFF
```

*Figure 2.1: System User Classes and 3-Tier Society Flair Approval Hierarchy*

1. **Student (`student`):** Default personal account. Browses Feed/Events, filters tags, explores map pins, links/views venue events, saves calendar items with 3-tier privacy, reports inappropriate posts/comments, applies for society verification, and optionally requests a society flair.
2. **Official Society Account (`society`):** Approved club account (`CCS`, `Mudra`, `Trident`, `OWASP`, `E-Cell`, etc.). Can publish official Campus Buzz announcements, manage society bio/logo, link events to map venues, and approve **Executive Board (EB)** flair requests.
3. **System Administrator (`admin`):** Root superuser (`tkorde_be@thapar.edu`). Approves/rejects pending society applications, reviews **Reported Content** (posts and comments), moderates feed posts, and oversees platform statistics.

### 2.3 Product Perspective & System Architecture
CampusPulse is a decoupled Single Page Application (SPA) backed by an asynchronous Python REST API, paired with a client-side `MockStore` resilience layer for seamless operation even when the backend server is unreachable:

```mermaid
flowchart LR
    subgraph Client["Frontend SPA (React 19 + Vite + Tailwind + Leaflet)"]
        UI["Views: Login, Feed, Explore Map, Profile, Admin"]
        EB["React ErrorBoundary"]
        API_C["Axios Client + Fallback Interceptor"]
        MS["MockStore (localStorage Persistence)"]
        UI --> EB
        UI --> API_C
        API_C -.->|"Offline / Server Unavailable Fallback"| MS
    end

    subgraph External["External & Static Services"]
        GSI["Google Identity Services (OAuth 2.0)"]
        MAP_IMG["Static Calibrated TIET Map Assets (0° / 90° / 180° / 270°)"]
    end

    subgraph Backend["Backend Server (FastAPI + SQLAlchemy Async)"]
        RTR["REST Routers: /auth, /posts, /events, /map, /calendar, /friends"]
        DB[("SQLite (Dev) / PostgreSQL (Prod)")]
        RTR <--> DB
    end

    UI <-->|"OAuth Token & Profile"| GSI
    UI -->|"CRS.Simple ImageOverlay"| MAP_IMG
    API_C <-->|"REST / JSON + JWT"| RTR
```

*Figure 2.2: CampusPulse Decoupled Architecture & Fallback Data Path*

### 2.4 Data Model & Entity Relationships

```mermaid
erDiagram
    USERS ||--o{ POSTS : "publishes"
    USERS ||--o{ COMMENTS : "writes"
    USERS ||--o{ CALENDAR_EVENTS : "saves"
    USERS ||--o{ REPORTS : "submits"
    USERS ||--o{ FLAIR_REQUESTS : "requests"
    SOCIETIES ||--o{ EVENTS : "hosts"
    MAP_PINS ||--o{ EVENTS : "hosts_linked_event"
    POSTS ||--o{ COMMENTS : "contains"
    POSTS ||--o{ REPORTS : "flagged_in"
    COMMENTS ||--o{ REPORTS : "flagged_in"

    USERS {
        int id PK
        string name
        string email UK
        string account_type
        string society_name
        string society_status
        string avatar_url
        string bio
        string default_calendar_privacy
    }

    POSTS {
        int id PK
        string society_name
        string category
        string categories_json
        string title
        string description
        int upvotes
        int comment_count
        datetime created_at
    }

    COMMENTS {
        int id PK
        int post_id FK
        string author_name
        string author_email
        json author_flair
        string content
        int upvotes
        datetime created_at
    }

    EVENTS {
        int id PK
        string society_name
        string title
        string category
        string venue
        int linked_pin_id FK
        datetime event_date
        int max_capacity
        int registered_count
        boolean is_registered
    }

    MAP_PINS {
        int id PK
        string name
        string category
        float latitude
        float longitude
        float rating
        string distance_metric
        string description
    }

    REPORTS {
        int id PK
        string target_type
        int target_id
        int post_id FK
        string reason
        string details
        string target_author
        string reporter_email
        string status
        string action_taken
    }

    CALENDAR_EVENTS {
        int id PK
        int user_id FK
        string event_title
        string visibility
        datetime event_date
    }

    FLAIR_REQUESTS {
        int id PK
        string user_email
        string society_name
        string tier
        string role
        string required_approver_tier
        string status
    }
```

*Figure 2.3: Entity-Relationship Diagram (ERD)*

### 2.5 Operating Environment
- **Client Browsers:** Modern desktop & mobile browsers (Chrome 110+, Edge 110+, Firefox 110+, Safari 16+) on Windows, macOS, Linux, Android, and iOS.
- **Frontend Runtime:** React 19, Vite 8, Tailwind CSS, Framer Motion, Lucide React, Leaflet (`react-leaflet`).
- **Backend Runtime:** Python 3.11+, FastAPI, Uvicorn (ASGI), SQLAlchemy 2.0 (`sqlalchemy[asyncio]` + `greenlet`), Pydantic v2, `python-jose`, `bcrypt`.
- **Database Engines:** Async SQLite (`aiosqlite`) for local/prototype deployment; PostgreSQL 15+ ready via SQLAlchemy async driver.
- **CI/CD & Docs:** GitHub Actions (`ci.yml`), MkDocs Material (`mkdocs build --strict`).

---

## 3. Key Features & System Workflows

### 3.1 Key System Features & Priorities

| Feature ID | Feature Name | Description | Priority |
|---|---|---|---|
| **SF-01** | **Unified Login & Google OAuth 2.0** | Clean email/password sign-in plus Google Identity Services (`@thapar.edu`) OAuth flow with automatic role resolution. | **High (P1)** |
| **SF-02** | **Campus Buzz & Events Feed + Filters Dropdown** | Dual-tab feed with a compact **Filters** dropdown (`11` tag options + quick clear), Society Stories reel, and threaded discussions. | **High (P1)** |
| **SF-03** | **TIET Grouped Campus Map & Event-to-Place Linking** | Calibrated static campus map (`90°` default rotation, zoom/reset overlay controls), **15 grouped campus clusters** (including `Hostels`), and a modal to link existing or newly created events directly to map pins. | **High (P1)** |
| **SF-04** | **Content Reporting & Admin Review Queue** | Flag buttons on posts and comments opening `ReportModal`; reports populate the Admin Dashboard **Reported Content** tab for `Dismiss` or `Delete` action. | **High (P1)** |
| **SF-05** | **3-Tier Privacy Calendar & Saved Schedule** | Save/register for events with `Only Me`, `Close Friends`, or `All Friends` visibility, surfaced in the Profile **Saved & Registered Events** schedule card. | **High (P1)** |
| **SF-06** | **3-Account-Type View Switcher** | **View Website As** switcher on Profile allowing instant preview across `Student`, `Society`, and `Admin` perspectives. | **Medium (P2)** |
| **SF-07** | **Optional Society Flair & Hierarchy Approvals** | Collapsible student add-on badge with level-above verification (`Society Account -> EB -> Core/EC -> Members`). | **Medium (P2)** |
| **SF-08** | **Society Verification & Admin Dashboard** | Collapsible **Apply for Official Society Account** accordion for students and Admin review workflow for approving/rejecting clubs. | **Medium (P2)** |
| **SF-09** | **Offline MockStore & ErrorBoundary Resilience** | Automatic `localStorage` fallback for uninterrupted frontend operation and graceful UI recovery on unexpected runtime errors. | **High (P1)** |

### 3.2 Use-Case Overview

```mermaid
graph LR
    Student(("Student"))
    Society(("Society Account"))
    Admin(("System Admin"))

    subgraph CampusPulse["CampusPulse System Boundary"]
        UC1(["Sign In / Google OAuth"])
        UC2(["Browse & Filter Feed (Dropdown)"])
        UC3(["Comment & Upvote Threads"])
        UC4(["Report Post / Comment"])
        UC5(["Explore Grouped Map & Rotate"])
        UC6(["Link Event to Campus Place"])
        UC7(["Save Event & Set 3-Tier Privacy"])
        UC8(["Request Optional Society Flair"])
        UC9(["Apply / Publish Official Society Posts"])
        UC10(["Approve Societies & Review Reports"])
        UC11(["Switch Account View Perspective"])
    end

    Student --> UC1
    Student --> UC2
    Student --> UC3
    Student --> UC4
    Student --> UC5
    Student --> UC6
    Student --> UC7
    Student --> UC8
    Student --> UC11

    Society --> UC1
    Society --> UC2
    Society --> UC6
    Society --> UC9
    Society --> UC11

    Admin --> UC1
    Admin --> UC4
    Admin --> UC10
    Admin --> UC11
```

*Figure 3.1: CampusPulse System Use-Case Diagram*

### 3.3 Core Activity & Sequence Workflows

#### A. End-to-End Platform Workflow
```mermaid
flowchart TD
    A["Unified Login / Google OAuth 2.0"] --> B{"Resolved Role"}
    B -->|"Student"| C["Browse Feed (Filters Dropdown) & Stories"]
    B -->|"Society"| D["Publish Posts & Link Events to Places"]
    B -->|"Admin"| E["Admin Dashboard"]

    C --> F["Explore Map (15 Grouped Clusters)"]
    C --> G["Discuss & Report Post / Comment"]
    F --> H["Link Event to Place / View BottomSheet"]
    C --> I["RSVP & Saved Calendar (3-Tier Privacy)"]
    G -->|"Submitted Report"| E
    E -->|"Approve Societies / Resolve Reports"| J["Updated Live Campus State"]
```

*Figure 3.2: End-to-End System Workflow*

#### B. Post/Comment Reporting & Admin Review Sequence
```mermaid
sequenceDiagram
    actor User as Student / User
    participant Feed as PostCard / DiscussionModal
    participant API as postsApi / adminApi / MockStore
    participant Admin as Admin Dashboard (Reported Content)

    User->>Feed: Click "Report" on Post or Comment
    Feed->>User: Open ReportModal (Reason + Details)
    User->>Feed: Submit Report
    Feed->>API: reportContent(target_type, target_id, reason, details)
    API-->>Feed: Status PENDING saved
    Admin->>API: getReports()
    API-->>Admin: Pending Reports List
    alt Admin Deletes Content
        Admin->>API: resolveReport(id, "DELETE_TARGET")
        API-->>Admin: Remove Post/Comment + Mark RESOLVED
    else Admin Dismisses Report
        Admin->>API: resolveReport(id, "DISMISS")
        API-->>Admin: Keep Content + Mark DISMISSED
    end
```

*Figure 3.3: Content Reporting & Moderation Review Sequence*

---

## 4. Specific Requirements

### 4.1 Functional Requirements

| ID | Requirement | Description | Priority |
|---|---|---|---|
| **FR-01** | **Unified & Google Auth** | The system shall authenticate users via email/password or Google Identity Services (`@thapar.edu`), issuing a JWT token and automatically resolving `student`, `society`, or `admin` roles without exposing role-selection friction at login. | High |
| **FR-02** | **Filters Dropdown Engine** | The Feed header shall provide a compact **Filters** dropdown containing all category tags (`All`, `Tech`, `Non-Tech`, `Hackathon`, `Prize Pool`, `Certificate`, `Refreshments`, `Overnight`, `Cultural`, `Workshop`, `Free Entry`) with a one-click `Clear` reset. | High |
| **FR-03** | **Campus Buzz & Discussions** | Users shall view announcements, upvote posts/comments, and submit threaded replies displaying approved Society Flairs inside `PostDiscussionModal`. | High |
| **FR-04** | **Content Reporting** | Users shall be able to report any post (from `PostCard` or `PostDiscussionModal`) or any comment (from `PostDiscussionModal`) with a structured reason and optional details note. | High |
| **FR-05** | **Admin Moderation & Reports** | System Administrators (`tkorde_be@thapar.edu` / `admin`) shall view all pending society applications, all posts, and the **Reported Content** queue to either dismiss reports or delete offending posts/comments. | High |
| **FR-06** | **Grouped Campus Map** | The Explore view shall render the static TIET campus map using Leaflet `CRS.Simple` (`90°` default rotation, `0°/90°/180°/270°` cycling), overlay zoom/reset controls (`z-index: 1000`), and **15 grouped campus clusters** across `Hostels`, `Academic`, `Society Hub`, `Food`, `Sports`, and `Recreational`. | High |
| **FR-07** | **Event-to-Place Linking** | Users on the Explore view shall view events linked to any map cluster and link existing events, create & link new events, or unlink events from any campus place across both desktop sidebar and mobile `BottomSheet`. | High |
| **FR-08** | **Saved Calendar & Privacy** | Students shall register for or save events, view upcoming items (date, venue, status) in the Profile **Saved & Registered Events** card, and configure 3-tier schedule visibility (`Only Me`, `Close Friends`, `All Friends`). | High |
| **FR-09** | **Optional Society Flair** | Students shall optionally request a society flair (`EB`, `Core`, or `Member`) via a collapsible add-on card; flair requests shall route for approval to the hierarchy tier immediately above (`Society Account -> EB -> Core/EC -> Member`). | Medium |
| **FR-10** | **Society Application Workflow** | Students leading a club shall be able to expand a collapsible **Apply for Official Society Account** card on Profile to submit club details and logo for Admin approval. | Medium |
| **FR-11** | **Account Perspective Switcher** | The Profile page shall provide a **View Website As** switcher (`Student`, `Society`, `Admin`, plus active society selector) updating navigation tabs, feed posting permissions, and profile views immediately. | Medium |
| **FR-12** | **Offline Fallback & Recovery** | When the backend API is unreachable, API clients shall fall back seamlessly to `MockStore` (`localStorage`), and React `ErrorBoundary` shall catch rendering faults with a one-click reload action. | High |

### 4.2 Non-Functional Requirements

#### Performance Requirements
- **NFR-01 (Initial Render):** First Contentful Paint (FCP) shall occur in `<= 1.5 s` on standard 4G mobile connections, keeping gzipped main JS chunks below `250 KB`.
- **NFR-02 (Interaction Latency):** Local category filtering, map cluster selection, and modal transitions shall respond in `< 50 ms`; REST API reads (`/api/posts`, `/api/events`, `/api/map/pins`) shall respond in `< 100 ms` under typical campus load.

#### Security & Privacy Requirements
- **NFR-03 (Credential Security):** Passwords stored by the FastAPI backend must be salted and hashed with `bcrypt`; sessions use signed HS256 JWT tokens.
- **NFR-04 (Role-Based Access Control):** Only verified `society` and `admin` accounts may publish official society announcements or approve higher-tier society flairs; only `admin` accounts access `/api/admin/*` and the Admin tab.
- **NFR-05 (Schedule Privacy):** Calendar visibility (`NO_ONE`, `CLOSE_FRIENDS`, `EVERY_FRIEND`) must be respected when exposing student event attendance to peers.

#### Usability, Reliability & Maintainability
- **NFR-06 (Responsive Design System):** Consistent clean white surface (`#FFFFFF`), coral primary accents (`#FF385C`), and legible typography across mobile viewports and multi-column desktop grids.
- **NFR-07 (Availability & Fault Tolerance):** Dual-path `apiClient` + `MockStore` architecture ensures uninterrupted demonstrability and resilience against temporary backend downtime.
- **NFR-08 (CI/CD Verification):** Every commit pushed to `main` must pass GitHub Actions **CampusPulse CI** (`npm ci`, `npm run build`, Python `import main, models, schemas, database`, and `mkdocs build --strict`).

---

## 5. Constraints, Assumptions & Business Rules

### 5.1 Technical, Institutional & Operational Constraints
1. **Static Map CRS vs. Live Tile APIs:** To eliminate external basemap API failures, watermarks, and network latency, the Explore view relies on pre-calibrated static TIET map image overlays (`1024 x 576` / `576 x 1024` pixels) mapped onto `L.CRS.Simple` coordinates rather than global WGS84 GPS tiles.
2. **Google OAuth Configuration Constraint:** Live Google Sign-In via Google Identity Services requires a valid Web OAuth Client ID (`VITE_GOOGLE_CLIENT_ID` or entered via the login setup dialog) authorized for the deployment origin (e.g., `http://localhost:5173`).
3. **Async SQLAlchemy Dependency Constraint:** The Python backend uses `sqlalchemy.ext.asyncio` and strictly requires `sqlalchemy[asyncio]` and `greenlet` in `code/server/requirements.txt` and `pyproject.toml`.
4. **Dual Frontend Source Mirroring:** Because both `code/src` and `code/client/src` exist in the repository structure, frontend updates must remain synchronized across both trees.
5. **Academic & CI/CD Delivery Constraint:** All features and documentation must follow UCS503P iterative delivery milestones and pass strict `mkdocs` validation without broken links.

### 5.2 Assumptions & Dependencies
- **University Domain:** Users primarily authenticate with `@thapar.edu` institutional email addresses.
- **Browser Storage Availability:** Offline fallback (`MockStore`) assumes `window.localStorage` is enabled in the user's browser.
- **Third-Party Libraries:** Relies on `leaflet`, `react-leaflet`, `framer-motion`, `lucide-react`, `fastapi`, `sqlalchemy`, and Google's `https://accounts.google.com/gsi/client` script.

### 5.3 Business Rules
1. **Official Society Posting:** Only verified `society` accounts (or `admin`) may publish official Campus Buzz posts.
2. **Hierarchical Flair Authority:** A flair tier may only be approved by the tier immediately above it (`Official Society Account -> EB -> Core/EC -> Member`).
3. **Calendar Default:** Newly provisioned accounts default calendar visibility to `CLOSE_FRIENDS` unless changed by the user.
4. **Moderation Resolution:** Deleting a reported post or comment automatically transitions matching pending `REPORTS` entries to `RESOLVED`.

---

## 6. Future Evolution
- **Live Server-Side Persistence for Reports & Event-Pin Links:** Persist `reports` and `linked_pin_id` columns natively in SQLAlchemy (`models.py`) and PostgreSQL alongside the existing client-side `MockStore`.
- **Campus Walking Pathfinding:** Add weighted graph shortest-path routing (`A*` / `Dijkstra`) between the 15 grouped campus clusters.
- **Real-Time Web Push Alerts:** Service worker notifications for event registration reminders, flair approvals, and admin moderation updates.
