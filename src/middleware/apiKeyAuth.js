const { env } = require('../config/env');
const { apiKeyService } = require('../services/apiKeyService');

const AUTH_HEADER_NAME = 'authorization';
const AUTHORIZATION_SCHEMES = ['apikey', 'api-key', 'bearer'];

function extractApiKey(req) {
  const headerName = env.apiKeyHeaderName;
  const directHeader = req.get(headerName);
  if (directHeader && directHeader.trim()) {
    return directHeader.trim();
  }

  const authorization = req.get(AUTH_HEADER_NAME);
  if (!authorization) {
    return null;
  }

  const [scheme, ...rest] = authorization.split(' ');
  if (!rest.length) {
    return null;
  }

  const token = rest.join(' ').trim();
  if (!token) {
    return null;
  }

  if (!scheme) {
    return null;
  }

  const normalizedScheme = scheme.toLowerCase();
  if (!AUTHORIZATION_SCHEMES.includes(normalizedScheme)) {
    return null;
  }

  return token;
}

function apiKeyAuth(req, res, next) {
  const key = extractApiKey(req);

  if (!key) {
    return res.status(401).json({
      error: 'missing_api_key',
      message: `Provide an API key using the ${env.apiKeyHeaderName} header or Authorization: ApiKey <token>.`,
    });
  }

  if (!apiKeyService.isValid(key)) {
    return res.status(403).json({
      error: 'invalid_api_key',
      message: 'The provided API key is not recognized.',
    });
  }

  req.apiKey = key;
  return next();
}

module.exports = {
  apiKeyAuth,
  extractApiKey,
};
