# Sora IT Hub Backend Makefile

.PHONY: help install dev build start test lint clean docker-dev docker-prod docker-down

# Default target
help:
	@echo "Available commands:"
	@echo "  install     - Install dependencies"
	@echo "  dev         - Start development server"
	@echo "  build       - Build for production"
	@echo "  start       - Start production server"
	@echo "  test        - Run tests"
	@echo "  lint        - Run linter"
	@echo "  clean       - Clean build artifacts"
	@echo "  db-setup    - Setup database"
	@echo "  db-seed     - Seed database"
	@echo "  docker-dev  - Start development with Docker"
	@echo "  docker-prod - Start production with Docker"
	@echo "  docker-down - Stop Docker containers"

# Install dependencies
install:
	npm install

# Development
dev:
	npm run dev

# Build
build:
	npm run build

# Start production
start:
	npm start

# Testing
test:
	npm test

test-watch:
	npm run test:watch

# Linting
lint:
	npm run lint

lint-fix:
	npm run lint:fix

# Database commands
db-setup:
	npm run db:migrate

db-migrate:
	npm run db:migrate

db-seed:
	npm run db:seed

db-test:
	npm run db:test

# Docker commands
docker-dev:
	docker-compose up -d

docker-prod:
	docker-compose -f docker-compose.prod.yml up -d

docker-down:
	docker-compose down

docker-logs:
	docker-compose logs -f backend

docker-build:
	docker-compose build

# Cleanup
clean:
	rm -rf dist/
	rm -rf node_modules/
	rm -rf coverage/

# Setup everything
setup: install db-setup db-seed
	@echo "✅ Setup complete! Run 'make dev' to start development server"
