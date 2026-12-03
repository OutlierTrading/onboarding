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
  assert.deepEqual(rows.get('Outlier Trading Basic School'), ['Coming soon', 'Coming soon']);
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

test('members can reach Key Resources and use the approved access paths', () => {
  const section = html.match(/<section[^>]+id="key-resources"[\s\S]*?<\/section>/)?.[0];
  assert.ok(section, 'Key Resources must have its own jump target');
  const resources = [...section.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)]
    .map(([, content]) => ({ title: text(content.match(/<h3>(.*?)<\/h3>/)?.[1] ?? ''), content }));
  assert.deepEqual(resources.map(({ title }) => title), [
    'Weekly Livestreams', 'Trading Floor Reports', 'Monthly Trading Lab Workshop',
    'Basic School &amp; Skill Development Library', 'Outlier Trading Pods', 'Project No Code', 'Useful Playlists'
  ]);
  assert.ok(html.indexOf('id="start"') < html.indexOf('id="key-resources"'));
  assert.ok(html.indexOf('id="key-resources"') < html.indexOf('id="ecosystem"'));
  for (const scope of ['id="navlinks"', 'id="toc-list"', 'aria-label="Mobile contents"']) {
    assert.match(html.slice(html.indexOf(scope)).split(/<\/(?:nav|ol|div)>/)[0], /href="#key-resources"/, scope);
  }
  const [live, reports, lab, school, pods, project, playlists] = resources.map(({ content }) => content);
  assert.match(live, /Market Prep[\s\S]*Market Internals[\s\S]*Skill Development/);
  assert.match(live, /patreon\.com\/collection\/421246\?view=expanded/);
  assert.match(reports, /discord\.com\/channels\/741540222843486290\/1172025938180055061/);
  assert.match(reports, /Testing Portfolio - not live results\./);
  assert.match(lab, /outliertrading\.io\/calendar/);
  assert.match(school, /Coming soon on Patreon/);
  assert.doesNotMatch(school, /href="[^"]*\/shop\b|href="#"/);
  assert.match(school, /patreon\.com\/collection\/1318751\?view=expanded/);
  assert.match(pods, /discord\.com\/channels\/741540222843486290\/1523942957441482793/);
  assert.doesNotMatch(pods, /mailto:/);
  assert.match(project, /href="https:\/\/www\.outliertrading\.io\/project-no-code"/);
  assert.match(project, /href="https:\/\/www\.patreon\.com\/cw\/OutlierTrading\/collections"/);
  assert.match(text(project), /Collections.+Project No Code \/ O\/TOC.+tag/);
  assert.equal((playlists.match(/href="https:\/\/www\.youtube\.com\/playlist/g) ?? []).length, 5);
});

test('the member glossary gives distinct concepts their own definitions and jump targets', () => {
  const glossary = html.match(/<section[^>]+id="glossary"[\s\S]*?<\/section>/)?.[0];
  assert.ok(glossary, 'glossary must be available without JavaScript');
  assert.match(glossary, /<h2[^>]*>How We Talk in Outlier Trading<\/h2>/);
  assert.ok(html.indexOf('id="key-resources"') < html.indexOf('id="glossary"'));
  assert.ok(html.indexOf('id="glossary"') < html.indexOf('id="ecosystem"'));
  const definitions = new Map([...glossary.matchAll(/<div class="glossary-entry" id="([^"]+)">\s*<dt>([^<]+)<\/dt>\s*<dd>([\s\S]+?)<\/dd>\s*<\/div>/g)]
    .map(([, id, term, definition]) => [id, { term, definition: text(definition) }]));
  assert.ok(definitions.size >= 100);
  for (const id of ['market-effect', 'profit-mechanism', 'edge', 'out-of-sample', 'overfitting',
    'vol', 'volatility', 'volume', 'exercise', 'assignment', 'iv-rank', 'iv-percentile',
    'delta', 'gamma', 'correlation', 'beta', 'sitrep']) {
    assert.ok(definitions.has('term-' + id), id);
  }
  assert.match(definitions.get('term-market-effect').definition, /behavior|phenomenon/i);
  assert.match(definitions.get('term-profit-mechanism').definition, /market effect we can monetize/i);
  assert.match(definitions.get('term-edge').definition, /after costs/i);
  assert.match(definitions.get('term-vol').definition, /volatility by default[\s\S]+volume/i);
  assert.match(definitions.get('term-sitrep').term, /Situation Report/);
  for (const scope of ['id="toc-list"', 'aria-label="Mobile contents"']) {
    assert.match(html.slice(html.indexOf(scope)).split(/<\/(?:nav|ol)>/)[0], /href="#glossary"/, scope);
  }
});

test('peer membership manifest matches when supplied', { skip: !process.env.MEMBERSHIP_PEER_ROOT }, () => {
  const peer = JSON.parse(fs.readFileSync(path.join(process.env.MEMBERSHIP_PEER_ROOT, 'membership-facts.json'), 'utf8'));
  assert.deepEqual(peer, facts);
});
