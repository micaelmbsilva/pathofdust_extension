// Run: node --test  (from pod_chat_extension/)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// The codec is deliberately export-free (same file is a content script, a
// classic <script>, and this import) — it attaches globalThis.PodItemCodec.
await import('../shared/item-codec.js');
const { encodeItem, decodeItem, itemLink, LINK_RE } = globalThis.PodItemCodec;

// Roundtrip: decode(encode(x)) === x
const item = {
  n: 'Ascended Hood', s: 'helm', t: 17, q: 'Quality 92%', p: '+80 dps',
  im: ['Sacred: +224% splash damage'],
  m: [['+50% dmg dealt', 45, 0], ['+18% crit chance', 96.5, 1], ['+120 max hp', null, 0]],
  f: { sa: 1 },
};
const payload = await encodeItem(item);
assert.deepEqual(await decodeItem(payload), item);
assert.match(payload, /^1\.[A-Za-z0-9_-]+$/);

// Worst case (long name, 4 crafted mods + sacred implicit, all rolls) must
// leave room for the cosmetic share line inside Twitch's 500-char cap.
const worst = {
  n: 'Transcendent Doomplate of the Endless Cataclysm', s: 'body', t: 100,
  q: 'Perfect Quality', p: '+1,234 max hp',
  im: ['Sacred: +307.39% lightning damage (dmg taken debuff chance)'],
  m: [
    ['+55% crit chance', 97.25, 0], ['+40% crit dmg dealt', 88.5, 1],
    ['+30% dmg taken reduction', 12.75, 0], ['+25% lingering effect dmg', 63.1, 0],
  ],
  f: { sa: 1, un: 1, kr: 1 },
};
const worstPayload = await encodeItem(worst);
assert.ok(worstPayload.length < 350, `payload too long: ${worstPayload.length}`);
assert.deepEqual(await decodeItem(worstPayload), worst);

// Version 2 carries the same item in far fewer characters. A maxed elemental
// item is the real worst case: five long labels, a Sacred line AND a unique
// line. Version 1 of it doesn't fit a Twitch message at all (500 chars) once
// the share line's header is in front of it — version 2 has to.
const maxed = {
  n: 'Ascended Celestial Hood of the Vast Expanse', s: 'helm', t: 119, q: 'Sacred',
  p: '+412 dps',
  im: ['Sacred: +224% splash damage',
    'Celestial Conversion: Deals 10% of each heal as bonus damage'],
  m: [
    ['+3.15% cold damage (evasion debuff chance)', 87, 0],
    ['+2.94% fire damage (dmg reduction debuff chance)', 72.5, 1],
    ['+2.71% lightning damage (dmg taken debuff chance)', 66, 0],
    ['+57% dmg dealt', 92, 0],
    ['+1,234 max hp', null, 0],
  ],
  f: { sa: 1, un: 1 },
};
for (const sample of [item, worst, maxed]) {
  const v2 = await encodeItem(sample, 2);
  assert.match(v2, /^2\.[A-Za-z0-9_-]+$/);
  assert.deepEqual(await decodeItem(v2), sample, 'v2 must round-trip losslessly');
  assert.ok(v2.length < (await encodeItem(sample)).length, 'v2 must be the smaller one');
}
// Header of the share line for `maxed`, the part bag.html never drops.
const header = '✨ Ascended Celestial Hood of the Vast Expanse 【🪖 Helm · T119 · ✦Sacred】 +412 dps';
const v1Link = itemLink(await encodeItem(maxed), 'lokati_gaming');
const v2Link = itemLink(await encodeItem(maxed, 2), 'lokati_gaming');
assert.ok(header.length + 1 + v1Link.length > 500, 'v1 is why version 2 exists');
assert.ok(header.length + 1 + v2Link.length <= 500,
  `header + v2 link is ${header.length + 1 + v2Link.length} chars, over Twitch's 500`);

// An unknown label (the game reworded or added one) must survive as literal
// text rather than decoding to the wrong mod.
const odd = { n: 'X', s: 'helm', im: [], f: {},
  m: [['+9% brand new affix nobody has yet', 50, 1], ['no value token here', null, 0]] };
assert.deepEqual(await decodeItem(await encodeItem(odd, 2)), odd);

// Links produced by itemLink must be what LINK_RE finds in chat.
for (const p of [payload, await encodeItem(item, 2)]) {
  for (const login of ['lokati_gaming', '']) {
    const link = itemLink(p, login);
    const m = LINK_RE.exec(`hello ${link} world`);
    assert.ok(m, `LINK_RE missed: ${link}`);
    assert.equal(m[1], p);
  }
}

// Unknown version / garbage must throw, not mis-decode.
await assert.rejects(() => decodeItem('3.abc'));
await assert.rejects(() => decodeItem('2.abc')); // right version marker, junk body
await assert.rejects(() => decodeItem('not a payload'));

// Copies elsewhere must stay byte-identical to the canonical files here:
// the overlay's bag-side codec, and the embedded extension the Electron shell
// loads into its chat panel (lokati_overlay/extension/ — everything except
// manifest.json, which deliberately differs).
for (const [canonical, copy] of [
  ['../shared/item-codec.js', '../../lokati_overlay/item-codec.js'],
  ['../shared/item-codec.js', '../../lokati_overlay/extension/shared/item-codec.js'],
  ['../card.js', '../../lokati_overlay/extension/card.js'],
  ['../content.js', '../../lokati_overlay/extension/content.js'],
  ['../tooltip.css', '../../lokati_overlay/extension/tooltip.css'],
]) {
  assert.equal(
    readFileSync(new URL(copy, import.meta.url), 'utf8'),
    readFileSync(new URL(canonical, import.meta.url), 'utf8'),
    `${copy} drifted from ${canonical}`);
}

console.log(`codec ok — sample payload ${payload.length} chars, worst case ${worstPayload.length} chars, `
  + `maxed item ${v1Link.length - v2Link.length} chars shorter as a v2 link`);
