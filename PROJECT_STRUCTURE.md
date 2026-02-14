# InsightForge Project Structure

## Overview
This document outlines the current project structure and organization.

## Directory Layout

```
insightforge/
├── frontend/                 # Next.js application
│   ├── app/                 # App Router pages
│   │   ├── page.tsx        # Landing page
│   │   ├── layout.tsx      # Root layout
│   │   └── globals.css     # Global styles
│   ├── public/             # Static assets
│   ├── package.json
│   └── next.config.ts
│
├── backend/                 # NestJS API
│   ├── src/
│   │   ├── main.ts         # Application entry point (port 3001, CORS enabled)
│   │   ├── app.module.ts   # Root module
│   │   ├── app.controller.ts  # Health check endpoint
│   │   └── app.service.ts
│   ├── test/               # E2E tests
│   ├── package.json
│   └── nest-cli.json
│
├── docker-compose.yml       # PostgreSQL + Redis services
├── .env.example            # Environment template
├── .gitignore
├── start.sh                # Quick start script
└── README.md
```

## Current State

### ✅ Completed
- [x] Project initialized with Next.js and NestJS
- [x] Backend running on port 3001 with CORS
- [x] Frontend running on port 3000
- [x] Health check endpoint (`GET /health`)
- [x] Premium landing page with feature showcase
- [x] API status indicator in frontend
- [x] Docker Compose configuration for services
- [x] Environment configuration template
- [x] Quick start script

### 🔄 Next Steps
1. Set up Prisma with PostgreSQL
2. Create database schema (users, organizations, uploads, etc.)
3. Implement authentication (JWT)
4. Add file upload endpoint
5. Set up Redis for queues
6. Create first API endpoints

## Development Workflow

### Starting the Application

**Option 1: Using the start script**
```bash
./start.sh
```

**Option 2: Manual start**
```bash
# Terminal 1 - Backend
cd backend
npm run start:dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### URLs
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

### With Docker Services
```bash
docker compose up -d        # Start PostgreSQL & Redis
docker compose down         # Stop services
docker compose logs -f      # View logs
```

## Tech Stack Details

### Frontend
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Port**: 3000

### Backend
- **Framework**: NestJS 11
- **Language**: TypeScript
- **Port**: 3001
- **Features**: CORS enabled for localhost:3000

### Infrastructure (Planned)
- **Database**: PostgreSQL 16
- **Cache/Queue**: Redis 7
- **ORM**: Prisma (to be configured)

## Key Files

### Configuration
- `docker-compose.yml` - Local development services
- `.env.example` - Environment variables template
- `frontend/next.config.ts` - Next.js configuration
- `backend/nest-cli.json` - NestJS CLI configuration

### Entry Points
- `frontend/app/page.tsx` - Landing page
- `backend/src/main.ts` - Backend server

### Scripts
- `start.sh` - Quick start helper script

## Notes

- Backend automatically enables CORS for frontend
- Health check endpoint returns service status and timestamp
- Frontend includes live API connection status indicator
- No database connection yet (Prisma not configured)
- Docker services defined but not required for basic development
