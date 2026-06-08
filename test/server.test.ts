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

test('content-type lookup ignores parameters and case', () => {
  assert.equal(toExtension('application/json; charset=utf-8'), 'json');
  assert.equal(toExtension('APPLICATION/JSON'), 'json');
});

test('returns null (not "") for an empty content-type', () => {
  assert.equal(toExtension(''), null);
});

test('extension lookup is case-insensitive', () => {
  assert.equal(fromExtension('.PDF'), 'application/pdf');
  assert.equal(fromExtension('PNG'), 'image/png');
});

test('non-string input returns null instead of throwing', () => {
  assert.equal(fromExtension(undefined as unknown as string), null);
  assert.equal(fromExtension(null as unknown as string), null);
  assert.equal(toExtension(undefined as unknown as string), null);
  assert.equal(toExtension(42 as unknown as string), null);
});
