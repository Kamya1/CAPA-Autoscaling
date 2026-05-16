# CAPA Kubernetes Demo

Apply the local demo manifests after building images into your cluster:

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/mongodb.yaml
kubectl apply -f k8s/ml-service.yaml
kubectl apply -f k8s/backend.yaml
kubectl apply -f k8s/frontend.yaml
```

The `traditional-backend-hpa` demonstrates CPU-reactive autoscaling. `capa-scaledobject.yaml` shows how CAPA would scale from contextual metrics such as spike probability and predicted request rate when KEDA and Prometheus are installed.
