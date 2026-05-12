require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');

const searchRouter = require('./routes/search');
const shelfRouter = require('./routes/shelf');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/search', searchRouter);
app.use('/api/shelf', shelfRouter);

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/shelf', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'shelf.html'));
});

app.get('/healthz', (_req, res) => {
  res.json({
    ok: true,
    mongoConnected: mongoose.connection.readyState === 1,
  });
});

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

async function start() {
  if (!MONGODB_URI) {
    console.error('FATAL: MONGODB_URI is not set. Copy .env.example to .env.');
    process.exit(1);
  }
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`BookBuddy listening on http://localhost:${PORT}`);
  });
}

start();
