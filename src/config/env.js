const dotenv = require('dotenv');

dotenv.config();

const DEFAULT_PORT = 3000;
const KEY_SEPARATOR = /[\s,]+/;

const missingEnvMessage = [
  'API key configuration error.',
  'Set API_KEYS to a comma-separated list ("alpha,beta") or JSON array ("[\"alpha\",\"beta\"]"),',
  'or provide a single API_KEY.',
  'See .env.example for details.'
].join(' ');

function sanitize(value) {
  if (value === undefined || value === null) {
    return '';
  }

  if (typeof value === 'string') {
    return value.trim();
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    return value.toString();
  }

  return String(value).trim();
}

function parseApiKeys(rawValue) {
  if (!rawValue) {
    return [];
  }

  if (Array.isArray(rawValue)) {
    return rawValue.map((value) => sanitize(value)).filter(Boolean);
  }

  const normalized = sanitize(rawValue);
  if (!normalized) {
    return [];
  }

  if (normalized.startsWith('[')) {
    try {
      const parsed = JSON.parse(normalized);
      if (!Array.isArray(parsed)) {
        throw new Error('The provided value is not an array');
      }
      return parsed.map((value) => sanitize(value)).filter(Boolean);
    } catch (error) {
      throw new Error(
        `API_KEYS must be a comma separated list or JSON array. Unable to parse array value (${error.message}).`
      );
    }
  }

  return normalized
    .split(KEY_SEPARATOR)
    .map((value) => sanitize(value))
    .filter(Boolean);
}

function loadApiKeysFromEnv() {
  const rawValue = process.env.API_KEYS ?? process.env.API_KEY ?? '';
  const keys = parseApiKeys(rawValue);

  if (!keys.length) {
    throw new Error(missingEnvMessage);
  }

  return keys;
}

function resolvePort() {
  const rawPort = process.env.PORT ?? String(DEFAULT_PORT);
  const parsedPort = Number.parseInt(rawPort, 10);

  if (Number.isNaN(parsedPort) || parsedPort <= 0) {
    throw new Error(`Invalid PORT value "${rawPort}". Provide a positive integer.`);
  }

  return parsedPort;
}

const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: resolvePort(),
  apiKeys: loadApiKeysFromEnv(),
  apiKeyHeaderName: process.env.API_KEY_HEADER ?? 'X-API-Key',
};

module.exports = {
  env,
  parseApiKeys,
  loadApiKeysFromEnv,
};
