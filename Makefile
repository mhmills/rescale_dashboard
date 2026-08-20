SHELL := bash

.PHONY: build up test stop clean

build:
	docker compose build

up:
	docker compose up -d
	@echo "View the job dashboard at http://localhost:5173/"

test:
	docker compose down --remove-orphans
	docker compose --profile test build
	docker compose up -d --force-recreate --wait
	docker compose --profile test run --rm e2e

stop:
	docker compose stop

clean:
	docker compose down --volumes --remove-orphans
