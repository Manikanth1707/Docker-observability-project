# Docker Observability Stack + Trivy

A full-stack web application running inside Docker with a complete monitoring and CI/CD pipeline — built using only free, open-source tools. I put this together as a hands-on DevOps portfolio project to practice container orchestration, observability, and automated security scanning.

**Everything runs locally** — no cloud account required.

---

## What This Project Does

This project combines a **full-stack app** (Node.js + Express + MongoDB) with a **production-style Docker observability stack**:

- Multi-container orchestration via Docker Compose
- Real-time metrics collection (cAdvisor + Node Exporter)
- Prometheus for storing metrics
- Grafana for visualization
- GitHub Actions CI pipeline with Trivy security scanning

Every push to GitHub automatically builds the Docker image and scans it for critical and high severity vulnerabilities.

---

## Architecture

```
┌─────────────┐     ┌──────────┐
│  Node.js    │────▶│ MongoDB  │
│  App :3000  │     │  :27017  │
└─────────────┘     └──────────┘
        │
        ▼
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│  cAdvisor   │────▶│  Prometheus  │────▶│   Grafana   │
│   :8080     │     │    :9090     │     │    :3001    │
└─────────────┘     └──────────────┘     └─────────────┘
                           ▲
                    ┌──────────────┐
                    │ Node Exporter│
                    │    :9100     │
                    └──────────────┘
```

**Metrics flow:** cAdvisor and Node Exporter collect data every 15 seconds → Prometheus stores it → Grafana displays dashboards.

---

## Tech Stack

| Layer        | Tools                                              |
| :----------- | :------------------------------------------------- |
| Application  | Node.js, Express, MongoDB (Mongoose)               |
| Frontend     | HTML, CSS, JavaScript                              |
| Containers   | Docker, Docker Compose                             |
| Monitoring   | Prometheus, Grafana, cAdvisor, Node Exporter     |
| CI/CD        | GitHub Actions                                     |
| Security     | Trivy vulnerability scanner                        |

---

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (with WSL 2 on Windows)
- [Git](https://git-scm.com/)
- GitHub account (for CI/CD)

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Manikanth1707/Docker-observability-project.git
cd docker-observability-project
```

### 2. Start the full stack

```bash
docker compose up --build
```

First run takes 5–15 minutes (image downloads). Subsequent starts are much faster.

### 3. Access the services

| Service       | URL                      | Credentials        |
| :------------ | :----------------------- | :----------------- |
| Application   | http://localhost:3000    | None               |
| Grafana       | http://localhost:3001    | admin / admin123   |
| Prometheus    | http://localhost:9090    | None               |
| cAdvisor      | http://localhost:8080    | None               |

### 4. Stop everything

```bash
docker compose down
```

---

## Application Overview

The frontend is a multi-tab full-stack web application backed by a REST API and MongoDB:

1. **Dashboard** — landing page with animated UI and live system status
2. **Explorer** — browse components loaded from the database
3. **Configurator** — create and save entries through the API

### API Endpoints

| Method | Endpoint      | Description                      |
| :----- | :------------ | :------------------------------- |
| GET    | /health       | App and database health check    |
| GET    | /api/parts    | List all components              |
| GET    | /api/specs    | Application specifications       |
| GET    | /api/builds   | Saved configurations             |
| POST   | /api/builds   | Save a new configuration         |

Example:

```bash
curl http://localhost:3000/api/parts
curl -X POST http://localhost:3000/api/builds \
  -H "Content-Type: application/json" \
  -d '{"name":"Mani","color":"Silver","package":"Standard","notes":"Custom setup"}'
```

---

## Monitoring Setup

### Prometheus

Open http://localhost:9090 → **Status → Targets**. All three targets should show **UP**:

- prometheus
- node-exporter
- cadvisor

### Grafana

1. Login at http://localhost:3001 (admin / admin123)
2. Add data source → **Prometheus**
3. URL: `http://prometheus:9090` (use the Docker service name, not localhost)
4. Create dashboards with PromQL queries

**Useful queries (especially on Windows Docker):**

```promql
container_memory_usage_bytes{id!="/"}
rate(container_cpu_usage_seconds_total{id!="/"}[5m])
node_memory_MemAvailable_bytes / 1024 / 1024 / 1024
up
```

> **Note:** On Windows Docker, cAdvisor groups containers by cgroup `id` (e.g. `/docker`) rather than individual container names. Adjust PromQL filters accordingly.

---

## CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci.yml`) runs on every push to `main`:

1. Checks out the code
2. Builds the Docker image
3. Runs Trivy to scan for CRITICAL and HIGH vulnerabilities
4. Fails the build if serious issues are found

The production Dockerfile uses a **multi-stage build** and removes bundled npm from the final image to reduce the attack surface — this was done after the initial Trivy scan flagged CVEs in the Node base image.

[![Docker CI with Trivy Security Scan](https://github.com/Manikanth1707/Docker-observability-project/actions/workflows/ci.yml/badge.svg)](https://github.com/Manikanth1707/Docker-observability-project/actions/workflows/ci.yml)

---

## Project Structure

```
docker-observability-project/
├── server.js                 # Express API + MongoDB connection
├── package.json              # App dependencies
├── Dockerfile                # Multi-stage hardened image
├── docker-compose.yml        # All 6 services
├── prometheus.yml            # Prometheus scrape config
├── public/                   # Frontend (HTML, CSS, JS)
│   ├── index.html
│   ├── css/style.css
│   └── js/app.js
└── .github/workflows/ci.yml  # GitHub Actions + Trivy
```

---

## DevOps Practices Used

- Docker Compose multi-service orchestration
- Health checks and `depends_on` with service conditions
- Resource limits (CPU/memory) on the app container
- Named volumes for persistent MongoDB data
- Custom bridge network for service isolation
- Non-root user in the production container
- Multi-stage Dockerfile for smaller, safer images
- Automated vulnerability scanning in CI

---

## Troubleshooting

| Problem                          | Solution                                                       |
| :------------------------------- | :------------------------------------------------------------- |
| Port already in use              | Stop conflicting containers or change ports in docker-compose.yml |
| Container name conflict          | Run docker rm, then docker compose up again                    |
| Grafana shows No data            | Wait 60s for Prometheus to scrape; check Targets are UP          |
| Grafana cannot reach Prometheus  | Use http://prometheus:9090 inside Grafana, not localhost         |
| CI fails on Trivy scan           | Check Actions logs; update Dockerfile or dependencies            |

---

## Author

**Manikanth Banka**  
Hyderabad, India

- GitHub: [@Manikanth1707](https://github.com/Manikanth1707)

## License

This project is open source and available for learning purposes.