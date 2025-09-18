.PHONY: help install setup dev build test clean docker-up docker-down db-migrate db-seed

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

install: ## Install dependencies
	pnpm install

setup: install docker-up ## Full setup: install deps, start docker, migrate db, seed
	sleep 5
	pnpm db:migrate
	pnpm db:seed
	@echo "✅ Setup complete! Run 'make dev' to start all services"

dev: ## Start all services in development mode
	pnpm dev

build: ## Build all packages
	pnpm build

test: ## Run tests
	pnpm test

docker-up: ## Start Docker services
	docker-compose up -d
	@echo "⏳ Waiting for services to be ready..."
	@sleep 5

docker-down: ## Stop Docker services
	docker-compose down

docker-reset: docker-down ## Reset Docker volumes and restart
	docker-compose down -v
	docker-compose up -d

db-migrate: ## Run database migrations
	pnpm db:migrate

db-seed: ## Seed database with demo data
	pnpm db:seed

db-reset: ## Reset database and reseed
	pnpm --filter @vapefleet/database prisma migrate reset --force

clean: ## Clean build artifacts and node_modules
	rm -rf node_modules
	rm -rf apps/*/node_modules
	rm -rf services/*/node_modules
	rm -rf packages/*/node_modules
	rm -rf apps/*/.next
	rm -rf services/*/dist
	rm -rf packages/*/dist

logs-api: ## Show API logs
	docker-compose logs -f api

logs-db: ## Show database logs
	docker-compose logs -f postgres

status: ## Check service status
	@echo "🐳 Docker Services:"
	@docker-compose ps
	@echo ""
	@echo "📦 Node Services:"
	@lsof -i :4000 2>/dev/null | grep LISTEN || echo "  API: Not running"
	@lsof -i :3000 2>/dev/null | grep LISTEN || echo "  Merchant Portal: Not running"
	@lsof -i :3001 2>/dev/null | grep LISTEN || echo "  Admin Dashboard: Not running"