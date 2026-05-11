import { strict as assert } from 'node:assert';
import { test } from 'node:test';

import { fromExtension, toExtension } from '../src/server.js';

test('looks up common types by bare extension', () => {
  assert.equal(fromExtension('json'), 'application/json');
  assert.equal(fromExtension('png'), 'image/png');
  assert.equal(fromExtension('pdf'), 'application/pdf');
});

test('accepts leading dot', () => {
  assert.equal(fromExtension('.json'), 'application/json');
});

test('accepts a full filename', () => {
  assert.equal(fromExtension('report.pdf'), 'application/pdf');
  assert.equal(fromExtension('archive.tar.gz'), 'application/gzip');
});

test('returns null for unknown extensions', () => {
  assert.equal(fromExtension('thisextdoesnotexist'), null);
});

test('inverse: content-type → extension', () => {
  assert.equal(toExtension('application/json'), 'json');
  assert.equal(toExtension('image/png'), 'png');
});

test('returns null for unknown content-types', () => {
  assert.equal(toExtension('application/x-no-such-thing'), null);
});
