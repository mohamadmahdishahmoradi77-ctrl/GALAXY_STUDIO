import assert from 'node:assert/strict';
import fs from 'node:fs';

const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const manifest = JSON.parse(fs.readFileSync(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
assert.ok(manifest.icons.some(icon => icon.src === '/assets/images/nova-app-placeholder.svg'), 'PWA manifest must reference the temporary icon');
assert.ok(fs.existsSync(new URL('../assets/images/nova-app-placeholder.svg', import.meta.url)), 'PWA icon must exist under the server-exposed assets directory');
assert.match(sw, /const CACHE='nova-game-v22';/, 'cache namespace must change when shipped assets change');
assert.match(sw, /u\.pathname\.startsWith\('\/api\/'\)/, 'API responses must bypass the service-worker cache');
assert.match(sw, /u\.searchParams\.has\('reset'\)/, 'password-reset URLs must bypass the service-worker cache');
assert.match(sw, /u\.searchParams\.has\('token'\)/, 'token-bearing URLs must bypass the service-worker cache');
assert.match(sw, /u\.searchParams\.has\('code'\)/, 'code-bearing URLs must bypass the service-worker cache');
console.log('Service worker security tests passed: cache versioning and sensitive URL bypass.');
