# OmniDesk CRM — Customer Ticketing & Solution Management System

A full-stack, enterprise-grade CRM Support & Ticketing System built with **Python Django REST Framework** and **React + Vite**.

Designed specifically for CRM customer query lifecycles, enabling clients to submit queries/tickets for **Bugs & Defects**, **New Features**, **Change Requests**, and **Support & Maintenance Work**, while empowering support teams and administrators to track SLAs, communicate with customers, assign agents, and provide verified solutions.

---

## 🌟 Key Features

### 1. Dual-Portal Experience
- **Customer Support Portal**:
  - Intuitive ticket submission form with category selection (Bug, Feature, Change Request, Support/Maintenance, General Query).
  - Priority selector (Low, Medium, High, Urgent).
  - Live query tracking by ticket number or customer email.
  - Interactive discussion thread to respond to support staff inquiries.
  - Prominent **Solution Resolution Display** when an engineer solves their query.
- **Support & Admin Desk**:
  - Real-time KPI & Metrics Dashboard: Total tickets, Open/In-Progress, Bug counts, Maintenance tasks, and Resolution Rate %.
  - Multi-dimensional filters (Filter by Status, Query Type, Priority, and Search text across title, description, customer, company, and ticket number).
  - Quick action controls to update Status (Open, In Progress, Waiting on Customer, Resolved, Closed) and Priority.
  - Agent assignment tracking.
  - **Official Solution Publisher**: Resolves tickets directly with clear step-by-step resolution notes.
  - **Internal Notes**: Staff-only private comments that remain hidden from customers.
  - Full **Activity Audit Trail**: Chronological history tracking every assignment, status change, and reply.

### 2. Django Admin Desk (`/admin/`)
- Pre-configured Django site administration at `http://localhost:5175/admin/` or `http://localhost:8001/admin/`.
- Pre-seeded with superuser:
  - **Username:** `admin`
  - **Password:** `admin123`
- Customized `TicketAdmin` with inline messaging and activity logs, list filters, search, and field groupings.

---

## 🏗️ Project Architecture

```
crm-ticket-system/
├── backend/
│   ├── .venv/                         # Isolated Python Virtual Environment
│   ├── crm_backend/                   # Django Project settings, URLs, WSGI
│   │   ├── settings.py                # CORS, REST Framework, DB configuration
│   │   └── urls.py                    # API and Admin routes
│   ├── tickets/                       # CRM Ticketing App
│   │   ├── models.py                  # Ticket, TicketMessage, TicketActivity models
│   │   ├── serializers.py             # DRF Serializers with nested relationships
│   │   ├── views.py                   # ModelViewSet with filters, stats & resolution actions
│   │   ├── admin.py                   # Custom Django Admin configuration
│   │   └── management/commands/
│   │       └── seed_data.py           # Database seeder with realistic tickets
│   ├── db.sqlite3                     # SQLite Database (Zero configuration)
│   ├── requirements.txt               # Locked Python dependencies
│   └── manage.py
├── frontend/
│   ├── src/
│   │   ├── api/ticketsApi.js          # REST API client
│   │   ├── components/
│   │   │   ├── Navbar.jsx             # Top bar with Dual Portal toggle & Django Admin link
│   │   │   ├── StatsOverview.jsx      # Metrics overview with KPI cards
│   │   │   ├── FilterBar.jsx          # Live search and multi-criteria filters
│   │   │   ├── TicketCard.jsx         # Card item with badges and solution preview
│   │   │   ├── TicketFormModal.jsx    # New ticket creation dialog
│   │   │   └── TicketDetailModal.jsx  # Full ticket manager with discussion & audit trail
│   │   ├── App.jsx                    # Core application controller
│   │   └── index.css                  # Modern glassmorphism CSS design system
│   ├── vite.config.js                 # Vite dev server with proxy to backend
│   └── package.json
└── README.md
```

---

## 🚀 Running the Project

Both servers are currently running and ready to use:

| Service | Local URL | Description |
| :--- | :--- | :--- |
| **Frontend Web App** | [http://localhost:5175](http://localhost:5175) | Complete CRM Portal (Customer & Admin views) |
| **Backend REST API** | [http://localhost:8001/api/tickets/](http://localhost:8001/api/tickets/) | Django REST Framework API |
| **Django Admin** | [http://localhost:5175/admin/](http://localhost:5175/admin/) *(or :8001/admin/)* | Django site administration (`admin` / `admin123`) |

### Manual Start Commands

#### 1. Backend (Django)
```bash
cd /home/rudra/.gemini/antigravity-ide/scratch/crm-ticket-system/backend
.venv/bin/python manage.py runserver 127.0.0.1:8001
```

#### 2. Frontend (React + Vite)
```bash
cd /home/rudra/.gemini/antigravity-ide/scratch/crm-ticket-system/frontend
npm run dev -- --host 127.0.0.1 --port 5175
```

---

## 📡 REST API Endpoints

- `GET /api/tickets/` - List all tickets (supports `?search=`, `?status=`, `?query_type=`, `?priority=`, `?customer_email=`).
- `POST /api/tickets/` - Create a new ticket.
- `GET /api/tickets/{id}/` - Retrieve full ticket details, messages, and audit trail.
- `PATCH /api/tickets/{id}/` - Update status, priority, or assignee.
- `POST /api/tickets/{id}/add_message/` - Post a response, internal note, or resolution solution.
- `GET /api/tickets/stats/` - Aggregate metrics (total, open, bugs, resolution rate %).
