import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  BadgeCheck,
  Bell,
  Brain,
  Clock,
  Cpu,
  Database,
  Gauge,
  RadioTower,
  RefreshCw,
  Server,
  ShieldCheck,
  ShoppingCart,
  Ticket,
  TrendingUp,
  Users,
  Zap
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { io } from 'socket.io-client';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API_URL;

const teamColors = {
  RCB: 'from-red-600 to-yellow-400',
  CSK: 'from-yellow-400 to-blue-600',
  MI: 'from-blue-700 to-cyan-400',
  KKR: 'from-violet-700 to-yellow-300',
  SRH: 'from-orange-500 to-black',
  RR: 'from-pink-500 to-blue-600'
};

function fmt(value) {
  return new Intl.NumberFormat('en-IN').format(Math.round(value || 0));
}

function Metric({ icon: Icon, label, value, tone = 'slate', sub }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700',
    green: 'bg-emerald-100 text-emerald-700',
    red: 'bg-red-100 text-red-700',
    blue: 'bg-sky-100 text-sky-700',
    amber: 'bg-amber-100 text-amber-800'
  };
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className={`grid h-9 w-9 place-items-center rounded-lg ${tones[tone]}`}><Icon size={18} /></div>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-normal text-slate-500">{label}</p>
          <strong className="mt-1 block text-2xl leading-none text-slate-950">{value}</strong>
          {sub ? <span className="mt-1 block text-sm text-slate-500">{sub}</span> : null}
        </div>
      </div>
    </div>
  );
}

function TeamBadge({ code }) {
  return (
    <div className={`grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br ${teamColors[code]} text-sm font-black text-white shadow`}>
      {code}
    </div>
  );
}

function BookingLayer({ state, events, onTrigger, onReset, onBook, loadingEvent, bookingMatch, bookingResult }) {
  const hot = state.scenarioStatus !== 'stable';
  return (
    <section className="overflow-hidden bg-slate-950 text-white">
      <div className="stadium-bowl border-b border-white/10">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-7 lg:grid-cols-[1fr_420px]">
          <div>
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <span className="rounded bg-red-600 px-3 py-1 text-xs font-bold uppercase tracking-normal">Live IPL Tickets</span>
              <span className="rounded bg-white/12 px-3 py-1 text-xs font-semibold">Ahmedabad final queue simulator</span>
              <span className={`rounded px-3 py-1 text-xs font-semibold ${hot ? 'bg-amber-400 text-slate-950' : 'bg-emerald-400 text-slate-950'}`}>
                {state.phase}
              </span>
            </div>
            <h1 className="max-w-4xl text-4xl font-black leading-tight md:text-6xl">
              IPL Final ticket rush, simulated live.
            </h1>
            <p className="mt-4 max-w-3xl text-lg text-slate-200">
              Watch social context rise first, CAPA predict the surge, and the booking platform absorb the fan flood before traditional CPU-based scaling catches up.
            </p>
            <div className="mt-7 grid max-w-4xl grid-cols-2 gap-3 md:grid-cols-4">
              <Metric icon={Users} label="Live users" value={fmt(state.bookingSite.liveUsers)} tone="blue" sub="fans on portal" />
              <Metric icon={ShoppingCart} label="Requests/sec" value={fmt(state.bookingSite.requestsPerSecond)} tone="amber" sub="checkout demand" />
              <Metric icon={Clock} label="Queue depth" value={fmt(state.bookingSite.queueDepth)} tone={state.bookingSite.queueDepth > 1000 ? 'red' : 'green'} sub="waiting users" />
              <Metric icon={Ticket} label="Seats left" value={fmt(state.bookingSite.availableSeats)} tone="slate" sub="final inventory" />
            </div>
          </div>

          <div className="rounded-lg border border-white/15 bg-white/10 p-4 shadow-2xl backdrop-blur">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-amber-200">Black Swan triggers</p>
                <h2 className="text-xl font-black">Pick the event</h2>
              </div>
              <button className="grid h-10 w-10 place-items-center rounded-lg border border-white/20 bg-white/10" onClick={onReset} aria-label="Reset simulation">
                <RefreshCw size={18} />
              </button>
            </div>
            <div className="grid gap-2">
              {events.map((event) => (
                <button
                  key={event.key}
                  onClick={() => onTrigger(event.key)}
                  disabled={loadingEvent === event.key}
                  className="rounded-lg border border-white/15 bg-white/10 p-3 text-left transition hover:border-amber-300 hover:bg-white/18 disabled:opacity-60"
                >
                  <strong className="block text-sm">{event.name}</strong>
                  <span className="mt-1 block text-xs text-slate-200">{event.headline}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="crowd-row h-10 opacity-60" />
      </div>

      <div className="mx-auto grid max-w-7xl gap-4 px-6 py-6 lg:grid-cols-3">
        {bookingResult ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`lg:col-span-3 rounded-lg border p-4 text-sm font-bold shadow-xl ${
              bookingResult.status === 'confirmed'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-red-300 bg-red-50 text-red-900'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>{bookingResult.message}</span>
              <span className="rounded bg-white px-3 py-1 text-xs">ID {bookingResult.id}</span>
            </div>
          </motion.div>
        ) : null}
        {state.matches.map((match) => (
          <motion.article layout key={match.id} className="rounded-lg border border-white/10 bg-white p-4 text-slate-950 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-red-600">{match.date}</p>
                <h3 className="mt-1 text-xl font-black">{match.title}</h3>
                <p className="text-sm text-slate-500">{match.stadium}, {match.city}</p>
              </div>
              <span className={`rounded px-2 py-1 text-xs font-bold ${match.demand === 'High' || hot ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
                {hot && match.id === 'final' ? 'Selling fast' : match.demand}
              </span>
            </div>
            <div className="my-5 flex items-center justify-center gap-4">
              <TeamBadge code={match.teams[0]} />
              <span className="text-sm font-black text-slate-400">VS</span>
              <TeamBadge code={match.teams[1]} />
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-3">
              <div>
                <p className="text-xs text-slate-500">From</p>
                <strong>{match.price}</strong>
                <p className="mt-1 text-xs font-semibold text-slate-500">
                  {fmt(match.id === 'final' ? state.bookingSite.availableSeats : match.availableSeats)} seats left
                </p>
              </div>
              <button
                onClick={() => onBook(match.id)}
                disabled={bookingMatch === match.id}
                className={`rounded-lg px-4 py-2 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-70 ${hot && match.id === 'final' ? 'pulse-alert bg-red-600' : 'bg-slate-950'}`}
              >
                {bookingMatch === match.id ? 'Booking...' : 'Buy Tickets'}
              </button>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

function RequestAnimation({ state }) {
  const count = Math.min(18, Math.max(6, Math.round(state.bookingSite.requestsPerSecond / 4500)));
  return (
    <div className="request-stream relative h-14 overflow-hidden rounded-lg border border-slate-200 bg-slate-950">
      {Array.from({ length: count }).map((_, index) => (
        <span
          key={index}
          className="absolute top-1/2 h-2 w-10 rounded-full bg-amber-300"
          style={{ left: `${index * -8}%`, animationDelay: `${index * 0.12}s` }}
        />
      ))}
    </div>
  );
}

function AutoscalerPanel({ title, data, type }) {
  const isCapa = type === 'capa';
  const overloaded = data.status === 'overloaded';
  return (
    <section className={`rounded-lg border bg-white p-5 shadow-sm ${overloaded ? 'border-red-300' : isCapa ? 'border-emerald-300' : 'border-slate-200'}`}>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className={`text-xs font-black uppercase ${isCapa ? 'text-emerald-700' : 'text-red-700'}`}>{title}</p>
          <h3 className="text-2xl font-black text-slate-950">{data.status}</h3>
        </div>
        <div className={`grid h-12 w-12 place-items-center rounded-lg ${isCapa ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
          {isCapa ? <ShieldCheck /> : <AlertTriangle />}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Metric icon={Server} label="Replicas" value={data.replicas} tone={isCapa ? 'green' : 'red'} sub={`target ${data.targetReplicas}`} />
        <Metric icon={Cpu} label="CPU" value={`${data.cpu}%`} tone={data.cpu > 80 ? 'red' : 'green'} sub="cluster load" />
        <Metric icon={Gauge} label="Latency" value={`${data.latency}ms`} tone={data.latency > 500 ? 'red' : 'green'} sub="checkout p95" />
        <Metric icon={AlertTriangle} label="Failures" value={fmt(data.failedRequests)} tone={data.failedRequests > 0 ? 'red' : 'green'} sub="dropped bookings" />
      </div>
      <div className="mt-4 flex gap-1">
        {Array.from({ length: 14 }).map((_, index) => (
          <motion.div
            key={index}
            animate={{ opacity: index < data.replicas ? 1 : 0.2, scale: index < data.replicas ? 1 : 0.92 }}
            className={`h-9 flex-1 rounded ${index < data.replicas ? (isCapa ? 'bg-emerald-500' : 'bg-red-500') : 'bg-slate-200'}`}
          />
        ))}
      </div>
    </section>
  );
}

function ScalingControl({ state, onTrigger, loadingEvent }) {
  const isBaseline = state.scenarioStatus === 'stable';
  return (
    <section className="rounded-lg border border-amber-300 bg-amber-50 p-4 shadow-sm lg:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase text-amber-800">Replica scaling trigger</p>
          <h2 className="text-xl font-black text-slate-950">
            {isBaseline ? 'Replicas stay at 2 until a real surge signal appears.' : 'Scaling scenario is running live.'}
          </h2>
          <p className="mt-1 text-sm text-slate-700">
            Event buttons demonstrate context-driven predictive scaling. Buy Tickets now creates checkout pressure, so repeated buying also raises requests, CPU, and replicas.
          </p>
        </div>
        <button
          onClick={() => onTrigger('bcci_ipl_final')}
          disabled={loadingEvent === 'bcci_ipl_final'}
          className="rounded-lg bg-slate-950 px-5 py-3 text-sm font-black text-white shadow hover:bg-slate-800 disabled:cursor-wait disabled:opacity-70"
        >
          {loadingEvent === 'bcci_ipl_final' ? 'Starting...' : 'Start IPL Surge Demo'}
        </button>
      </div>
    </section>
  );
}

function AIInsights({ state }) {
  const signals = [
    ['Trend score', state.signals.trend_score],
    ['Mention velocity', state.signals.mention_velocity],
    ['Sentiment', state.signals.sentiment_score],
    ['Event relevance', state.signals.event_relevance]
  ];
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-start justify-between">
        <div>
          <p className="text-xs font-black uppercase text-sky-700">AI reasoning panel</p>
          <h2 className="text-2xl font-black">Context before CPU</h2>
        </div>
        <Brain className="text-sky-700" />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {signals.map(([label, value]) => (
          <div key={label}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="font-semibold text-slate-600">{label}</span>
              <strong>{fmt(value)}</strong>
            </div>
            <div className="h-2 overflow-hidden rounded bg-slate-100">
              <motion.div className="h-full rounded bg-sky-600" animate={{ width: `${Math.min(100, label === 'Mention velocity' ? value / 140 : value)}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3">
        <Metric icon={TrendingUp} label="Spike probability" value={`${state.prediction.spike_probability}%`} tone="amber" />
        <Metric icon={Users} label="Predicted traffic" value={fmt(state.prediction.future_traffic)} tone="blue" />
        <Metric icon={Zap} label="Recommended pods" value={state.prediction.recommended_pods} tone="green" />
      </div>
      <div className="mt-5 rounded-lg bg-slate-950 p-4 text-sm text-slate-100">
        {state.reasoningLogs.map((log) => (
          <div key={`${log.tick}-${log.message}`} className="mb-2 flex gap-3 last:mb-0">
            <span className={`mt-1 h-2 w-2 rounded-full ${log.level === 'critical' ? 'bg-red-400' : log.level === 'success' ? 'bg-emerald-400' : log.level === 'warn' ? 'bg-amber-300' : 'bg-sky-300'}`} />
            <span>{log.message}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Timeline({ state }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <Bell className="text-red-600" />
        <h2 className="text-2xl font-black">Realtime Causal Timeline</h2>
      </div>
      <div className="grid gap-3 md:grid-cols-6">
        {state.timeline.map((item, index) => (
          <div key={item.label} className={`rounded-lg border p-3 ${item.status === 'active' ? 'border-amber-400 bg-amber-50' : item.status === 'done' ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}>
            <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-slate-950 text-sm font-black text-white">{index + 1}</div>
            <p className="text-sm font-bold text-slate-800">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function ResearchCharts({ state }) {
  const data = state.charts || [];
  const comparison = [
    { name: 'Latency', Traditional: state.traditional.latency, CAPA: state.capa.latency },
    { name: 'Failures', Traditional: state.traditional.failedRequests, CAPA: state.capa.failedRequests },
    { name: 'Queue', Traditional: state.traditional.queueOverflow, CAPA: state.capa.queueOverflow },
    { name: 'Replicas', Traditional: state.traditional.replicas, CAPA: state.capa.replicas }
  ];
  return (
    <section className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-2xl font-black">Latency and CPU Over Time</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="tick" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="traditionalLatency" stroke="#dc2626" strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="capaLatency" stroke="#059669" strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="traditionalCpu" stroke="#f97316" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="capaCpu" stroke="#0284c7" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-2xl font-black">Research Comparison</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparison}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="Traditional" fill="#dc2626" radius={[5, 5, 0, 0]} />
              <Bar dataKey="CAPA" fill="#059669" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
        <h2 className="mb-4 text-2xl font-black">Live User Flood and Request Rate</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="tick" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="users" stroke="#1d4ed8" fill="#bfdbfe" />
              <Area type="monotone" dataKey="requests" stroke="#c2410c" fill="#fed7aa" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

function App() {
  const [health, setHealth] = useState(null);
  const [state, setState] = useState(null);
  const [events, setEvents] = useState([]);
  const [loadingEvent, setLoadingEvent] = useState('');
  const [bookingMatch, setBookingMatch] = useState('');
  const [bookingResult, setBookingResult] = useState(null);

  async function loadInitial() {
    const [healthRes, stateRes, eventsRes] = await Promise.all([
      fetch(`${API_URL}/health`),
      fetch(`${API_URL}/api/state`),
      fetch(`${API_URL}/api/events`)
    ]);
    setHealth(await healthRes.json());
    setState(await stateRes.json());
    setEvents(await eventsRes.json());
  }

  useEffect(() => {
    loadInitial().catch(console.error);
    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    socket.on('state', setState);
    return () => socket.disconnect();
  }, []);

  const orderedEvents = useMemo(() => events.slice(0, 6), [events]);

  async function triggerEvent(key) {
    setLoadingEvent(key);
    const response = await fetch(`${API_URL}/api/event/${key}`, { method: 'POST' });
    const data = await response.json();
    setState(data.state);
    setLoadingEvent('');
  }

  async function reset() {
    const response = await fetch(`${API_URL}/api/reset`, { method: 'POST' });
    setState(await response.json());
    setBookingResult(null);
  }

  async function book(matchId) {
    setBookingMatch(matchId);
    try {
      const response = await fetch(`${API_URL}/api/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matchId })
      });
      const data = await response.json();
      setBookingResult(data.booking);
      setState(data.state);
    } catch (error) {
      setBookingResult({
        id: 'NETWORK',
        status: 'failed',
        message: `Booking request could not reach backend at ${API_URL}.`
      });
    } finally {
      setBookingMatch('');
    }
  }

  if (!state) {
    return <main className="grid min-h-screen place-items-center bg-slate-950 text-white">Loading CAPA crisis simulator...</main>;
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <BookingLayer
        state={state}
        events={orderedEvents}
        onTrigger={triggerEvent}
        onReset={reset}
        onBook={book}
        loadingEvent={loadingEvent}
        bookingMatch={bookingMatch}
        bookingResult={bookingResult || state.bookingSite.lastBooking}
      />

      <section className="mx-auto grid max-w-7xl gap-4 px-6 py-6 lg:grid-cols-[1fr_420px]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-black uppercase text-slate-500">Live request flood</p>
              <h2 className="text-2xl font-black">Fans moving from announcement to checkout</h2>
            </div>
            <RadioTower className="text-amber-600" />
          </div>
          <RequestAnimation state={state} />
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <Metric icon={BadgeCheck} label="Successful bookings" value={fmt(state.bookingSite.successfulBookings)} tone="green" />
            <Metric icon={AlertTriangle} label="Failed bookings" value={fmt(state.bookingSite.failedBookings)} tone={state.bookingSite.failedBookings ? 'red' : 'green'} />
            <Metric icon={Clock} label="Lead time gained" value={`${state.capa.leadTimeGained}s`} tone="blue" />
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <Database size={18} className={health?.dbConnected ? 'text-emerald-600' : 'text-red-600'} />
            <strong>System Status</strong>
          </div>
          <div className="grid gap-2 text-sm">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span className="text-slate-600">Telemetry database</span>
              <strong className={health?.dbConnected ? 'text-emerald-700' : 'text-red-700'}>
                {health?.dbConnected ? 'MongoDB connected' : 'Disconnected'}
              </strong>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span className="text-slate-600">Prediction engine</span>
              <strong className={health?.mlFallbackActive ? 'text-amber-700' : 'text-emerald-700'}>
                {health?.mlFallbackActive ? 'Fallback mode' : 'RandomForest active'}
              </strong>
            </div>
          </div>
          <div className="mt-4 rounded-lg border border-slate-200 p-3">
            <p className="text-xs font-black uppercase text-slate-500">Latest booking result</p>
            {state.bookingSite.lastBooking ? (
              <div className={`mt-2 rounded-lg px-3 py-2 text-sm font-bold ${state.bookingSite.lastBooking.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                {state.bookingSite.lastBooking.message}
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-500">No manual booking yet.</p>
            )}
          </div>
          <div className="mt-4 space-y-2">
            <p className="text-xs font-black uppercase text-slate-500">Live notices</p>
            {state.bookingSite.notifications.slice(0, 3).map((note) => (
              <div key={note} className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700">{note}</div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-6 pb-6 lg:grid-cols-2">
        <ScalingControl state={state} onTrigger={triggerEvent} loadingEvent={loadingEvent} />
        <AutoscalerPanel title="Traditional Autoscaler" data={state.traditional} type="traditional" />
        <AutoscalerPanel title="CAPA Autoscaler" data={state.capa} type="capa" />
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-6 pb-6">
        <AIInsights state={state} />
        <Timeline state={state} />
        <ResearchCharts state={state} />
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
