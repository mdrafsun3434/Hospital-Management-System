require('dotenv').config();
require('./async-patch');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: '1mb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 50 }));   // API security
app.use('/api', require('./routes'));
app.use((err, req, res, next) => {                                        // validation + error handler
  const code = err.name === 'ValidationError' || err.code === 11000 ? 400 : 500;
  res.status(code).json({ message: err.code === 11000 ? 'Duplicate value' : err.message });
});
connectDB().then(() => app.listen(process.env.PORT || 5000, () => console.log('API running')));
