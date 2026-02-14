# InsightForge 🚀

High-performance, AI-powered analytics SaaS for small businesses. InsightForge transforms raw CSV/Excel data into actionable insights through interactive dashboards and natural language queries.

## ✨ Features

- **AI-Powered Analysis**: Chat with your business data using advanced RAG (Retrieval-Augmented Generation).
- **Data Visualization**: Instant, interactive dashboards for revenue, trends, and KPIs.
- **File Support**: Seamless processing of CSV and Excel (`.xlsx`, `.xls`) files.
- **Secure Authentication**: Enterprise-grade security with JWT and Role-Based Access Control (RBAC).
- **Modern UI**: Specialized Glassmorphism design with Dark/Light mode support.

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4, Glassmorphism UI
- **State Management**: Zustand, React Query
- **Icons**: Lucide React

### Backend
- **Framework**: NestJS
- **Language**: TypeScript
- **Database**: PostgreSQL (via Prisma ORM)
- **Caching & Queues**: Redis
- **Authentication**: Passport.js (JWT, OAuth)
- **File Processing**: `multer`, `xlsx`, `csv-parse`

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **AI Integration**: OpenAI / Anthropic API

## 🚀 Getting Started

Follow these steps to set up the project locally.

### Prerequisites

Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Docker](https://www.docker.com/) & Docker Compose
- [Git](https://git-scm.com/)

### Quick Start (Linux/Mac)

We provide a helper script to initialize the project, check for Docker, and install dependencies:

```bash
./start.sh
```
Follow the on-screen instructions to start the services.

---

### Manual Setup Guide

If you prefer to set up manually or are on Windows:

#### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/insightforge.git
cd insightforge
```

#### 2. Environment Setup

**Backend:**
Navigate to the backend directory and copy the example environment file:

```bash
cd backend
cp .env.example .env
```
*Note: Open `.env` and add your `OPENAI_API_KEY` and update database credentials if necessary.*

**Frontend:**
The frontend defaults to `http://localhost:3001` for the API. To customize:

```bash
cd frontend
# Create .env.local if needed
echo "NEXT_PUBLIC_API_URL=http://localhost:3001" > .env.local
```

#### 3. Start Infrastructure

Start PostgreSQL and Redis using Docker:

```bash
# From project root
docker-compose up -d
```

#### 4. Backend Setup & Run

```bash
cd backend
npm install
npx prisma migrate dev  # Initialize database schema
npm run start:dev       # Start backend server
```
*Backend runs on: http://localhost:3001*

#### 5. Frontend Setup & Run

```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on: http://localhost:3000*

## 🔑 Environment Variables

Key variables required for the application:

| Component | Variable | Description |
|-----------|----------|-------------|
| **Backend** | `DATABASE_URL` | PostgreSQL connection string |
| **Backend** | `REDIS_URL` | Redis connection string |
| **Backend** | `JWT_SECRET` | Secret key for signing tokens |
| **Backend** | `OPENAI_API_KEY` | API Key for AI features |
| **Frontend** | `NEXT_PUBLIC_API_URL` | URL of the backend API |

*See `backend/.env.example` for a complete list including AWS S3, Email, and OAuth configs.*

## 🤝 Contributing & Deployment

### Pushing to GitHub

1. **Stage Changes**:
   ```bash
   git add .
   ```

2. **Commit**:
   ```bash
   git commit -m "feat: description of your changes"
   ```

3. **Push**:
   ```bash
   git push origin main
   ```

### Deployment

- **Frontend**: Recommended deployment on **Vercel**.
- **Backend**: Recommended deployment on **Railway**, **Render**, or **AWS ECS**.
- **Database**: Managed PostgreSQL (e.g., Supabase, Neon, AWS RDS).

## 📄 License

Proprietary - All rights reserved.
