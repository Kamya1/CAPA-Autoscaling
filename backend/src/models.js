import mongoose from 'mongoose';

const telemetrySchema = new mongoose.Schema(
  {
    tick: Number,
    phase: String,
    eventKey: String,
    traditional: Object,
    capa: Object,
    signals: Object,
    prediction: Object
  },
  { timestamps: true }
);

const eventSchema = new mongoose.Schema(
  {
    key: String,
    label: String,
    impact: Number,
    description: String,
    status: String
  },
  { timestamps: true }
);

const scalingLogSchema = new mongoose.Schema(
  {
    system: String,
    fromReplicas: Number,
    toReplicas: Number,
    reason: String,
    tick: Number,
    phase: String
  },
  { timestamps: true }
);

const predictionSchema = new mongoose.Schema(
  {
    tick: Number,
    features: Object,
    prediction: Object
  },
  { timestamps: true }
);

const experimentSchema = new mongoose.Schema(
  {
    eventKey: String,
    summary: Object
  },
  { timestamps: true }
);

export const Telemetry = mongoose.model('Telemetry', telemetrySchema);
export const EventHistory = mongoose.model('EventHistory', eventSchema);
export const ScalingLog = mongoose.model('ScalingLog', scalingLogSchema);
export const PredictionHistory = mongoose.model('PredictionHistory', predictionSchema);
export const ExperimentResult = mongoose.model('ExperimentResult', experimentSchema);
