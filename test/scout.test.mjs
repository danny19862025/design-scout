import test from 'node:test';
import assert from 'node:assert/strict';
import { GALLERIES, VALID_CATEGORIES, VALID_MOODS } from '../src/scout/galleries.mjs';
import { buildScoutPlan } from '../src/scout/queryBuilder.mjs';

test('registry exposes curated galleries and supported categories/moods', () => {
  assert.ok(GALLERIES.length >= 11);
  assert.ok(GALLERIES.some((g) => g.siteOperator === 'godly.website'));
  assert.ok(
    GALLERIES.some(
      (g) => g.siteOperator === 'instalanding.ai' && g.catalogUrl === 'https://instalanding.ai/llms.txt'
    )
  );
  assert.ok(GALLERIES.some((g) => g.siteOperator === 'awwwards.com'));
  assert.ok(GALLERIES.some((g) => g.siteOperator === 'siteinspire.com'));
  assert.ok(GALLERIES.some((g) => g.siteOperator === 'typewolf.com'));
  assert.ok(VALID_CATEGORIES.includes('saas'));
  assert.ok(VALID_MOODS.includes('editorial'));
});

test('generates targeted multi-gallery queries for a topic, category, and mood', () => {
  const plan = buildScoutPlan({
    topic: 'realtime developer observability platform',
    category: 'devtool',
    mood: 'dark-technical',
  });

  assert.equal(plan.category, 'devtool');
  assert.equal(plan.mood, 'dark-technical');
  assert.ok(plan.queries.length >= 6);
  assert.ok(plan.queries.some((q) => q.query.includes('site:godly.website')));
  assert.ok(plan.queries.some((q) => q.query.includes('site:instalanding.ai')));
  assert.ok(plan.galleries.some((g) => g.url === 'https://instalanding.ai' && g.catalogUrl === 'https://instalanding.ai/llms.txt'));
  assert.ok(plan.queries.some((q) => q.query.includes('site:awwwards.com')));
  assert.ok(plan.queries.some((q) => q.query.includes('site:siteinspire.com') || q.query.includes('site:minimal.gallery')));
  assert.ok(plan.queries.some((q) => q.query.includes('site:typewolf.com') || q.query.includes('site:fontsinuse.com')));
  assert.ok(plan.queries.some((q) => q.query.toLowerCase().includes('observability')));
  assert.ok(plan.galleries.length >= 4);
});

test('infers sensible defaults when category and mood are omitted', () => {
  const plan = buildScoutPlan({ topic: 'independent architecture studio portfolio' });
  assert.equal(plan.category, 'portfolio');
  assert.ok(VALID_MOODS.includes(plan.mood));
  assert.ok(plan.queries.length >= 5);
});

test('rejects empty topic and invalid category or mood with helpful messages', () => {
  assert.throws(() => buildScoutPlan({ topic: '   ' }), /topic/i);
  assert.throws(
    () => buildScoutPlan({ topic: 'crm app', category: 'bogus-cat' }),
    /Valid categories/i
  );
  assert.throws(
    () => buildScoutPlan({ topic: 'crm app', mood: 'neon-slop' }),
    /Valid moods/i
  );
});
