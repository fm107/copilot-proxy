# API Key Auth Service

Secure Express.js service that protects endpoints with API key authentication. API keys are loaded from environment variables at startup so that rotation is as simple as updating configuration.

## Features

- 🔐 **Environment-driven security** – keys are read once at boot and validated on every request.
- ♻️ **Key rotation ready** – provide multiple keys (comma-separated or JSON array) for zero-downtime rotations.
- 🧩 **Reusable middleware** – `apiKeyAuth` can be attached to any route or router.
- 🚨 **Helpful errors** – missing keys return `401`, invalid keys return `403`, with actionable messages.
- 📘 **Documentation & tests** – built-in examples plus coverage via the Node test runner.

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the sample environment file and set your own keys:

   ```bash
   cp .env.example .env
   # edit .env to set API_KEYS and (optionally) PORT / API_KEY_HEADER
   ```

3. Start the server:

   ```bash
   npm start
   ```

4. Run the automated tests whenever you update the middleware:

   ```bash
   npm test
   ```

> **Requires Node.js 18+** (Node 20 LTS recommended for the built-in test runner).

## Environment Configuration

| Variable        | Description                                                                                                                                             | Example                                |
|-----------------|---------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------|
| `API_KEYS`      | Required. Comma-separated list or JSON array of allowed API keys.                                                                                        | `API_KEYS=alpha,beta,gamma`            |
| `API_KEY`       | Optional fallback for a single key when `API_KEYS` is not provided.                                                                                      | `API_KEY=alpha`                        |
| `API_KEY_HEADER`| Optional custom header name if `X-API-Key` cannot be used by your clients.                                                                               | `API_KEY_HEADER=X-Custom-Key`          |
| `PORT`          | Port for the HTTP server. Must be a positive integer.                                                                                                    | `PORT=4000`                            |

### Local development (`.env`)

```
PORT=4000
API_KEYS=local-dev-key-1,local-dev-key-2
API_KEY_HEADER=X-API-Key
```

### Production

Set the variables via your platform's secret manager (example for a Linux host):

```bash
export PORT=8080
export API_KEYS='["prod-key-001","prod-key-002"]'
export API_KEY_HEADER=X-API-Key
pm2 restart api-key-auth-service
```

Updating `API_KEYS` (or `API_KEY`) and restarting the process immediately rotates the accepted keys.

## API Usage

The `apiKeyAuth` middleware reads keys from:

- `X-API-Key: <token>` header
- `Authorization: ApiKey <token>` header (also accepts `Authorization: Bearer <token>`)

Example request using `curl`:

```bash
curl -H "X-API-Key: local-dev-key-1" http://localhost:4000/v1/secure/ping
```

Or using the `Authorization` header:

```bash
curl -H "Authorization: ApiKey local-dev-key-2" http://localhost:4000/v1/secure/ping
```

Successful responses include a simple payload:

```json
{
  "message": "pong",
  "apiKeySuffix": "key1"
}
```

### Error Responses

| Scenario            | Status | Body                                                                 |
|---------------------|--------|----------------------------------------------------------------------|
| Missing API key     | `401`  | `{ "error": "missing_api_key", "message": "Provide an API key..." }` |
| Invalid API key     | `403`  | `{ "error": "invalid_api_key", "message": "The provided API key is not recognized." }` |

## Middleware Usage

Attach the middleware to any route or router:

```js
const express = require('express');
const { apiKeyAuth } = require('./src/middleware/apiKeyAuth');

const router = express.Router();
router.get('/reports', apiKeyAuth, (req, res) => {
  res.json({ data: 'secure content', accessedBy: req.apiKey });
});
```

The project also exposes the `apiKeyService`, which supports `reloadFromEnv()` so you can refresh the allowed keys after updating environment variables without restarting the process (if your deployment setup keeps the process alive).

## Key Rotation Workflow

1. Add the new key to `API_KEYS` (keep the old ones in the list).
2. Deploy the updated environment variables.
3. Call `apiKeyService.reloadFromEnv()` or restart the service.
4. Remove the old key once all clients have switched.

Because the keys are stored as a set, duplicates are ignored and lookups remain `O(1)` even with larger allow-lists.
