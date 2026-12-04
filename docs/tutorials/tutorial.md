# CherryCare Tutorial: Getting Started & End-to-End Workflow

This tutorial walks you through setting up CherryCare locally, registering a patient account, submitting a healthcare financing application, and reviewing it as an administrator.

## 1. Prerequisites

Ensure the following services and tools are installed on your machine:

- **Node.js** >= 20.19 and **npm** >= 10
- **PostgreSQL** 14+ (or Docker)
- **Redis** 7+ (or Docker)

## 2. Environment Setup

Clone the repository and install all monorepo dependencies from the root folder:

```bash
git clone https://github.com/gunahkarVergi/cherrycare.git
cd cherrycare
npm install
```

Configure the environment variables for both workspaces:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Start PostgreSQL and Redis (example using Docker):

```bash
docker run -d --name cherrycare-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=cherrycare -p 5432:5432 postgres:15
docker run -d --name cherrycare-redis -p 6379:6379 redis:7
```

Initialize the database tables using the SQL schema provided in the root [`README.md`](../../README.md#-database-schema).

## 3. Running the Application

Open two terminal windows in the repository root:

```bash
# Terminal 1: Start the Express & Socket.IO backend (http://localhost:5000)
npm run dev:backend

# Terminal 2: Start the React & Vite frontend (http://localhost:5173)
npm run dev:frontend
```

Verify the backend health endpoint:

```bash
curl http://localhost:5000/ping
```

## 4. End-to-End User Workflow (API Example)

### Step 1: Register a New User
```bash
curl -X POST http://localhost:5000/api/users/signup \
  -H "Content-Type: application/json" \
  -d '{"first_name": "Marie", "last_name": "Curie", "email": "marie@cherrycare.io", "password": "StrongPassword123!"}'
```

### Step 2: Submit a Healthcare Financing Application
Replace `<TOKEN>` with the JWT received in Step 1:

```bash
curl -X POST http://localhost:5000/api/financing-applications/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"service_name": "Dental Implant", "reason": "Restorative dental treatment", "payment_plan": "12 months installment"}'
```

### Step 3: Track Your Applications
```bash
curl http://localhost:5000/api/financing-applications/my \
  -H "Authorization: Bearer <TOKEN>"
```

## 5. Quality Checks & Reference Documentation

```bash
npm run lint    # Run ESLint across backend and frontend
npm test        # Execute unit tests (JWT & Auth middleware)
npm run docs    # Generate HTML reference docs into docs/reference/
```
