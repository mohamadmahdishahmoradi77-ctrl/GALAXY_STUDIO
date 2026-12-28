import { test } from './helpers/legacy-page-test.mjs';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const ownerPath = join(root, 'owner.html');
const owner = existsSync(ownerPath) ? readFileSync(ownerPath, 'utf8') : null;

test('owner console uses the NOVA STUDIO Owner display label while retaining real session identity', { skip: !owner }, () => {
  assert.match(owner, /<title>NOVA STUDIO Owner · Owner Console<\/title>/);
  assert.match(owner, /NOVA STUDIO OWNER · OWNER CONTROL CENTER/);
  assert.match(owner, /NOVA STUDIO Owner · Signed in as '\+\(user\.username\|\|user\.email\|\|'Owner'\)/);
});

test('the active gaming homepage uses NOVA GAME and contains no superseded brand names or embedded legacy logo', () => {
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : entry.name === 'index.html' ? [path] : [];
  });
  const pages = walk(root);
  assert.equal(pages.length, 1, 'Only the active root index.html is packaged; historical duplicate HTML variants were intentionally removed');
  assert.ok(pages[0].endsWith('index.html'), 'The remaining index page must be the active root index.html');
  for (const path of pages) {
    const html = readFileSync(path, 'utf8');
    assert.match(html, /NOVA GAME/, `Missing NOVA GAME identity in ${path}`);
    assert.doesNotMatch(html, /GALAXY\s+STUDIO|STELLAR\s+GAME|STAR\s+CLUB|TROLL\s+STODIO/i, `Superseded brand identity remains in ${path}`);
    assert.doesNotMatch(html, /<svg[^>]*(?:logo|brand)|aria-label=["'][^"']*logo/i, `An embedded legacy logo may remain in ${path}`);
    assert.doesNotMatch(html, /gt-logo-symbol/i, `Unused legacy logo CSS remains in ${path}`);
  }
});

test('account center uses NOVA GAME while the parent-company wordmark is text-only', () => {
  const accountPath = join(root, 'account.html');
  assert.ok(existsSync(accountPath), 'The account center must remain packaged');
  const html = readFileSync(accountPath, 'utf8');
  assert.match(html, /NOVA GAME/);
  assert.match(html, /NOVA STUDIO/);
  assert.doesNotMatch(html, /GALAXY\s+STUDIO|STELLAR\s+GAME|STAR\s+CLUB|TROLL\s+STODIO/i);
  assert.doesNotMatch(html, /<svg[^>]*(?:logo|brand)|aria-label=["'][^"']*logo/i);
});
