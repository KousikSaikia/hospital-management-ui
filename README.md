# Hospital Management System - UI

React frontend for the Hospital ERP system.

## Stack
- React 18
- Vite
- Tailwind CSS
- React Router v6
- Axios
- Lucide React (icons)

## Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

The app runs on `http://localhost:5173` and proxies API calls to `http://localhost:8000`.

## Authentication
- Login with doctor credentials
- JWT token stored in localStorage
- Protected routes redirect to login if not authenticated
- Role-based access: ADMIN and DOCTOR
