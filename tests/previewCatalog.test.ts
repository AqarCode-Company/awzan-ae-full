import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getPreviewProperty, searchPreviewCatalog } from '../src/data/previewCatalog.ts';

test('property filters keep the sample label, sort and paginate correctly', () => {
  const response = searchPreviewCatalog({ sort: 'price-asc', limit: '2' });
  assert.equal(response.dataMode, 'sample-showcase');
  assert.equal(response.items.length, 2);
  assert.ok(response.items.every(item => item.isSample));
  assert.ok(response.items[0].price <= response.items[1].price);
  const next = searchPreviewCatalog({ sort: 'price-asc', limit: '2', page: '2' });
  assert.ok(next.items.length > 0);
  assert.ok(next.items.every(item => !response.items.some(first => first.slug === item.slug)));
});

test('there is no live inventory and a missing detail returns no property', () => {
  const live = searchPreviewCatalog({ mode: 'live-empty' });
  assert.equal(live.dataMode, 'live-empty');
  assert.deepEqual(live.items, []);
  assert.equal(getPreviewProperty('not-in-catalog'), null);
  assert.equal(getPreviewProperty(searchPreviewCatalog({}).items[0].slug)?.property.isSample, true);
});
