const express = require('express');

const secureRoutes = require('./routes/secure');

const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/v1/secure', secureRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.status || err.statusCode || 500;
  return res.status(statusCode).json({
    error: err.code || 'internal_server_error',
    message: err.message || 'An unexpected error occurred.',
  });
});

module.exports = app;
