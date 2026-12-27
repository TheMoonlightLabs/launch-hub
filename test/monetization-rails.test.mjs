import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('monetization-rails.json indexes all 11 verified ecosystem payment rails', () => {
  const data = JSON.parse(fs.readFileSync(new URL('../data/monetization-rails.json', import.meta.url), 'utf8'));
  assert.equal(data.schema, 'launch-hub:monetization-rails:v1');
  assert.ok(Array.isArray(data.rails) && data.rails.length >= 11);
  for (const r of data.rails) {
    assert.ok(r.id && r.artifact_id && r.maintainer && r.rail && r.price && r.status);
  }
});
