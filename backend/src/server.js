import cors from 'cors';
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import { connectDb, isDbConnected } from './db.js';
import { STORY_EVENTS, MATCHES } from './events.js';
import { EventHistory, PredictionHistory, Telemetry } from './models.js';
import { predict } from './mlClient.js';

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/capa_autoscaling';
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
const TICK_MS = Number(process.env.TICK_MS || 1600);
const allowedOrigins = new Set([CORS_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173']);
const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
};

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: corsOptions });

app.use(cors(corsOptions));
app.use(express.json());

const baselineSignals = { trend_score: 18, mention_velocity: 220, sentiment_score: 64, event_relevance: 14 };
const baselineUsers = 18500;
const baselineRequests = 940;

const state = {
  tick: 0,
  scenarioStatus: 'stable',
  phase: 'Baseline booking traffic',
  activeEvent: null,
  eventTick: 0,
  secondsToSurge: null,
  matches: MATCHES,
  bookingSite: {
    liveUsers: baselineUsers,
    requestsPerSecond: baselineRequests,
    queueDepth: 128,
    availableSeats: 18420,
    successfulBookings: 1384,
    failedBookings: 0,
    manualBookings: 0,
    manualDemand: 0,
    lastBooking: null,
    bookingFlashUntilTick: 0,
    notifications: ['Stable ticket browsing traffic across match pages.']
  },
  signals: { ...baselineSignals },
  prediction: {
    future_traffic: baselineRequests,
    recommended_pods: 2,
    spike_probability: 4,
    confidence: 71,
    fallback: true
  },
  traditional: {
    name: 'Traditional HPA',
    replicas: 2,
    targetReplicas: 2,
    cpu: 31,
    latency: 82,
    failedRequests: 0,
    queueOverflow: 0,
    status: 'healthy',
    scalingDelay: 0
  },
  capa: {
    name: 'CAPA',
    replicas: 2,
    targetReplicas: 2,
    cpu: 28,
    latency: 64,
    failedRequests: 0,
    queueOverflow: 0,
    status: 'watching context',
    leadTimeGained: 0
  },
  timeline: [
    { label: 'Normal booking', status: 'active' },
    { label: 'External signal spike', status: 'waiting' },
    { label: 'AI prediction', status: 'waiting' },
    { label: 'CAPA proactive scale', status: 'waiting' },
    { label: 'Traffic flood arrives', status: 'waiting' },
    { label: 'Traditional overload', status: 'waiting' }
  ],
  reasoningLogs: [
    { tick: 0, level: 'info', message: 'CAPA monitoring social, search, and ticket partner context.' }
  ],
  charts: []
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function easeOut(progress) {
  return 1 - Math.pow(1 - clamp(progress, 0, 1), 2);
}

function pushLog(level, message) {
  const last = state.reasoningLogs[0]?.message;
  if (last === message) return;
  state.reasoningLogs.unshift({ tick: state.tick, level, message });
  state.reasoningLogs = state.reasoningLogs.slice(0, 10);
}

function updateTimeline(step) {
  state.timeline = state.timeline.map((item, index) => ({
    ...item,
    status: index < step ? 'done' : index === step ? 'active' : 'waiting'
  }));
}

function currentFeatures() {
  return {
    cpu_usage: state.capa.cpu,
    request_rate: state.bookingSite.requestsPerSecond,
    trend_score: state.signals.trend_score,
    mention_velocity: state.signals.mention_velocity,
    sentiment_score: state.signals.sentiment_score,
    event_relevance: state.signals.event_relevance
  };
}

function resetScenario() {
  state.scenarioStatus = 'stable';
  state.phase = 'Baseline booking traffic';
  state.activeEvent = null;
  state.eventTick = 0;
  state.secondsToSurge = null;
  state.signals = { ...baselineSignals };
  state.bookingSite.liveUsers = baselineUsers;
  state.bookingSite.requestsPerSecond = baselineRequests;
  state.bookingSite.queueDepth = 128;
  state.bookingSite.availableSeats = 18420;
  state.bookingSite.failedBookings = 0;
  state.bookingSite.manualBookings = 0;
  state.bookingSite.manualDemand = 0;
  state.bookingSite.lastBooking = null;
  state.bookingSite.bookingFlashUntilTick = 0;
  state.traditional = { ...state.traditional, replicas: 2, targetReplicas: 2, cpu: 31, latency: 82, failedRequests: 0, queueOverflow: 0, status: 'healthy', scalingDelay: 0 };
  state.capa = { ...state.capa, replicas: 2, targetReplicas: 2, cpu: 28, latency: 64, failedRequests: 0, queueOverflow: 0, status: 'watching context', leadTimeGained: 0 };
  updateTimeline(0);
  pushLog('info', 'Scenario reset to stable IPL ticket browsing.');
}

async function advanceScenario() {
  state.tick += 1;

  if (!state.activeEvent) {
    const manualRps = Math.round(state.bookingSite.manualDemand);
    state.bookingSite.liveUsers = baselineUsers + Math.round(Math.sin(state.tick / 3) * 900) + Math.round(manualRps * 7);
    state.bookingSite.requestsPerSecond = baselineRequests + Math.round(Math.sin(state.tick / 4) * 70) + manualRps;
    state.traditional.cpu = clamp(30 + Math.round(Math.sin(state.tick / 5) * 4), 24, 40);
    state.capa.cpu = clamp(27 + Math.round(Math.sin(state.tick / 6) * 3), 22, 34);
    updateTimeline(0);
  } else {
    const event = state.activeEvent;
    state.eventTick += 1;
    const signalProgress = easeOut(state.eventTick / event.signalLeadTicks);
    const floodProgress = easeOut((state.eventTick - event.floodTick) / 8);
    const signalOnly = state.eventTick < event.floodTick;

    state.signals = {
      trend_score: Math.round(baselineSignals.trend_score + (event.signalBoost.trend_score - baselineSignals.trend_score) * signalProgress),
      mention_velocity: Math.round(baselineSignals.mention_velocity + (event.signalBoost.mention_velocity - baselineSignals.mention_velocity) * signalProgress),
      sentiment_score: Math.round(baselineSignals.sentiment_score + (event.signalBoost.sentiment_score - baselineSignals.sentiment_score) * signalProgress),
      event_relevance: Math.round(baselineSignals.event_relevance + (event.signalBoost.event_relevance - baselineSignals.event_relevance) * signalProgress)
    };

    if (signalOnly) {
      const manualRps = Math.round(state.bookingSite.manualDemand);
      state.phase = 'Signal lead phase: context is rising before traffic';
      state.scenarioStatus = 'signals-rising';
      state.secondsToSurge = Math.max(0, (event.floodTick - state.eventTick) * Math.round(TICK_MS / 1000));
      state.bookingSite.liveUsers = baselineUsers + Math.round(signalProgress * 8500) + Math.round(manualRps * 7);
      state.bookingSite.requestsPerSecond = baselineRequests + Math.round(signalProgress * 480) + manualRps;
      updateTimeline(state.eventTick < 3 ? 1 : state.eventTick < 5 ? 2 : 3);
      pushLog('warn', `${event.source} mentions increased ${Math.round(signalProgress * 420)}% before ticket traffic arrived.`);
    } else {
      const manualRps = Math.round(state.bookingSite.manualDemand);
      state.phase = 'Traffic flood: fans are rushing to book seats';
      state.scenarioStatus = 'traffic-flood';
      state.secondsToSurge = 0;
      state.bookingSite.liveUsers = Math.round(baselineUsers + (event.peakUsers - baselineUsers) * floodProgress) + Math.round(manualRps * 4);
      state.bookingSite.requestsPerSecond = Math.round(baselineRequests + (event.peakRequests - baselineRequests) * floodProgress) + manualRps;
      state.bookingSite.availableSeats = clamp(18420 - Math.round(floodProgress * event.peakUsers * 0.004) - state.bookingSite.manualBookings, 0, 18420);
      updateTimeline(state.eventTick < event.floodTick + 3 ? 4 : 5);
      pushLog('critical', 'Traffic flood arrived; traditional CPU now reacts after users are already waiting.');
    }
  }

  state.prediction = await predict(currentFeatures());
  const recommended = clamp(Number(state.prediction.recommended_pods || 2), 2, 14);

  if (state.prediction.spike_probability > 55 && state.capa.targetReplicas < recommended) {
    pushLog('success', `Spike probability reached ${state.prediction.spike_probability}%; scaling proactively from ${state.capa.replicas} to ${recommended} replicas.`);
  }

  state.capa.targetReplicas = recommended;
  if (state.capa.replicas < state.capa.targetReplicas) state.capa.replicas += 2;
  if (state.capa.replicas > state.capa.targetReplicas) state.capa.replicas -= 1;
  state.capa.replicas = clamp(state.capa.replicas, 2, 14);

  const rps = state.bookingSite.requestsPerSecond;
  const tradCapacity = state.traditional.replicas * 2800;
  const capaCapacity = state.capa.replicas * 3300;
  state.traditional.cpu = clamp(Math.round((rps / tradCapacity) * 78), 28, 99);
  state.capa.cpu = clamp(Math.round((rps / capaCapacity) * 60), 24, 82);
  state.traditional.latency = clamp(70 + Math.round(Math.max(0, rps - tradCapacity) / 85), 70, 2400);
  state.capa.latency = clamp(55 + Math.round(Math.max(0, rps - capaCapacity) / 180), 55, 620);
  state.bookingSite.queueDepth = Math.round(120 + Math.max(0, rps - capaCapacity) / 7 + Math.max(0, rps - tradCapacity) / 3);

  if (state.traditional.cpu > 72 && state.traditional.replicas < 12) {
    state.traditional.scalingDelay += 1;
    if (state.traditional.scalingDelay >= 4) {
      state.traditional.targetReplicas += 2;
      state.traditional.replicas = clamp(state.traditional.replicas + 1, 2, 12);
      state.traditional.scalingDelay = 0;
      pushLog('critical', `Traditional HPA finally added capacity after CPU overload: ${state.traditional.replicas} replicas.`);
    }
  }

  const tradOverflow = Math.max(0, rps - tradCapacity);
  const capaOverflow = Math.max(0, rps - capaCapacity);
  state.traditional.failedRequests += Math.round(tradOverflow / 120);
  state.capa.failedRequests += Math.round(capaOverflow / 450);
  state.traditional.queueOverflow = Math.round(tradOverflow / 35);
  state.capa.queueOverflow = Math.round(capaOverflow / 110);
  state.traditional.status = state.traditional.cpu > 80 ? 'overloaded' : state.traditional.cpu > 65 ? 'reacting late' : 'healthy';
  state.capa.status = state.prediction.spike_probability > 55 ? 'scaled before flood' : 'watching context';
  state.capa.leadTimeGained = state.activeEvent ? Math.max(0, state.activeEvent.floodTick - 3) * Math.round(TICK_MS / 1000) : 0;

  state.bookingSite.successfulBookings += Math.round(Math.min(rps, capaCapacity) / 280);
  state.bookingSite.failedBookings = state.traditional.failedRequests;
  const liveNotifications = [
    state.activeEvent ? state.activeEvent.headline : 'Fans browsing regular league matches.',
    state.scenarioStatus === 'signals-rising' ? 'Tickets selling fast warning triggered from social signals.' : 'Booking queue monitored in real time.',
    state.traditional.status === 'overloaded' ? 'Traditional lane is dropping checkout requests.' : 'CAPA lane is preserving checkout experience.'
  ];
  state.bookingSite.notifications = state.bookingSite.lastBooking && state.tick <= state.bookingSite.bookingFlashUntilTick
    ? [state.bookingSite.lastBooking.message, ...liveNotifications].slice(0, 3)
    : liveNotifications;

  if (state.secondsToSurge) {
    pushLog('warn', `Predicted traffic surge in ${state.secondsToSurge} seconds.`);
  }

  state.bookingSite.manualDemand = Math.round(state.bookingSite.manualDemand * 0.82);

  state.charts.push({
    tick: state.tick,
    users: state.bookingSite.liveUsers,
    requests: state.bookingSite.requestsPerSecond,
    traditionalLatency: state.traditional.latency,
    capaLatency: state.capa.latency,
    traditionalCpu: state.traditional.cpu,
    capaCpu: state.capa.cpu,
    traditionalFailures: state.traditional.failedRequests,
    capaFailures: state.capa.failedRequests,
    traditionalReplicas: state.traditional.replicas,
    capaReplicas: state.capa.replicas
  });
  state.charts = state.charts.slice(-48);

  if (isDbConnected() && state.tick % 3 === 0) {
    await Promise.allSettled([
      Telemetry.create(state),
      PredictionHistory.create({ tick: state.tick, features: currentFeatures(), prediction: state.prediction })
    ]);
  }

  io.emit('state', state);
}

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    service: 'capa-backend',
    dbConnected: isDbConnected(),
    mlFallbackActive: Boolean(state.prediction.fallback),
    activeScenario: state.activeEvent?.key || null
  });
});

app.get('/api/state', (req, res) => res.json(state));
app.get('/api/events', (req, res) => res.json(Object.values(STORY_EVENTS)));

async function triggerEvent(eventName, res) {
  const event = STORY_EVENTS[eventName];
  if (!event) return res.status(404).json({ error: 'Unknown event name' });
  resetScenario();
  state.activeEvent = event;
  state.phase = 'Black swan event posted';
  state.scenarioStatus = 'event-posted';
  state.bookingSite.notifications.unshift(event.headline);
  updateTimeline(1);
  pushLog('info', `${event.name}: ${event.headline}`);

  if (isDbConnected()) {
    await EventHistory.create({ key: event.key, label: event.name, impact: event.impact, description: event.headline, status: 'triggered' });
  }

  await advanceScenario();
  return res.json({ event, state });
}

app.post('/api/event/:eventName', (req, res) => triggerEvent(req.params.eventName, res));
app.post('/api/events/:eventName', (req, res) => triggerEvent(req.params.eventName, res));
app.post('/api/reset', (req, res) => {
  resetScenario();
  res.json(state);
});

app.post('/api/book', async (req, res) => {
  const matchId = req.body?.matchId || 'final';
  const match = state.matches.find((item) => item.id === matchId) || state.matches[0];
  const pressure = state.capa.latency + state.capa.queueOverflow / 3 + state.capa.cpu * 2;
  const succeeds = state.bookingSite.availableSeats > 0 && pressure < 680;
  const booking = {
    id: `CAPA-${state.tick}-${Math.round(Math.random() * 9999)}`,
    matchId: match.id,
    match: match.title,
    status: succeeds ? 'confirmed' : 'failed',
    message: succeeds
      ? `Booking confirmed for ${match.title}. CAPA kept checkout responsive.`
      : `Booking failed for ${match.title}. Queue pressure exceeded checkout capacity.`,
    latency: state.capa.latency,
    queueDepth: state.bookingSite.queueDepth
  };

  if (succeeds) {
    state.bookingSite.successfulBookings += 1;
    state.bookingSite.manualBookings += 1;
    state.bookingSite.manualDemand += match.id === 'final' ? 18000 : 8000;
    state.bookingSite.availableSeats = Math.max(0, state.bookingSite.availableSeats - 1);
    pushLog('success', `Ticket buying burst added ${match.id === 'final' ? '18,000' : '8,000'} requests/sec of checkout pressure.`);
    pushLog('success', `User booking succeeded at ${state.capa.latency}ms latency on CAPA lane.`);
  } else {
    state.bookingSite.failedBookings += 1;
    state.capa.failedRequests += 1;
    pushLog('critical', 'A checkout failed because queue pressure exceeded available serving capacity.');
  }

  state.bookingSite.lastBooking = booking;
  state.bookingSite.bookingFlashUntilTick = state.tick + 8;
  state.bookingSite.notifications = [booking.message, ...state.bookingSite.notifications].slice(0, 3);
  await advanceScenario();
  io.emit('state', state);
  res.status(succeeds ? 201 : 503).json({ booking, state });
});

io.on('connection', (socket) => socket.emit('state', state));

await connectDb(MONGO_URI);
await advanceScenario();
setInterval(() => advanceScenario().catch((error) => console.error('[simulation]', error)), TICK_MS);

server.listen(PORT, () => console.log(`[server] CAPA story simulation listening on ${PORT}`));
