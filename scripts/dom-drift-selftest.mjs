/**
 * Checks scripts/dom-drift.ts without a browser: a snapshot built from the gates' own rows is
 * green, and each thing SOOP could change turns it red by name. No snapshot, or one dated
 * before today under --fresh, is red too.
 *
 *   node scripts/dom-drift-selftest.mjs
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { soopChat, messageRow, roomMessage } from '../test/e2e/soop-dom.mjs';

const run = (recon, ...flags) =>
  spawnSync('npx', ['tsx', 'scripts/dom-drift.ts', recon, ...flags], { encoding: 'utf8', shell: process.platform === 'win32' });

const dir = mkdtempSync(path.join(tmpdir(), 'drift-'));
const snapshot = (name, html, date = new Date().toISOString().slice(0, 10)) => {
  const d = path.join(dir, name);
  mkdirSync(path.join(d, 'live'), { recursive: true });
  writeFileSync(path.join(d, 'live', 'dom.html'), html);
  writeFileSync(path.join(d, 'live', 'measure.json'), JSON.stringify({ date }));
  return d;
};

try {
  const good = soopChat(
    roomMessage('방송 규칙을 지켜 주세요') + ['구만원', '안녕하세요', '이번 판 이겼다', '너무 느려요'].map((t, i) => messageRow(t, `시청자${i}`)).join(''),
  );
  let r = run(snapshot('good', good), '--fresh');
  assert.equal(r.status, 0, r.stdout + r.stderr);

  const red = (name, html, what, date) => {
    r = run(snapshot(name, html, date), '--fresh');
    assert.equal(r.status, 1, `${name} stayed green: ${r.stdout}`);
    assert.match(r.stdout, what, name);
  };
  red('stale', good, /snapshot dated 2000-01-01/, '2000-01-01');
  red('list', good.replaceAll('id="chat_area"', 'x1'), /no list/);
  red('text', good.replaceAll('text-original', 'x2'), /0 rows with text/);
  red('author', good.replaceAll('user_nick', 'x4'), /author on 0\/4/);
  red('body', good.replaceAll('class="message-text"', 'x3'), /0 rows with text/);

  const empty = path.join(dir, 'empty');
  mkdirSync(empty);
  r = run(empty);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /no snapshot/);
  console.log('dom-drift selftest ok (7)');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
