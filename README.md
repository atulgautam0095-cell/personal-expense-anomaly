# Personal Expense Anomaly Detection

A complete full-stack implementation based on the uploaded SRS/research PDF. The project uses React, Node.js/Express, MongoDB, Chart.js-style visual analytics (implemented with Recharts), and a Python Scikit-learn ML service for Isolation Forest anomaly detection.

## Features

- Registration/login with JWT and bcrypt password hashing
- Dashboard: income, expenses, balance, budget usage, anomalies, financial health score, savings progress
- Expense CRUD with categories, filters, search and payment method
- Income CRUD
- Monthly/category budgets with threshold alerts
- Isolation Forest anomaly detection with human-readable explanations
- Forecasting endpoint using linear regression over monthly spending
- Financial health score
- Savings goals and progress tracking
- Recurring expense detection
- Personalized recommendations
- Reports: PDF and CSV
- Notifications
- CSV import
- Admin dashboard and user management
- Responsive SPA layout
- Receipt upload UI with manual verification workflow (OCR endpoint is intentionally left as a pluggable adapter)

## Stack

- Frontend: React + Vite + React Router + Recharts
- Backend: Node.js + Express + Mongoose
- Database: MongoDB
- ML: Python + FastAPI + scikit-learn
- Reports: PDFKit + json2csv
- Auth: JWT + bcryptjs

## Run locally

### Option A: Docker

1. Install Docker Desktop.
2. Run:

```bash
docker compose up --build
```

3. Open http://localhost:5173

Demo admin credentials:
- Email: admin@example.com
- Password: Admin@123

### Option B: without Docker

1. Start MongoDB locally.
2. ML service:

```bash
cd ml
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

3. Backend:

```bash
cd server
npm install
npm run seed
npm run dev
```

4. Frontend:

```bash
cd client
npm install
npm run dev
```

## Environment

Backend `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/expense_anomaly
JWT_SECRET=change-this-in-production
ML_SERVICE_URL=http://localhost:8000
CLIENT_URL=http://localhost:5173
```

Frontend `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Architecture

Browser -> React SPA -> Express REST API -> MongoDB
                              |
                              -> Python FastAPI ML service -> Isolation Forest / Linear Regression

The SRS specifies MongoDB, Node.js, React/Angular, Chart.js and Scikit-learn, and calls for registration, expense/income management, budgets, anomaly detection, explanations, dashboard analytics, health scoring, savings goals, recurring expense detection, recommendations, PDF/CSV reports and notifications. This implementation maps those requirements to working application modules.
