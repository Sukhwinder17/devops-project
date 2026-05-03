# 🚀 DevOps App — Production-Ready Dockerized Web Application

> A full-stack **DevOps showcase project** featuring React + Node.js + PostgreSQL + Redis, containerized with Docker Compose, monitored by Prometheus & Grafana, and deployed via GitHub Actions CI/CD.

---

## 📐 Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Browser / Client                      │
└──────────────────────────┬──────────────────────────────┘
                           │ :80
┌──────────────────────────▼──────────────────────────────┐
│              Nginx (Reverse Proxy)                       │
│         Rate limiting · Gzip · Security headers         │
└───────┬──────────────────────────────────┬──────────────┘
        │ /                                │ /api/*  /health
┌───────▼──────────┐             ┌─────────▼────────────┐
│  React Frontend  │             │   Node.js Backend     │
│  (Nginx SPA)     │             │   Express REST API    │
│  :3000           │             │   :5000               │
└──────────────────┘             └──┬──────────────┬─────┘
                                    │              │
                        ┌───────────▼──┐   ┌───────▼──────┐
                        │  PostgreSQL  │   │    Redis      │
                        │  :5432       │   │    :6379      │
                        └──────────────┘   └──────────────┘

Monitoring:
  Prometheus :9090 ──── scrapes ──── Backend /metrics
  Grafana    :3001 ──── queries ──── Prometheus
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18 + Vite, React Router, Recharts |
| **Backend** | Node.js 20, Express.js, JWT Auth |
| **Database** | PostgreSQL 16 (with auto-migrations) |
| **Cache** | Redis 7 (API response caching) |
| **Proxy** | Nginx (reverse proxy, rate limiting) |
| **Monitoring** | Prometheus + Grafana |
| **CI/CD** | GitHub Actions |
| **Container** | Docker + Docker Compose |

---

## ⚡ Quick Start (VS Code)

### Prerequisites
Make sure these are installed:
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (includes Docker Compose)
- [VS Code](https://code.visualstudio.com/)
- [Git](https://git-scm.com/)

### 1️⃣ Open the Project in VS Code

```bash
# Open VS Code in the project folder
code devops-app
```

Or: File → Open Folder → select `devops-app`

### 2️⃣ Open Integrated Terminal

Press **Ctrl + `** (backtick) or go to **Terminal → New Terminal**

### 3️⃣ Start Everything with One Command

```bash
docker compose up -d
```

Wait ~60 seconds for all services to initialize, then:

| Service | URL |
|---|---|
| 🌐 **App** | http://localhost |
| 📊 **Prometheus** | http://localhost:9090 |
| 📈 **Grafana** | http://localhost:3001 (admin / admin123) |
| ❤️  **Health API** | http://localhost/health |

---

## 📁 Project Structure

```
devops-app/
├── 📂 frontend/               # React + Vite SPA
│   ├── src/
│   │   ├── components/        # Sidebar, Topbar, Toast
│   │   ├── pages/             # Dashboard, TaskBoard, SystemHealth
│   │   ├── services/          # API client (axios)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile             # Multi-stage: build → nginx
│   └── nginx.conf             # SPA routing config
│
├── 📂 backend/                # Node.js REST API
│   ├── src/
│   │   ├── db/                # PostgreSQL connection + migrations
│   │   ├── middleware/        # Logger, auth
│   │   ├── routes/            # tasks, auth, health, metrics
│   │   └── utils/             # Redis helper
│   ├── Dockerfile             # Multi-stage: deps → production
│   └── .env.example
│
├── 📂 nginx/
│   └── nginx.conf             # Reverse proxy config
│
├── 📂 monitoring/
│   ├── prometheus.yml         # Scrape config
│   └── grafana/dashboards/    # Dashboard provisioning
│
├── 📂 .github/workflows/
│   └── ci-cd.yml              # GitHub Actions pipeline
│
├── 🐳 docker-compose.yml      # All 7 services
├── 📋 Makefile                # Convenience commands
├── 🔑 .env                    # Environment variables
└── 📖 README.md
```

---

## 🔧 Development Mode (Without Docker)

Run backend and frontend locally with hot reload:

**Terminal 1 — Backend:**
```bash
cd backend
npm install
cp .env.example .env    # Edit with your DB/Redis values
npm run dev             # Runs on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm install
npm run dev             # Runs on http://localhost:3000
```

> You still need Postgres and Redis running — use Docker for just those:
```bash
docker compose up postgres redis -d
```

---

## 🐳 Docker Commands

```bash
# Start all services
docker compose up -d

# View logs (all services)
docker compose logs -f

# View logs (specific service)
docker compose logs -f backend

# Stop all services
docker compose down

# Rebuild images (after code changes)
docker compose up -d --build

# Open shell in backend container
docker compose exec backend sh

# Open PostgreSQL CLI
docker compose exec postgres psql -U postgres devopsapp

# Open Redis CLI
docker compose exec redis redis-cli

# Remove everything (including volumes)
docker compose down -v --rmi all
```

---

## 🚀 Make Commands (Shorthand)

```bash
make help           # Show all commands
make up             # Start all services
make down           # Stop all services
make build          # Rebuild Docker images
make logs           # Follow all logs
make health         # Check API health
make shell-backend  # SSH into backend container
make shell-postgres # Open psql CLI
make clean          # Full teardown
```

---

## 🔌 API Endpoints

### Tasks
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | List all tasks (cached) |
| GET | `/api/tasks/stats` | Task statistics |
| POST | `/api/tasks` | Create new task |
| PUT | `/api/tasks/:id` | Update task |
| PATCH | `/api/tasks/:id/status` | Update task status |
| DELETE | `/api/tasks/:id` | Delete task |

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |

### System
| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Service health check |
| GET | `/metrics` | Prometheus metrics |

---

## 🔒 Environment Variables

| Variable | Default | Description |
|---|---|---|
| `DB_NAME` | `devopsapp` | PostgreSQL database name |
| `DB_USER` | `postgres` | PostgreSQL username |
| `DB_PASSWORD` | `postgres123` | PostgreSQL password |
| `JWT_SECRET` | `change-me` | JWT signing secret |
| `GRAFANA_PASSWORD` | `admin123` | Grafana admin password |
| `NODE_ENV` | `production` | Environment |

---

## 🏗️ DevOps Concepts Covered

| Concept | Implementation |
|---|---|
| **Containerization** | Docker multi-stage builds |
| **Orchestration** | Docker Compose with health checks |
| **Reverse Proxy** | Nginx load balancing + rate limiting |
| **Caching** | Redis API response cache |
| **Database** | PostgreSQL with auto-migrations |
| **Health Checks** | Docker + API health endpoints |
| **Monitoring** | Prometheus metrics collection |
| **Dashboards** | Grafana visualization |
| **CI/CD** | GitHub Actions (lint → test → build → deploy) |
| **Security** | Helmet, CORS, rate limiting, non-root user |
| **Secrets** | Environment variables, `.env` files |
| **Networking** | Custom Docker bridge network |
| **Persistence** | Named Docker volumes |
| **Logging** | Structured request logging |

---

## 🛠️ VS Code Recommended Extensions

Install these for the best experience:
- **Docker** (ms-azuretools.vscode-docker)
- **ES7+ React Snippets** (dsznajder.es7-react-js-snippets)
- **Prettier** (esbenp.prettier-vscode)
- **GitLens** (eamodio.gitlens)
- **REST Client** (humao.rest-client)

---

## 📬 Support

Made with ❤️ for the DevOps subject project.  
Questions? Open an issue or check the Docker logs: `docker compose logs -f`
