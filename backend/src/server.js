const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*', allowedHeaders: ['Content-Type', 'x-user-id'] }));
app.use(express.json());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 500 }));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => { console.error('MongoDB error:', err); process.exit(1); });

app.use('/api/sections', require('./routes/sections'));
app.use('/api/tasks',    require('./routes/tasks'));
app.use('/api/logs',     require('./routes/logs'));
app.use('/api/stats',    require('./routes/stats'));
app.get('/api/health',   (_, res) => res.json({ status: 'ok', ts: Date.now() }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server on port ${PORT}`));
