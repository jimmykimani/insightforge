# InsightForge - Production Architecture

## System Architecture Overview

This document maps the complete production-grade architecture for InsightForge, covering all 9 critical areas of a senior full-stack system.

---

## 1️⃣ Frontend Architecture

### Tech Stack
- ✅ **Next.js 16** (App Router) - Initialized
- ✅ **TypeScript** - Configured
- ✅ **Tailwind CSS** - Configured
- 🔄 **Radix UI** - To be added (accessible components)
- 🔄 **Zustand** - State management (lightweight, better than Redux for this scale)
- 🔄 **TanStack Query (React Query)** - Server state management
- 🔄 **Zod** - Runtime validation

### Features to Implement

#### Phase 1: Authentication & Layout
- [ ] Login/Register pages
- [ ] Protected routes middleware
- [ ] Role-based UI rendering
- [ ] Session management
- [ ] OAuth (Google) integration

#### Phase 2: Dashboard Components
- [ ] Chart library (Recharts or Chart.js)
- [ ] Data tables with sorting/filtering
- [ ] Real-time data updates (WebSocket client)
- [ ] Dashboard layouts (grid system)

#### Phase 3: UX Polish
- [ ] Dark/light mode toggle (with persistence)
- [ ] Loading states & skeletons
- [ ] Error boundaries
- [ ] Toast notifications
- [ ] Accessibility (ARIA labels, keyboard navigation)

### Directory Structure
```
frontend/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── analytics/
│   │   ├── uploads/
│   │   └── chat/
│   └── api/              # API routes for auth callbacks
├── components/
│   ├── ui/               # Radix UI components
│   ├── charts/
│   ├── tables/
│   └── layout/
├── lib/
│   ├── api-client.ts     # Axios/fetch wrapper
│   ├── websocket.ts      # WebSocket client
│   └── utils.ts
├── hooks/
│   ├── useAuth.ts
│   ├── useWebSocket.ts
│   └── useTheme.ts
└── store/
    └── auth-store.ts     # Zustand store
```

---

## 2️⃣ Backend Architecture

### Tech Stack
- ✅ **NestJS** - Initialized
- ✅ **TypeScript** - Configured
- 🔄 **REST API** - Base setup done, need endpoints
- 🔄 **GraphQL** - Optional (REST first, GraphQL later if needed)
- 🔄 **WebSockets** - For real-time updates
- 🔄 **BullMQ + Redis** - Background job processing
- 🔄 **Rate Limiting** - API protection

### Features to Implement

#### Phase 1: Core Infrastructure
- [ ] Prisma ORM setup
- [ ] Database migrations
- [ ] JWT authentication module
- [ ] RBAC (Role-Based Access Control)
- [ ] Multi-tenant middleware

#### Phase 2: Business Logic
- [ ] User management (CRUD)
- [ ] Organization management
- [ ] CSV upload & parsing
- [ ] Data processing jobs
- [ ] Audit logging

#### Phase 3: Advanced Features
- [ ] WebSocket gateway
- [ ] Background job queues
- [ ] Rate limiting middleware
- [ ] API versioning
- [ ] Webhook support

### Directory Structure
```
backend/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── auth/
│   │   ├── auth.module.ts
│   │   ├── auth.service.ts
│   │   ├── auth.controller.ts
│   │   ├── guards/
│   │   │   ├── jwt.guard.ts
│   │   │   └── roles.guard.ts
│   │   └── strategies/
│   │       ├── jwt.strategy.ts
│   │       └── google.strategy.ts
│   ├── users/
│   │   ├── users.module.ts
│   │   ├── users.service.ts
│   │   └── users.controller.ts
│   ├── organizations/
│   ├── uploads/
│   ├── analytics/
│   ├── ai/
│   │   ├── ai.module.ts
│   │   ├── ai.service.ts
│   │   ├── embeddings.service.ts
│   │   └── chat.service.ts
│   ├── jobs/
│   │   ├── jobs.module.ts
│   │   ├── processors/
│   │   │   ├── csv-processor.ts
│   │   │   └── report-generator.ts
│   │   └── queues/
│   ├── websockets/
│   │   ├── websocket.gateway.ts
│   │   └── websocket.module.ts
│   ├── common/
│   │   ├── decorators/
│   │   ├── filters/
│   │   ├── interceptors/
│   │   ├── middleware/
│   │   │   ├── tenant.middleware.ts
│   │   │   └── rate-limit.middleware.ts
│   │   └── pipes/
│   ├── database/
│   │   ├── prisma.service.ts
│   │   └── migrations/
│   └── config/
│       ├── database.config.ts
│       ├── redis.config.ts
│       └── ai.config.ts
├── prisma/
│   └── schema.prisma
└── test/
```

---

## 3️⃣ Database Layer

### Tech Stack
- 🔄 **PostgreSQL 16** - Configured in Docker, needs Prisma
- 🔄 **Prisma ORM** - To be installed
- ✅ **Redis 7** - Configured in Docker
- 🔄 **pgvector** - For AI embeddings (PostgreSQL extension)

### Database Schema (Prisma)

#### Core Tables
1. **Users**
   - id, email, password_hash, name, role
   - created_at, updated_at, deleted_at (soft delete)
   - email_verified, last_login

2. **Organizations**
   - id, name, slug, plan (free/pro/enterprise)
   - settings (JSONB)
   - created_at, updated_at

3. **OrganizationMembers**
   - user_id, organization_id, role
   - invited_at, joined_at

4. **Uploads**
   - id, organization_id, user_id
   - filename, size, status (pending/processing/completed/failed)
   - s3_key, row_count
   - created_at, processed_at

5. **DataRows**
   - id, upload_id
   - data (JSONB)
   - embedding (vector) - for AI search
   - created_at

6. **Reports**
   - id, organization_id, type
   - data (JSONB)
   - generated_at

7. **AuditLogs**
   - id, user_id, organization_id
   - action, resource, metadata
   - ip_address, user_agent
   - created_at

8. **ChatMessages**
   - id, organization_id, user_id
   - message, response
   - context (JSONB)
   - created_at

### Indexing Strategy
```sql
-- Performance indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_uploads_org_status ON uploads(organization_id, status);
CREATE INDEX idx_data_rows_upload ON data_rows(upload_id);
CREATE INDEX idx_audit_logs_org_created ON audit_logs(organization_id, created_at DESC);

-- Vector similarity search
CREATE INDEX idx_data_rows_embedding ON data_rows USING ivfflat (embedding vector_cosine_ops);
```

### Migration Strategy
- Prisma migrations for schema changes
- Seed data for development
- Backup before migrations in production
- Rollback plan for each migration

---

## 4️⃣ AI Integration (Competitive Edge)

### Tech Stack
- 🔄 **OpenAI API** (GPT-4 for chat, text-embedding-3-small for vectors)
- 🔄 **LangChain** - Prompt engineering & chains
- 🔄 **pgvector** - Vector storage in PostgreSQL
- 🔄 **Alternative**: Pinecone or Weaviate (if scale demands)

### AI Features

#### 1. Natural Language Queries
```typescript
// User asks: "Why did sales drop last week?"
// System:
// 1. Embed question
// 2. Find similar data rows (vector search)
// 3. Analyze trends
// 4. Generate natural language answer
```

#### 2. Auto-Generated Reports
- Weekly summary emails
- Anomaly detection
- Trend analysis
- Predictive insights

#### 3. AI Chat Assistant
- Trained on organization's data
- Context-aware responses
- Cites sources (which CSV, row)
- Conversational memory

#### 4. Semantic Search
- Search across all uploads
- "Find all transactions over $10k"
- Natural language filters

### Architecture
```
User Question
    ↓
Embedding Service (OpenAI)
    ↓
Vector Search (pgvector)
    ↓
Context Retrieval (top K results)
    ↓
LLM Prompt (GPT-4 + context)
    ↓
Response Generation
    ↓
User
```

### Implementation Files
```
backend/src/ai/
├── ai.module.ts
├── services/
│   ├── openai.service.ts      # API wrapper
│   ├── embeddings.service.ts  # Vector generation
│   ├── chat.service.ts        # Conversational AI
│   └── analytics.service.ts   # Data analysis
├── prompts/
│   ├── system-prompts.ts
│   └── templates.ts
└── utils/
    ├── vector-search.ts
    └── context-builder.ts
```

---

## 5️⃣ Infrastructure & Cloud

### Tech Stack
- ✅ **Docker** - Compose file created
- 🔄 **Nginx** - Reverse proxy (production)
- 🔄 **AWS/DigitalOcean** - Deployment target
- 🔄 **Terraform** - Infrastructure as Code

### Components

#### Development (Current)
```
localhost:3000 → Frontend (Next.js)
localhost:3001 → Backend (NestJS)
localhost:5432 → PostgreSQL
localhost:6379 → Redis
```

#### Production Architecture
```
Internet
    ↓
Cloudflare CDN
    ↓
Load Balancer (AWS ALB / DigitalOcean LB)
    ↓
Nginx (Reverse Proxy)
    ├─→ Frontend (Next.js) - Multiple instances
    └─→ Backend (NestJS) - Multiple instances
         ↓
    PostgreSQL (RDS / Managed DB)
         ↓
    Redis (ElastiCache / Managed Redis)
         ↓
    S3 (File Storage)
```

### Docker Setup

#### Development
```yaml
# Current docker-compose.yml
services:
  postgres:
  redis:
```

#### Production (docker-compose.prod.yml)
```yaml
services:
  nginx:
    image: nginx:alpine
    ports: ["80:80", "443:443"]
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
  
  frontend:
    build: ./frontend
    environment:
      - NODE_ENV=production
  
  backend:
    build: ./backend
    environment:
      - NODE_ENV=production
    depends_on:
      - postgres
      - redis
```

### Terraform Structure
```
terraform/
├── main.tf
├── variables.tf
├── outputs.tf
├── modules/
│   ├── networking/
│   ├── compute/
│   ├── database/
│   └── storage/
└── environments/
    ├── staging/
    └── production/
```

---

## 6️⃣ CI/CD Pipeline

### Tech Stack
- 🔄 **GitHub Actions** - Primary CI/CD
- 🔄 **ESLint + Prettier** - Code quality
- 🔄 **Jest + Vitest** - Testing
- 🔄 **Docker** - Build & deploy

### Pipeline Stages

#### 1. Pull Request Checks
```yaml
name: PR Checks
on: [pull_request]
jobs:
  lint:
    - ESLint (frontend + backend)
    - Prettier check
    - TypeScript type check
  
  test:
    - Unit tests (Jest)
    - Integration tests
    - E2E tests (Playwright)
  
  build:
    - Build frontend
    - Build backend
    - Docker image build
```

#### 2. Staging Deployment
```yaml
name: Deploy Staging
on:
  push:
    branches: [develop]
jobs:
  deploy:
    - Build Docker images
    - Push to registry
    - Deploy to staging
    - Run smoke tests
```

#### 3. Production Deployment
```yaml
name: Deploy Production
on:
  push:
    branches: [main]
jobs:
  deploy:
    - Build Docker images
    - Push to registry
    - Deploy to production (blue-green)
    - Health checks
    - Rollback on failure
```

### Files to Create
```
.github/
└── workflows/
    ├── pr-checks.yml
    ├── deploy-staging.yml
    ├── deploy-production.yml
    └── security-scan.yml
```

---

## 7️⃣ Security

### Implementation Checklist

#### Authentication & Authorization
- [ ] JWT access tokens (15min expiry)
- [ ] Refresh tokens (7 days, stored in DB)
- [ ] OAuth 2.0 (Google login)
- [ ] Password hashing (bcrypt, 12 rounds)
- [ ] Email verification
- [ ] Password reset flow
- [ ] 2FA (optional, future)

#### API Security
- [ ] Rate limiting (100 req/min per IP)
- [ ] CORS configuration
- [ ] Helmet.js (security headers)
- [ ] Input validation (Zod schemas)
- [ ] SQL injection prevention (Prisma)
- [ ] XSS prevention
- [ ] CSRF tokens

#### Secrets Management
- [ ] Environment variables (.env)
- [ ] AWS Secrets Manager (production)
- [ ] Encrypted database fields
- [ ] API key rotation

#### OWASP Top 10 Coverage
1. ✅ Broken Access Control → RBAC + JWT
2. ✅ Cryptographic Failures → bcrypt, HTTPS
3. ✅ Injection → Prisma ORM, input validation
4. ✅ Insecure Design → Security by design
5. ✅ Security Misconfiguration → Helmet, CORS
6. ✅ Vulnerable Components → Dependabot
7. ✅ Authentication Failures → JWT + refresh
8. ✅ Data Integrity Failures → Checksums
9. ✅ Logging Failures → Audit logs
10. ✅ SSRF → Input validation

### Security Files
```
backend/src/
├── auth/
│   ├── guards/
│   │   ├── jwt.guard.ts
│   │   ├── roles.guard.ts
│   │   └── rate-limit.guard.ts
│   └── strategies/
├── common/
│   ├── validators/
│   │   └── zod-schemas.ts
│   └── middleware/
│       ├── helmet.middleware.ts
│       └── rate-limit.middleware.ts
└── config/
    └── security.config.ts
```

---

## 8️⃣ Performance & CDN

### Tech Stack
- 🔄 **Cloudflare** - CDN + DDoS protection
- 🔄 **Next.js Image Optimization** - Built-in
- 🔄 **Redis Caching** - API response cache
- 🔄 **Compression** - gzip/brotli

### Optimization Strategy

#### Frontend
- [ ] Code splitting (Next.js automatic)
- [ ] Image optimization (next/image)
- [ ] Font optimization (next/font)
- [ ] Lazy loading components
- [ ] Service worker (PWA)
- [ ] Bundle analysis

#### Backend
- [ ] Response caching (Redis)
- [ ] Database query optimization
- [ ] Connection pooling
- [ ] Compression middleware
- [ ] CDN for static assets

#### Metrics to Track
- **TTFB** (Time to First Byte): < 200ms
- **LCP** (Largest Contentful Paint): < 2.5s
- **FID** (First Input Delay): < 100ms
- **CLS** (Cumulative Layout Shift): < 0.1
- **API Latency**: p95 < 500ms

### Caching Strategy
```typescript
// API Response Cache
GET /api/analytics/dashboard
  → Cache key: org:{id}:dashboard
  → TTL: 5 minutes
  → Invalidate on: new upload

// Database Query Cache
SELECT * FROM uploads WHERE org_id = ?
  → Cache in Redis
  → TTL: 1 minute
```

---

## 9️⃣ Monitoring, Logging & Backups

### Tech Stack
- 🔄 **Sentry** - Error tracking
- 🔄 **Prometheus + Grafana** - Metrics & dashboards
- 🔄 **Winston** - Structured logging
- 🔄 **AWS CloudWatch** - Log aggregation
- 🔄 **Automated Backups** - Daily PostgreSQL dumps

### Monitoring Setup

#### Application Metrics
```typescript
// Prometheus metrics
- http_requests_total
- http_request_duration_seconds
- database_query_duration_seconds
- active_websocket_connections
- background_jobs_processed_total
- ai_api_calls_total
```

#### Error Tracking (Sentry)
- Frontend errors
- Backend exceptions
- Performance monitoring
- User session replay

#### Logging Strategy
```typescript
// Winston logger
logger.info('User logged in', {
  userId: user.id,
  organizationId: org.id,
  ip: req.ip,
  timestamp: new Date()
});

logger.error('CSV processing failed', {
  uploadId: upload.id,
  error: error.message,
  stack: error.stack
});
```

### Backup Strategy

#### Database Backups
- **Frequency**: Daily at 2 AM UTC
- **Retention**: 30 days
- **Storage**: S3 with versioning
- **Encryption**: AES-256

#### Disaster Recovery
- **RTO** (Recovery Time Objective): 4 hours
- **RPO** (Recovery Point Objective): 24 hours
- **Backup testing**: Monthly
- **Runbook**: Documented restore process

### Files to Create
```
backend/src/
├── monitoring/
│   ├── prometheus.service.ts
│   ├── sentry.config.ts
│   └── logger.ts
└── scripts/
    ├── backup-db.sh
    └── restore-db.sh

docker/
└── monitoring/
    ├── prometheus.yml
    └── grafana/
        └── dashboards/
```

---

## Implementation Roadmap

### Week 2: Foundation
- [ ] Prisma setup + schema
- [ ] Database migrations
- [ ] Authentication (JWT)
- [ ] RBAC implementation
- [ ] Basic CRUD endpoints

### Week 3: Core Features
- [ ] File upload + S3
- [ ] CSV parsing
- [ ] Background jobs (BullMQ)
- [ ] Dashboard API
- [ ] Frontend auth pages

### Week 4: AI Integration
- [ ] OpenAI integration
- [ ] Embeddings generation
- [ ] Vector search
- [ ] AI chat endpoint
- [ ] Report generation

### Week 5: Advanced Features
- [ ] WebSockets
- [ ] Real-time updates
- [ ] Multi-tenant isolation
- [ ] Audit logging
- [ ] Rate limiting

### Week 6: Infrastructure
- [ ] Docker production setup
- [ ] CI/CD pipelines
- [ ] Monitoring (Sentry)
- [ ] Performance optimization
- [ ] Security hardening

### Week 7: Polish & Deploy
- [ ] E2E tests
- [ ] Documentation
- [ ] Staging deployment
- [ ] Production deployment
- [ ] Post-launch monitoring

---

## Success Metrics

### Technical
- 99.9% uptime
- < 500ms API response time (p95)
- < 2s page load time
- Zero critical security vulnerabilities

### Business
- Support 1000+ organizations
- Process 10k+ CSV uploads/month
- 100k+ AI queries/month
- < 5% error rate

---

*This architecture is designed for production scale while remaining pragmatic for a solo/small team build.*
