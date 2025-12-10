const { env, loadApiKeysFromEnv } = require('../config/env');

class ApiKeyService {
  constructor(initialKeys = []) {
    this._store = new Set();
    this.replace(initialKeys);
  }

  list() {
    return [...this._store];
  }

  isValid(key) {
    if (typeof key !== 'string' || !key.trim()) {
      return false;
    }

    return this._store.has(key.trim());
  }

  replace(keys) {
    if (!Array.isArray(keys) || !keys.length) {
      throw new Error('ApiKeyService requires a non-empty array of keys');
    }

    const normalizedKeys = keys
      .map((key) => {
        if (typeof key === 'string') {
          return key.trim();
        }
        return String(key ?? '').trim();
      })
      .filter(Boolean);

    if (!normalizedKeys.length) {
      throw new Error('ApiKeyService requires a non-empty array of keys');
    }

    this._store = new Set(normalizedKeys);
    return this.list();
  }

  reloadFromEnv() {
    const keys = loadApiKeysFromEnv();
    return this.replace(keys);
  }
}

const apiKeyService = new ApiKeyService(env.apiKeys);

module.exports = {
  ApiKeyService,
  apiKeyService,
};
