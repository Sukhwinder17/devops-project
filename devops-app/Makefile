.PHONY: help up down build logs clean restart ps health dev

# ─── Colors ───────────────────────────────────────────────────────────────
GREEN  = \033[32m
YELLOW = \033[33m
BLUE   = \033[34m
RESET  = \033[0m

help: ## Show this help
	@echo ""
	@echo "$(BLUE)🐳 DevOps App - Make Commands$(RESET)"
	@echo "──────────────────────────────────────"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "$(GREEN)%-15s$(RESET) %s\n", $$1, $$2}'
	@echo ""

up: ## Start all services (production)
	@echo "$(GREEN)🚀 Starting DevOps App...$(RESET)"
	docker compose up -d
	@echo "$(GREEN)✅ App running at http://localhost$(RESET)"
	@echo "$(BLUE)📊 Prometheus: http://localhost:9090$(RESET)"
	@echo "$(BLUE)📈 Grafana:    http://localhost:3001$(RESET)"

down: ## Stop all services
	@echo "$(YELLOW)🛑 Stopping all services...$(RESET)"
	docker compose down

build: ## Build all Docker images
	@echo "$(BLUE)🔨 Building images...$(RESET)"
	docker compose build --no-cache

logs: ## Follow logs from all containers
	docker compose logs -f

logs-backend: ## Follow backend logs
	docker compose logs -f backend

logs-frontend: ## Follow frontend logs
	docker compose logs -f frontend

ps: ## Show running containers
	docker compose ps

health: ## Check application health
	@curl -s http://localhost/health | python3 -m json.tool

restart: ## Restart all services
	docker compose restart

restart-backend: ## Restart only backend
	docker compose restart backend

clean: ## Remove containers, volumes, and images
	@echo "$(YELLOW)⚠️  Removing all containers, volumes & images...$(RESET)"
	docker compose down -v --rmi all --remove-orphans

dev-backend: ## Run backend in dev mode (local)
	cd backend && npm install && npm run dev

dev-frontend: ## Run frontend in dev mode (local)
	cd frontend && npm install && npm run dev

shell-backend: ## Open shell in backend container
	docker compose exec backend sh

shell-postgres: ## Open psql in postgres container
	docker compose exec postgres psql -U postgres devopsapp

shell-redis: ## Open redis-cli
	docker compose exec redis redis-cli

db-reset: ## Reset database (WARNING: deletes all data)
	docker compose exec postgres psql -U postgres -c "DROP DATABASE IF EXISTS devopsapp;"
	docker compose exec postgres psql -U postgres -c "CREATE DATABASE devopsapp;"
	docker compose restart backend

metrics: ## Show Prometheus metrics
	@curl -s http://localhost/metrics | head -50
