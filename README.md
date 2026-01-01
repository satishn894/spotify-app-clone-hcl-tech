
# Spotify Clone (React + Vite frontend · Django backend)

This repository contains a small Spotify-like demo app: a React + Vite frontend and a Django REST backend (with token/session auth). It is intended as a local development project and is not production-ready.

**Quick summary**
- Frontend: Vite + React (React Router, Tailwind configured)
- Backend: Django (REST framework + token auth, CORS enabled)

## Repository layout
- `frontend/` — React + Vite frontend application
  - `index.html`, `src/` — frontend entry, React app and components
  - `package.json`, `vite.config.js`, `tailwind.config.js` — frontend tooling and scripts
  - `public/`, `auth-page/` — some static/demo auth pages
- `backend/` — Django backend application
  - `mysite/` — Django project
  - `mysite/db.sqlite3` — local SQLite database used by Django

## Prerequisites
- Node.js (recommended >= 18) and npm/yarn
- Python 3.11+ (Django 5.x requires Python 3.11+)

## Frontend — install & run
1. Navigate to the frontend directory and install dependencies:

```
cd frontend
npm install
```

2. Start the Vite dev server:

```
npm run dev
```

Open the app at `http://localhost:5173` (Vite default).

Useful npm scripts (see `frontend/package.json`):
- `dev` : runs the Vite dev server
- `build` : builds a production bundle
- `preview` : serves the built output

Notes: the frontend expects the API to be available at `http://127.0.0.1:8000` by default — change the `API_BASE` constant in `frontend/src/components/AuthForm.jsx` if needed.

## Backend (Django) — install & run
1. Navigate to the backend directory, create a virtual environment and install minimal dependencies:

```
cd backend/mysite
python -m venv venv
venv\Scripts\activate    # Windows
pip install Django==5.2.7 djangorestframework djangorestframework-authtoken corsheaders
```

2. Apply migrations and create a superuser:

```
python manage.py migrate
python manage.py createsuperuser
```

3. Run the development server:

```
python manage.py runserver 0.0.0.0:8000
```

By default the Django settings have `DEBUG = True` and include CORS configuration that allows Vite (`http://localhost:5173`) to call the API.

Auth endpoints used by the frontend (see `frontend/src/components/AuthForm.jsx`):
- `POST /api/accounts/login/`  — login
- `POST /api/accounts/signup/` — signup

Ensure the API is running on port 8000 before trying to log in from the frontend.

## Notable files
- `frontend/package.json` : frontend deps & scripts
- `frontend/vite.config.js` : Vite config
- `frontend/src/components/AuthForm.jsx` : login/signup client side code (set `API_BASE` here)
- `frontend/src/context/PlayerContext.jsx` : player state & audio logic
- `backend/mysite/mysite/settings.py` : Django settings (CORS, REST framework)

## Security & production notes
- `SECRET_KEY` is present in `backend/mysite/mysite/settings.py` and `DEBUG` is enabled; do not use this configuration in production.
- CORS is permissive for development; tighten origins before deployment.

## Running frontend + backend together
1. Start Django on port 8000 (from `backend/mysite/` directory, see above)
2. Start Vite dev server (from `frontend/` directory: `npm run dev`) — the frontend will make API calls to the backend

## Need help / next steps
- If you want, I can:
	- generate a `requirements.txt` and `dev` npm script to run both servers concurrently,
	- add a `.env` and update `settings.py` to load secrets from env vars,
	- or run the dev servers here to verify everything starts correctly.

---
Updated README to include run/install instructions and notable files.

