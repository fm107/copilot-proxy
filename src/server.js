let env;

try {
  env = require('./config/env').env;
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const app = require('./app');

function startServer(port = env.port) {
  return app.listen(port, () => {
    console.log(`API listening on port ${port}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };
