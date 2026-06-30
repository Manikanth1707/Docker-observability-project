const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://mongodb:27017/mydb';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const partSchema = new mongoose.Schema({
  name: String,
  category: String,
  description: String,
  material: String,
  weight: String,
  hotspot: { x: Number, y: Number },
  icon: String,
  order: Number
});

const specSchema = new mongoose.Schema({
  label: String,
  value: String,
  unit: String,
  category: String,
  order: Number
});

const buildSchema = new mongoose.Schema({
  name: String,
  color: String,
  package: String,
  notes: String,
  createdAt: { type: Date, default: Date.now }
});

const Part = mongoose.model('Part', partSchema);
const Spec = mongoose.model('Spec', specSchema);
const Build = mongoose.model('Build', buildSchema);

const SEED_PARTS = [
  { name: 'Flat-Six Engine', category: 'Powertrain', description: 'Twin-turbocharged 3.0L boxer engine delivering relentless torque and the signature Porsche rear-weight balance.', material: 'Aluminum alloy block', weight: '198 kg', hotspot: { x: 62, y: 48 }, icon: 'engine', order: 1 },
  { name: 'PDK Transmission', category: 'Powertrain', description: '8-speed Porsche Doppelkupplung with lightning shifts — manual soul, automatic precision.', material: 'Magnesium housing', weight: '74 kg', hotspot: { x: 48, y: 58 }, icon: 'transmission', order: 2 },
  { name: 'Carbon Ceramic Brakes', category: 'Chassis', description: 'PCCB system with 10-piston front calipers — fade-free stopping from track speeds.', material: 'Carbon ceramic composite', weight: '18 kg per rotor', hotspot: { x: 22, y: 72 }, icon: 'brakes', order: 3 },
  { name: 'Active Suspension', category: 'Chassis', description: 'PASM adaptive dampers read the road 100 times per second for flat cornering.', material: 'Forged aluminum', weight: '42 kg', hotspot: { x: 35, y: 68 }, icon: 'suspension', order: 4 },
  { name: 'Aerodynamic Body', category: 'Exterior', description: 'Sculpted curves channel airflow — active rear wing deploys at 120 km/h for downforce.', material: 'Aluminum & composite', weight: '1,450 kg curb', hotspot: { x: 50, y: 35 }, icon: 'body', order: 5 },
  { name: 'LED Matrix Headlights', category: 'Exterior', description: '84-pixel matrix beams adapt to traffic — illuminating the road without blinding others.', material: 'Polycarbonate lens', weight: '4.2 kg', hotspot: { x: 78, y: 42 }, icon: 'lights', order: 6 },
  { name: 'Sport Exhaust', category: 'Performance', description: 'Titanium tailpipes sing the flat-six anthem — symphonic at idle, thunderous at redline.', material: 'Stainless & titanium', weight: '28 kg', hotspot: { x: 12, y: 52 }, icon: 'exhaust', order: 7 },
  { name: 'Carbon Bucket Seats', category: 'Interior', description: 'Full bucket seats with Alcantara — driver-focused cockpit wrapped in Stuttgart craftsmanship.', material: 'Carbon fiber shell', weight: '10 kg each', hotspot: { x: 55, y: 28 }, icon: 'seats', order: 8 }
];

const SEED_SPECS = [
  { label: '0–100 km/h', value: '3.4', unit: 'sec', category: 'Performance', order: 1 },
  { label: 'Top Speed', value: '308', unit: 'km/h', category: 'Performance', order: 2 },
  { label: 'Horsepower', value: '450', unit: 'PS', category: 'Engine', order: 3 },
  { label: 'Torque', value: '530', unit: 'Nm', category: 'Engine', order: 4 },
  { label: 'Displacement', value: '3.0', unit: 'L', category: 'Engine', order: 5 },
  { label: 'Power-to-Weight', value: '2.98', unit: 'kg/PS', category: 'Performance', order: 6 },
  { label: 'Drag Coefficient', value: '0.31', unit: 'Cd', category: 'Aerodynamics', order: 7 },
  { label: 'Fuel Tank', value: '67', unit: 'L', category: 'Efficiency', order: 8 }
];

async function seedDatabase() {
  const partCount = await Part.countDocuments();
  if (partCount === 0) {
    await Part.insertMany(SEED_PARTS);
    console.log('Seeded Porsche 911 parts');
  }
  const specCount = await Spec.countDocuments();
  if (specCount === 0) {
    await Spec.insertMany(SEED_SPECS);
    console.log('Seeded Porsche 911 specs');
  }
}

mongoose.connect(MONGO_URL)
  .then(async () => {
    console.log('Connected to MongoDB');
    await seedDatabase();
  })
  .catch(err => console.error('MongoDB error:', err));

app.get('/health', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbHealthy = dbState === 1;
  res.status(dbHealthy ? 200 : 503).json({
    status: dbHealthy ? 'healthy' : 'unhealthy',
    database: dbHealthy ? 'connected' : 'disconnected'
  });
});

app.get('/api/parts', async (req, res) => {
  const parts = await Part.find().sort({ order: 1 });
  res.json({ success: true, data: parts });
});

app.get('/api/specs', async (req, res) => {
  const specs = await Spec.find().sort({ order: 1 });
  res.json({ success: true, data: specs });
});

app.get('/api/builds', async (req, res) => {
  const builds = await Build.find().sort({ createdAt: -1 }).limit(20);
  res.json({ success: true, data: builds });
});

app.post('/api/builds', async (req, res) => {
  const build = new Build(req.body);
  await build.save();
  res.json({ success: true, data: build });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Porsche 911 Experience running on port ${PORT}`);
});