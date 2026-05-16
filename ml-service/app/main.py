import math

import numpy as np
from fastapi import FastAPI
from pydantic import BaseModel, Field
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor


class PredictionRequest(BaseModel):
    cpu_usage: float = Field(default=30, ge=0, le=100)
    request_rate: float = Field(ge=0)
    trend_score: float = Field(ge=0, le=100)
    mention_velocity: float = Field(ge=0)
    sentiment_score: float = Field(ge=0, le=100)
    event_relevance: float = Field(default=0, ge=0, le=100)


def build_training_data():
    rng = np.random.default_rng(42)
    rows = []
    future = []
    pods = []
    spike = []

    for _ in range(2400):
        request_rate = rng.uniform(600, 95000)
        cpu_usage = rng.uniform(20, 96)
        trend_score = rng.uniform(5, 100)
        mention_velocity = rng.uniform(100, 14000)
        sentiment_score = rng.uniform(35, 98)
        event_relevance = rng.uniform(5, 100)
        signal_pressure = (
            trend_score * 0.28
            + min(mention_velocity / 140, 100) * 0.34
            + sentiment_score * 0.1
            + event_relevance * 0.28
        )
        lead_multiplier = 1 + (signal_pressure / 100) * 1.9
        cpu_multiplier = 1 + max(0, cpu_usage - 65) / 160
        predicted = request_rate * lead_multiplier * cpu_multiplier
        noise = rng.normal(1, 0.055)

        rows.append([cpu_usage, request_rate, trend_score, mention_velocity, sentiment_score, event_relevance])
        future.append(max(500, predicted * noise))
        pods.append(max(2, min(14, math.ceil((predicted * noise) / 7200))))
        spike.append(1 if signal_pressure > 62 or predicted > 52000 else 0)

    return np.array(rows), np.array(future), np.array(pods), np.array(spike)


X, y_future, y_pods, y_spike = build_training_data()
traffic_model = RandomForestRegressor(n_estimators=90, max_depth=13, random_state=7)
pods_model = RandomForestRegressor(n_estimators=80, max_depth=10, random_state=8)
spike_model = RandomForestClassifier(n_estimators=90, max_depth=10, random_state=9)
traffic_model.fit(X, y_future)
pods_model.fit(X, y_pods)
spike_model.fit(X, y_spike)

app = FastAPI(title="CAPA RandomForest Prediction Service", version="2.0.0")


@app.get("/health")
def health():
    return {
        "ok": True,
        "service": "capa-ml-service",
        "model": "RandomForestRegressor + RandomForestClassifier",
        "features": ["cpu_usage", "request_rate", "trend_score", "mention_velocity", "sentiment_score"],
    }


@app.post("/predict")
def predict(payload: PredictionRequest):
    features = np.array([[
        payload.cpu_usage,
        payload.request_rate,
        payload.trend_score,
        payload.mention_velocity,
        payload.sentiment_score,
        payload.event_relevance,
    ]])
    model_future = traffic_model.predict(features)[0]
    contextual_future = (
        payload.request_rate
        + payload.mention_velocity * 5.2
        + payload.trend_score * 220
        + payload.event_relevance * 180
    )
    future_traffic = int(max(payload.request_rate, model_future, contextual_future))
    recommended_pods = int(min(14, max(2, math.ceil(future_traffic / 7200), round(pods_model.predict(features)[0]))))
    spike_probability = int(round(spike_model.predict_proba(features)[0][1] * 100))
    signal_strength = min(
        100,
        payload.trend_score * 0.3
        + min(payload.mention_velocity / 140, 100) * 0.35
        + payload.event_relevance * 0.25
        + payload.sentiment_score * 0.1,
    )
    confidence = int(max(70, min(96, 72 + signal_strength / 4)))

    return {
        "future_traffic": future_traffic,
        "recommended_pods": recommended_pods,
        "spike_probability": spike_probability,
        "confidence": confidence,
        "fallback": False,
    }
