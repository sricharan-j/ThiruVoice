import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:8787'
export default defineConfig({
  testMatch: 'smoke.spec.ts',
  use: { baseURL, channel: process.env.TEST_BROWSER_CHANNEL || undefined },
  webServer: [{
    command: 'npm run dev:worker',
    cwd: process.cwd(),
    url: baseURL + '/api/health',
    env: { WRANGLER_SEND_METRICS: 'false' },
    timeout: 60000,
  }, {
    command: 'npx wrangler dev --local --config wrangler.trial.jsonc --ip 127.0.0.1 --port 8790 --inspector-port 9241 --log-level error',
    cwd: process.cwd(),
    port: 8790,
    env: { WRANGLER_SEND_METRICS: 'false' },
    timeout: 60000,
  }],
})
