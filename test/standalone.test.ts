import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import describe from '../plugins/shell-command/index.ts';

test('only the host handles commands', () => {
  const descriptor = JSON.parse(readFileSync('plugins/shell-command/plugin.json', 'utf8'));
  assert.deepEqual(descriptor.permissions, { version: 1, required: [{
    type: 'program', name: 'command', repository: 'tader/switchboard-plugin-shell-command',
    actions: ['run'], fixedCommand: true,
  }], optional: [] });
  assert.equal(descriptor.settings, undefined);
  const unavailable = new Proxy({}, {get(){throw new Error('Unexpected access')}});
  assert.deepEqual(describe(unavailable, {action:'describe'}), {name:'Shell command'});
  assert.throws(() => describe(unavailable, {action:'request'}), /Unsupported operation/);
});
