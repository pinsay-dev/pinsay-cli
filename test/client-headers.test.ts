import { test } from 'node:test';
import * as assert from 'node:assert';
import { clientHeaders, setClientCommand, userAgent } from '../src/client-headers.js';

test('clientHeaders names the cli, its version and a UA with node major + platform', () => {
  setClientCommand(undefined);
  const h = clientHeaders();
  assert.strictEqual(h['X-PinSay-Client'], 'cli');
  assert.ok(h['X-PinSay-Client-Version'].length > 0);
  assert.match(h['User-Agent'], /^@pinsay\/cli\/\S+ \(node \d+; [a-z0-9]+\)$/);
  assert.strictEqual(h['X-PinSay-Command'], undefined);
});

test('the command header carries only a plain command name', () => {
  setClientCommand('apply');
  assert.strictEqual(clientHeaders()['X-PinSay-Command'], 'apply');
  setClientCommand('../etc/passwd');
  assert.strictEqual(clientHeaders()['X-PinSay-Command'], undefined);
  setClientCommand('A'.repeat(50));
  assert.strictEqual(clientHeaders()['X-PinSay-Command'], undefined);
  setClientCommand(undefined);
});

test('time zone header is an IANA name when present', () => {
  const tz = clientHeaders()['X-PinSay-TZ'];
  if (tz !== undefined) assert.match(tz, /^[A-Za-z_]+(\/[A-Za-z0-9_+\-]+)*$|^UTC$/);
});

test('userAgent matches the documented format', () => {
  assert.ok(userAgent().startsWith('@pinsay/cli/'));
});
