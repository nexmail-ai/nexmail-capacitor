import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toJson, toText } from '../src/values.ts';

test('properties become JSON, with nulls kept and undefined left out', () => {
  const at = new Date('2026-01-02T03:04:05.678Z');
  assert.equal(
    toJson({ plan: 'pro', old: null, gone: undefined, at, list: [1, true] }),
    '{"plan":"pro","old":null,"at":"2026-01-02T03:04:05.678Z","list":[1,true]}',
  );
});

test('what JSON would change or drop without a word is refused', () => {
  const circle: Record<string, unknown> = {};
  circle.self = circle;
  for (const value of [Number.NaN, Infinity, 1n, () => {}, Symbol('a'), circle]) {
    assert.equal(toJson({ nested: [value] }), null);
  }
});

test('a number is text, and nothing else becomes a user ID', () => {
  assert.equal(toText(42), '42');
  assert.equal(toText('a'), 'a');
  for (const value of [null, undefined, {}, true]) assert.equal(toText(value), null);
});
