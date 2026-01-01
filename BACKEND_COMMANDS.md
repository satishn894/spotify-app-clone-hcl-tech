# Backend Running Commands

## Quick Start - Run Backend Server

### Step 1: Navigate to backend directory
```powershell
cd backend\mysite
```

### Step 2: Create and activate virtual environment (if not already created)
```powershell
python -m venv venv
venv\Scripts\activate
```

### Step 3: Install dependencies (if not already installed)
```powershell
pip install Django==5.2.7 djangorestframework djangorestframework-authtoken corsheaders
```

### Step 4: Run migrations (first time setup)
```powershell
python manage.py migrate
```

### Step 5: Create superuser (optional, for admin access)
```powershell
python manage.py createsuperuser
```

### Step 6: Run the development server
```powershell
python manage.py runserver 0.0.0.0:8000
```

The backend will be available at: `http://127.0.0.1:8000`

---

## Alternative: All-in-one commands

### If virtual environment already exists:
```powershell
cd backend\mysite
venv\Scripts\activate
python manage.py runserver 0.0.0.0:8000
```

### If virtual environment needs to be activated and server started:
```powershell
cd backend\mysite
.\venv\Scripts\Activate.ps1
python manage.py runserver
```

---

## Notes:
- The server runs on port 8000 by default
- API endpoints will be available at: `http://127.0.0.1:8000/api/`
- Admin panel: `http://127.0.0.1:8000/admin/`
- The backend expects the frontend to run on `http://localhost:5173` (Vite default)

