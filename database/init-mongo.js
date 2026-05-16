db = db.getSiblingDB('capa_autoscaling');

db.createCollection('telemetries');
db.createCollection('eventhistories');
db.createCollection('scalinglogs');
db.createCollection('predictionhistories');
db.createCollection('experimentresults');

db.telemetries.createIndex({ createdAt: -1 });
db.eventhistories.createIndex({ createdAt: -1 });
db.predictionhistories.createIndex({ createdAt: -1 });
