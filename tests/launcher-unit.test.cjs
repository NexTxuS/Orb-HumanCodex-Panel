const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const html = readFileSync(join(__dirname, '../index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const expected = ['https://chatgpt.com/', 'https://www.meta.ai/', 'https://claude.ai/', 'https://gemini.google.com/', 'https://grok.com/', 'https://chat.deepseek.com/'];

function harness({throws = false} = {}) {
  let click;
  const calls = [];
  vm.runInNewContext(script, {
    document: {addEventListener(type, fn) {assert.equal(type, 'click'); click = fn;}},
    window: {open(...args) {calls.push(args); if (throws) throw Error('blocked'); return null;}}
  });
  return {calls, dispatch(overrides = {}, href = expected[0]) {
    let prevented = false;
    click({button: 0, target: {closest(selector) {assert.equal(selector, 'a[data-mini]'); return {href};}},
      preventDefault() {prevented = true;}, ...overrides});
    return prevented;
  }};
}

test('exactly six distinct HTTPS providers, each with mini and regular anchors', () => {
  const links = [...html.matchAll(/<a ([^>]+)>/g)].map(m => m[1]);
  assert.equal(links.length, 12);
  for (const url of expected) {
    const pair = links.filter(a => a.includes('href="' + url + '"'));
    assert.equal(pair.length, 2);
    assert.equal(pair.filter(a => /\bdata-mini\b/.test(a)).length, 1);
    assert.ok(pair.every(a => a.includes('target="_blank"') && a.includes('rel="noopener noreferrer"')));
  }
});

test('no embedding, third-party scripts, tracking or forms', () => {
  assert.doesNotMatch(html, /<(iframe|embed|object|form)\b|<script\b[^>]*\bsrc=|\b(fetch|XMLHttpRequest|localStorage|sessionStorage)\s*[.(]/i);
  assert.match(html, /name="referrer" content="no-referrer"/);
});

test('each mini link requests isolated popup and does not retry on null', () => {
  for (const url of expected) {
    const h = harness();
    assert.equal(h.dispatch({}, url), true);
    assert.deepEqual(h.calls, [[url, '_blank', 'popup,width=660,height=820,noopener,noreferrer']]);
  }
});

test('modified clicks and non-primary clicks retain native navigation', () => {
  for (const flags of [{ctrlKey:true},{metaKey:true},{shiftKey:true},{altKey:true},{button:1},{defaultPrevented:true}]) {
    const h = harness();
    assert.equal(h.dispatch(flags), false);
    assert.equal(h.calls.length, 0);
  }
});

test('ordinary link is untouched', () => {
  const h = harness();
  assert.equal(h.dispatch({target:{closest:()=>null}}), false);
  assert.equal(h.calls.length, 0);
});

test('popup exception preserves the native link', () => {
  const h = harness({throws:true});
  assert.equal(h.dispatch(), false);
  assert.equal(h.calls.length, 1);
});
