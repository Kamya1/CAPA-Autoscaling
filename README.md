# CAPA Autoscaling System

CAPA is a research-style demo for **Context-Augmented Predictive Autoscaling for Cloud Applications**.

The project simulates an IPL ticket-demand surge and compares two autoscaling ideas:

- **Traditional autoscaling**, which reacts after infrastructure metrics such as CPU usage rise.
- **CAPA predictive autoscaling**, which uses contextual signals and ML predictions to scale before the traffic spike arrives.

## Demo Story

```text
BCCI announces IPL Final tickets
-> social and contextual signals rise
-> CAPA predicts incoming demand
-> CAPA scales early
-> traffic flood arrives
-> traditional HPA reacts late
```

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, Framer Motion, Recharts, Socket.IO Client |
| Backend | Node.js, Express, Socket.IO, Mongoose |
| ML Service | Python, FastAPI, scikit-learn |
| Database | MongoDB |
| Containers | Docker, Docker Compose |
| Orchestration | Kubernetes manifests, HPA, KEDA concept |

## Project Structure

```text
CAPA-Autoscaling-System/
+-- backend/          # Express API and simulation engine
+-- database/         # MongoDB initialization script
+-- docker/           # Docker-related support files
+-- docs/             # Project documentation
+-- frontend/         # React dashboard
+-- k8s/              # Kubernetes manifests
+-- ml-service/       # FastAPI prediction service
+-- .env.example      # Example environment variables
+-- docker-compose.yml
+-- package.json
+-- README.md
```

## Features

- Event-driven IPL ticket surge simulation.
- Real-time dashboard updates through Socket.IO.
- Predictive demand estimation using a FastAPI ML service.
- MongoDB storage for telemetry, events, predictions, and experiment data.
- Docker Compose setup for local full-stack execution.
- Kubernetes manifests for deployment and autoscaling experiments.

## Prerequisites

Install these tools before running the project:

- Node.js
- npm
- Python 3.10 or newer
- Docker Desktop
- Git
- Kubernetes CLI, optional for Kubernetes deployment

## Environment Setup

Create a local environment file from the example:

```powershell
copy .env.example .env
```

Default values:

```env
MONGO_URI=mongodb://localhost:27017/capa_autoscaling
ML_SERVICE_URL=http://localhost:8000
BACKEND_PORT=5000
FRONTEND_PORT=5173
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

## Run With Docker Compose

From the project root:

```powershell
docker compose up --build
```

Open the services:

- Frontend: http://localhost:5173
- Backend health: http://localhost:5000/health
- ML health: http://localhost:8000/health
- ML API docs: http://localhost:8000/docs

To stop the containers:

```powershell
docker compose down
```

## Run Locally Without Docker

Install frontend and backend dependencies:

```powershell
npm install
npm run install:all
```

Install ML service dependencies:

```powershell
pip install -r ml-service/requirements.txt
```

Start MongoDB locally, then run all services:

```powershell
npm run dev
```

## Demo Flow

1. Open the frontend dashboard.
2. Trigger the **BCCI announces IPL Final tickets** event.
3. Watch contextual signals rise before traffic increases.
4. Observe CAPA predicting the future surge and scaling early.
5. Compare CAPA behavior with traditional CPU-reactive autoscaling.
6. Review latency, failures, queue overflow, lead time, and replica behavior.

## API Endpoints

Backend:

```text
GET  /health
GET  /api/state
GET  /api/events
POST /api/event/:eventName
POST /api/reset
```

ML service:

```text
GET  /health
POST /predict
```

## Kubernetes Deployment

Apply the manifests:

```bash
kubectl apply -f k8s/
```

The Kubernetes files include deployments, services, and autoscaling examples. The standard HPA demonstrates CPU-reactive scaling, while `k8s/capa-scaledobject.yaml` documents a KEDA-based CAPA scaling concept using predicted request rate and spike probability.

## Useful Commands

```powershell
npm run dev          # Run backend, frontend, and ML service together
npm run install:all  # Install backend and frontend dependencies
npm run docker:up    # Start the Docker Compose stack
```

## Push To GitHub

After creating an empty GitHub repository:

```powershell
git status
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/CAPA-Autoscaling-System.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

## License

This project is intended for academic, research, and demonstration purposes.
