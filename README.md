# LPU Merit360

**AI-powered Merit & Scholarship Management System for Lovely Professional University**

A full-stack application with:
- 🐍 **Django** backend (REST API, admin panel, scholarship engine)
- ⚛️ **React + Vite** frontend (Student / Officer / Admin portals)
- 🤖 **Google Gemini AI** for document OCR, chat assistant & scholarship explanation

---

## Project Structure

```
lpu-merit360/
├── backend/                    ← Django project (Python 3.11+)
│   ├── manage.py
│   ├── requirements.txt
│   ├── lpu_merit360/           ← Django settings package
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   └── asgi.py
│   └── api/                    ← Django REST Framework app
│       ├── models.py           ← Student, Document, ScholarshipRule, AuditLog
│       ├── views.py            ← All API endpoints (verify, chat, scholarship…)
│       ├── serializers.py
│       ├── urls.py
│       ├── admin.py
│       ├── scholarship_engine.py  ← Pure Python scholarship calculator
│       └── migrations/
│
├── frontend/                   ← React + Vite (Tailwind CSS)
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   │   ├── student/        StudentPortal.jsx, DigiLockerModal.jsx…
│   │   │   ├── officer/        OfficerPortal.jsx
│   │   │   ├── admin/          AdminDashboard.jsx
│   │   │   ├── chat/           GenAiAssistant.jsx
│   │   │   ├── layout/         Header.jsx, Footer.jsx
│   │   │   ├── modals/
│   │   │   ├── notifications/
│   │   │   └── three/          3D campus viewer
│   │   ├── data/mockData.js
│   │   ├── services/api.js     ← Calls Django REST API
│   │   └── utils/scholarshipEngine.js
│   ├── index.html
│   ├── vite.config.js          ← Proxies /api → Django :8000
│   └── package.json
│
├── .env                        ← API keys (not committed)
├── .gitignore
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/maps-config/` | Returns Maps API key |
| POST | `/api/verify-document/` | Gemini OCR document verification |
| POST | `/api/chat/` | Multilingual GenAI assistant |
| POST | `/api/explain-scholarship/` | AI scholarship explanation |
| POST | `/api/campus-grounding/` | Google Maps campus search |
| POST | `/api/calculate-scholarship/` | Pure rules-engine calculation |
| GET/POST | `/api/students/` | List / create students |
| GET/PUT/DELETE | `/api/students/<id>/` | Student CRUD |
| GET/POST | `/api/students/<id>/documents/` | Documents per student |
| PATCH | `/api/documents/<id>/review/` | Officer approve/reject |
| GET/POST | `/api/rules/` | Scholarship rules (admin) |
| GET | `/api/audit-logs/` | Immutable audit trail |
| — | `/admin/` | Django admin panel |

---

## Quick Start

### 1. Backend (Django)

```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
# → http://localhost:8000
# → http://localhost:8000/admin/
```

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173  (proxies /api to Django :8000)
```

### 3. Environment Variables (.env in root)

```env
GEMINI_API_KEY=your_gemini_api_key
VITE_GOOGLE_MAPS_API_KEY=your_maps_api_key
DJANGO_SECRET_KEY=your_django_secret_key
DEBUG=True
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Three.js |
| Backend | Python 3.11, Django 5, Django REST Framework |
| Database | SQLite (dev) → PostgreSQL / MongoDB (prod) |
| AI | Google Gemini 1.5 Flash (OCR, Chat, Explanation) |
| Maps | Google Places API / Maps Grounding |
