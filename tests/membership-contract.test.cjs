const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const facts = require('../membership-facts.json');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const text = value => value.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

test('onboarding presents only Pro and Coaching with one monthly workshop', () => {
  const names = [...html.matchAll(/class="tier-name display">([^<]+)</g)].map(m => m[1]);
  assert.deepEqual(names, ['Outlier Pro', 'Coaching']);
  assert.deepEqual(names, facts.paidTierNames);
  assert.doesNotMatch(html, /Inner Circle|Pro Plus|29158293|first and third Monday|Ask Erik|Free \+ Paid|Free route|join Patreon free|free tier|free members/i);
  const table = html.match(/<table class="matrix">([\s\S]*?)<\/table>/)[1];
  for (const match of table.matchAll(/<tr>([\s\S]*?)<\/tr>/g)) {
    assert.equal((match[1].match(/<(?:th|td)\b/g) || []).length, 3);
  }
  const rows = new Map([...table.matchAll(/<tr><th>(.*?)<\/th>(.*?)<\/tr>/g)]
    .map(m => [text(m[1]), [...m[2].matchAll(/<td[^>]*>(.*?)<\/td>/g)].map(c => text(c[1]))]));
  assert.deepEqual(rows.get('Interactive Zoom workshops'), ['1 / month', '1 / month']);
  assert.deepEqual(rows.get('Direct email access'), ['—', '✓']);
  assert.match(html, /https:\/\/discord\.com\/channels\/741540222843486290\/1523942957441482793/);
  assert.match(html, /Everything in Outlier Pro/);
  for (const phrase of ['Market Intelligence', 'Applied Research', 'Trader Development', 'Community', 'simulated', '900 slides', '30 modules']) {
    assert.ok(html.includes(phrase), phrase);
  }
});

test('access instructions and member management links remain available', () => {
  assert.match(html, /Settings → Connected Apps/);
  assert.match(html, /Coaching Intro/);
  assert.match(html, /https:\/\/www\.patreon\.com\/cw\/OutlierTrading\/membership/);
  assert.match(html, /outlier-onboarding-week1/);
  for (const address of ['outliertrading@creator.patreon.com', 'outliertrading@substack.com', 'erik@outliertrading.io']) {
    assert.ok(html.includes('mailto:' + address));
  }
  assert.doesNotMatch(html, /https:\/\/www\.outliertrading\.io\/(?:tier-comparison|outlier-pro)(?=["/#?\s]|$)/);
});

test('peer membership manifest matches when supplied', { skip: !process.env.MEMBERSHIP_PEER_ROOT }, () => {
  const peer = JSON.parse(fs.readFileSync(path.join(process.env.MEMBERSHIP_PEER_ROOT, 'membership-facts.json'), 'utf8'));
  assert.deepEqual(peer, facts);
});
