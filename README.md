# Inventory Management System

React (Frontend) + Node.js/Express (Backend) + SQLite (Database)

## Local setup

### Backend
cd backend
npm install
npm run dev

### Frontend
cd frontend
npm install
npm start

Set environment:
frontend/.env: REACT_APP_API_BASE=http://localhost:5000
backend/.env: PORT=5000 (optional)

## API Endpoints
GET /api/products
GET /api/products/search?name=...
GET /api/products/:id/history
POST /api/products
PUT /api/products/:id
POST /api/products/import  (multipart form-data, field name: csvFile)
GET /api/products/export   (returns CSV)
