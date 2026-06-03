# StockFlow — Inventory & Order Management System

A full-stack Inventory & Order Management system built with **React**, **FastAPI**, **PostgreSQL**, and **Docker**.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6 |
| Backend | Python 3.12, FastAPI |
| Database | PostgreSQL 16 |
| Containerization | Docker + Docker Compose |

---

## Project Structure

```
inventory-system/
├── backend/
│   ├── main.py          # FastAPI app + route handlers
│   ├── models.py        # SQLAlchemy ORM models
│   ├── schemas.py       # Pydantic request/response schemas
│   ├── crud.py          # Database operations
│   ├── database.py      # DB connection setup
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .dockerignore
├── frontend/
│   ├── src/
│   │   ├── api/index.js      # Axios API client
│   │   ├── pages/
│   │   │   ├── Dashboard.js
│   │   │   ├── Products.js
│   │   │   ├── Customers.js
│   │   │   └── Orders.js
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   ├── public/index.html
│   ├── nginx.conf
│   ├── Dockerfile
│   └── .dockerignore
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Local Development

### Prerequisites
- Docker Desktop installed and running
- Git

### Steps

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd inventory-system

# 2. Copy and configure env
cp .env.example .env

# 3. Start all services
docker compose up --build

# App is now running:
# Frontend → http://localhost:3000
# Backend API → http://localhost:8000
# API Docs → http://localhost:8000/docs
```

---

## API Reference

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/products` | Create product |
| GET | `/products` | List all products |
| GET | `/products/{id}` | Get product by ID |
| PUT | `/products/{id}` | Update product |
| DELETE | `/products/{id}` | Delete product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/customers` | Create customer |
| GET | `/customers` | List all customers |
| GET | `/customers/{id}` | Get customer by ID |
| DELETE | `/customers/{id}` | Delete customer |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/orders` | Create order |
| GET | `/orders` | List all orders |
| GET | `/orders/{id}` | Get order by ID |
| DELETE | `/orders/{id}` | Cancel order |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard` | Summary stats + low-stock items |

---

## Business Logic

- **Unique SKU**: Every product must have a unique SKU code
- **Unique Email**: Customer emails must be unique
- **Stock validation**: Orders are rejected if stock is insufficient
- **Auto stock deduction**: Placing an order reduces product quantity
- **Auto total calculation**: Backend calculates order total from unit prices
- **Stock restoration**: Cancelling an order restores product stock
- **Non-negative quantity**: Product quantity cannot go below 0

---

## Deployment Guide

### Backend → Render

1. Go to [render.com](https://render.com) → New → Web Service
2. Connect your GitHub repository
3. Set the following:
   - **Root Directory**: `backend`
   - **Runtime**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Add Environment Variables:
   - `DATABASE_URL` → your PostgreSQL connection string (use Render's managed DB or Railway)
5. Deploy. Note your backend URL (e.g. `https://stockflow-api.onrender.com`)

> **Tip**: Create a free PostgreSQL database on Render or Railway and use its connection string.

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repository
3. Set:
   - **Framework**: Create React App
   - **Root Directory**: `frontend`
4. Add Environment Variable:
   - `REACT_APP_API_URL` → your Render backend URL
5. Deploy → Vercel gives you a public URL

### Alternative: Railway (full-stack on one platform)

1. Go to [railway.app](https://railway.app) → New Project
2. Deploy from GitHub
3. Add a PostgreSQL plugin
4. Set environment variables for backend and frontend services
5. Railway auto-detects Dockerfiles and deploys both services

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `POSTGRES_USER` | DB username | `postgres` |
| `POSTGRES_PASSWORD` | DB password | `postgres` |
| `POSTGRES_DB` | DB name | `inventory` |
| `DATABASE_URL` | Full PostgreSQL URL | auto-built |
| `REACT_APP_API_URL` | Backend API URL | `http://localhost:8000` |

---

## Features

### Dashboard
- Total products / customers / orders counts
- Low stock alert (products with ≤ 10 units)

### Product Management
- Add, edit, delete products
- SKU uniqueness enforced
- Color-coded stock levels (green / amber / red)

### Customer Management
- Add, delete customers
- Email validation and uniqueness

### Order Management
- Create multi-item orders
- Real-time stock availability shown in dropdown
- Auto total calculation
- View detailed order breakdown
- Cancel orders (restores stock)
