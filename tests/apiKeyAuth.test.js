const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

process.env.API_KEYS = 'test-key-a,test-key-b';
process.env.PORT = '0';

const app = require('../src/app');
const { apiKeyService } = require('../src/services/apiKeyService');

const secureEndpoint = '/v1/secure/ping';

test('API key authentication middleware', { concurrency: false }, async (t) => {
  await t.test('returns 401 when API key is missing', async () => {
    const response = await request(app).get(secureEndpoint);

    assert.equal(response.status, 401);
    assert.equal(response.body.error, 'missing_api_key');
  });

  await t.test('returns 403 when API key is invalid', async () => {
    const response = await request(app)
      .get(secureEndpoint)
      .set('X-API-Key', 'unknown-key');

    assert.equal(response.status, 403);
    assert.equal(response.body.error, 'invalid_api_key');
  });

  await t.test('allows requests that provide a valid X-API-Key header', async () => {
    const response = await request(app)
      .get(secureEndpoint)
      .set('X-API-Key', 'test-key-a');

    assert.equal(response.status, 200);
    assert.equal(response.body.message, 'pong');
    assert.ok(response.body.apiKeySuffix);
  });

  await t.test('allows requests that provide a valid Authorization header', async () => {
    const response = await request(app)
      .get(secureEndpoint)
      .set('Authorization', 'ApiKey test-key-b');

    assert.equal(response.status, 200);
    assert.equal(response.body.message, 'pong');
    assert.ok(response.body.apiKeySuffix);
  });

  await t.test('ApiKeyService can reload keys from the current environment', async () => {
    const originalKeys = process.env.API_KEYS;
    process.env.API_KEYS = 'rotated-key';

    try {
      apiKeyService.reloadFromEnv();
      assert.equal(apiKeyService.isValid('rotated-key'), true);
      assert.equal(apiKeyService.isValid('test-key-a'), false);
    } finally {
      process.env.API_KEYS = originalKeys;
      apiKeyService.reloadFromEnv();
    }
  });
});
