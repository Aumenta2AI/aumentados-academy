import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { backendOrigin } from '../scripts/build-vercel.mjs';

test('reject invalid backend origins', () => {
  assert.equal(backendOrigin('https://api.example.test/'), 'https://api.example.test');
  for (const value of ['', 'http://api.example.test', 'https://user:secret@api.example.test', 'https://api.example.test/path', 'https://api.example.test/?token=secret', 'https://localhost', 'https://academy.vercel.app']) assert.throws(() => backendOrigin(value));
});
test('build requires backend and proxies every application route', async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'academy-vercel-'));
  const script = fileURLToPath(new URL('../scripts/build-vercel.mjs', import.meta.url));
  try {
    const env = { ...process.env }; delete env.ACADEMY_API_ORIGIN;
    assert.notEqual(spawnSync(process.execPath, [script], { cwd, env }).status, 0);
    const result = spawnSync(process.execPath, [script], { cwd, env: { ...env, ACADEMY_API_ORIGIN: 'https://api.example.test' } });
    assert.equal(result.status, 0, String(result.stderr));
    assert.deepEqual(JSON.parse(await readFile(join(cwd, '.vercel/output/config.json'), 'utf8')), {
      version: 3, routes: [{ src: '/(.*)', dest: 'https://api.example.test/$1' }]
    });
  } finally { await rm(cwd, { recursive: true, force: true }); }
});
