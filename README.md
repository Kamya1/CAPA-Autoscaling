# CAPA IPL Ticket Surge Simulator

CAPA is a story-driven demonstration platform for **Context-Augmented Predictive Autoscaling for Cloud Applications**.

The demo shows a concrete incident:

`BCCI announces IPL Final tickets -> social signals explode -> CAPA predicts demand -> CAPA scales before fans arrive -> traffic flood hits -> traditional HPA reacts late`

## What Runs

- `frontend`: React + Vite + Tailwind + Framer Motion + Recharts + Socket.IO client.
- `backend`: Express + Socket.IO event-driven simulation engine.
- `ml-service`: FastAPI RandomForest prediction service.
- `mongodb`: telemetry, events, predictions, and experiment history.
- `k8s`: Deployments, Services, HPAs, and an optional KEDA ScaledObject concept.

## Run

```powershell
docker compose up --build -d
```

Open:

- Frontend: http://localhost:5173
- Backend health: http://localhost:5000/health
- ML health: http://localhost:8000/health
- ML docs: http://localhost:8000/docs

## Demo Flow

1. Open the frontend.
2. Click **BCCI announces IPL Final tickets**.
3. Watch signals rise first while traffic remains stable.
4. CAPA predicts the future surge and scales replicas early.
5. Traffic flood arrives.
6. Traditional autoscaler overloads after CPU crosses threshold.
7. Compare latency, failures, queue overflow, lead time, and replica behavior.

## API

- `GET /health`
- `GET /api/state`
- `GET /api/events`
- `POST /api/event/:eventName`
- `POST /api/reset`
- `POST /predict`

## Kubernetes

```bash
kubectl apply -f k8s/
```

The standard HPA manifests show CPU-reactive scaling. `k8s/capa-scaledobject.yaml` documents the context-aware CAPA scaling path using predicted request rate and spike probability as autoscaling inputs.
