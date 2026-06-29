import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));

// Country Explorer runs inside this hub's origin, so its relative `/countries/v5`
// requests hit this dev server and are proxied here with the Authorization header
// injected server-side. The key is read from REST_COUNTRIES_API_KEY or the
// gitignored proxy.secrets.json (see proxy.secrets.example.json).
function resolveApiKey(): string | undefined {
  if (process.env.REST_COUNTRIES_API_KEY) {
    return process.env.REST_COUNTRIES_API_KEY;
  }
  try {
    const secrets = JSON.parse(
      fs.readFileSync(path.join(dir, 'proxy.secrets.json'), 'utf8'),
    );
    return secrets.apiKey;
  } catch {
    return undefined;
  }
}

const apiKey = resolveApiKey();
if (!apiKey) {
  console.warn(
    '[proxy] No REST Countries API key found. Set REST_COUNTRIES_API_KEY or create ' +
      'proxy.secrets.json (see proxy.secrets.example.json). Country Explorer data will 401.',
  );
}

export default defineConfig({
  server: {
    port: 4200,
    proxy: {
      '/countries/v5': {
        target: 'https://api.restcountries.com',
        changeOrigin: true,
        secure: true,
        headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : {},
      },
    },
  },
});
