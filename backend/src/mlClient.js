import axios from 'axios';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

export async function predict(features) {
  try {
    const { data } = await axios.post(`${ML_SERVICE_URL}/predict`, features, { timeout: 1200 });
    return data;
  } catch (error) {
    const signalLoad = features.trend_score * 0.45 + features.mention_velocity * 0.06 + features.sentiment_score * 0.2;
    const futureTraffic = Math.round(features.request_rate + signalLoad * 22);
    return {
      future_traffic: futureTraffic,
      recommended_pods: Math.max(2, Math.ceil(futureTraffic / 1500)),
      spike_probability: Math.min(98, Math.round(signalLoad / 10)),
      confidence: 72,
      fallback: true
    };
  }
}
