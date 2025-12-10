const express = require('express');

const { apiKeyAuth } = require('../middleware/apiKeyAuth');

const router = express.Router();

router.use(apiKeyAuth);

router.get('/ping', (req, res) => {
  const keySuffix = req.apiKey.slice(-4);
  res.json({
    message: 'pong',
    apiKeySuffix: keySuffix,
  });
});

module.exports = router;
