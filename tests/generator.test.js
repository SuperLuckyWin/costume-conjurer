const test = require("node:test");
const assert = require("node:assert/strict");
const gen = require("../generator.js");
const DATA = require("../data.js");

const base = { vibe: "spooky", party: "solo", budget: "mid", effort: "epic", twist: true };

test("determinism: same seed + inputs => identical plan", () => {
  const a = gen.conjure(base, 12345);
  const b = gen.conjure(base, 12345);
  assert.deepEqual(a, b);
});

test("seed sensitivity: different seed can give a different archetype", () => {
  const seen = new Set();
  for (let s = 0; s < 40; s++) seen.add(gen.conjure(base, s).archetype.id);
  assert.ok(seen.size > 1, "expected variety across seeds, got " + [...seen]);
});

test("budget rule: $0 DIY plans contain only household pieces", () => {
  const free = { ...base, budget: "free" };
  for (let s = 0; s < 50; s++) {
    const plan = gen.conjure(free, s);
    assert.equal(plan.totalCost, 0);
    for (const p of plan.pieces) assert.equal(p.diy, true, p.item + " is not DIY");
  }
});

test("budget rule: low tier never exceeds $25", () => {
  const low = { ...base, budget: "low" };
  for (let s = 0; s < 50; s++) {
    assert.ok(gen.conjure(low, s).totalCost <= 25);
  }
});

test("effort rule: quick plans are difficulty <= 2", () => {
  const quick = { ...base, effort: "quick" };
  for (let s = 0; s < 50; s++) {
    assert.ok(gen.conjure(quick, s).archetype.difficulty <= 2);
  }
});

test("twist off => no twist; twist on => twist present", () => {
  assert.equal(gen.conjure({ ...base, twist: false }, 7).twist, null);
  assert.ok(gen.conjure({ ...base, twist: true }, 7).twist);
});

test("party: solo has no companion, duo/group do", () => {
  assert.equal(gen.conjure({ ...base, party: "solo" }, 7).companion, null);
  assert.ok(gen.conjure({ ...base, party: "duo" }, 7).companion);
  assert.ok(gen.conjure({ ...base, party: "group" }, 7).companion);
});

test("data integrity: every archetype complete and valid", () => {
  assert.ok(DATA.archetypes.length >= 24, "expected >=24 archetypes");
  for (const v of DATA.vibes) {
    const n = DATA.archetypes.filter((a) => a.vibe === v).length;
    assert.ok(n >= 6, v + " has only " + n);
  }
  const ids = new Set();
  for (const a of DATA.archetypes) {
    assert.ok(!ids.has(a.id), "duplicate id " + a.id);
    ids.add(a.id);
    assert.ok(a.name && a.tagline && a.makeup && a.companion);
    assert.ok(Array.isArray(a.pieces) && a.pieces.length >= 3);
    assert.ok(Array.isArray(a.steps) && a.steps.length >= 3);
    assert.ok(Array.isArray(a.palette) && a.palette.length >= 3);
    for (const hex of a.palette) assert.match(hex, /^#[0-9a-f]{6}$/i, a.id);
    assert.ok(a.difficulty >= 1 && a.difficulty <= 5);
    for (const p of a.pieces) {
      assert.ok(p.item && typeof p.cost === "number" && p.cost >= 0);
      assert.equal(typeof p.diy, "boolean");
    }
  }
  for (const id of DATA.presets) {
    assert.ok(gen.archetypeById(id), "preset missing: " + id);
  }
});

test("hash round-trip: encode then decode reproduces inputs", () => {
  const plan = gen.conjure(base, 999);
  const decoded = gen.decodeHash(gen.encodeHash(plan));
  assert.deepEqual(decoded.inputs, base);
  assert.equal(decoded.seed, 999);
  assert.deepEqual(gen.conjure(decoded.inputs, decoded.seed), plan);
});

test("hash decode: garbage returns null, never throws", () => {
  assert.equal(gen.decodeHash("#garbage"), null);
  assert.equal(gen.decodeHash(""), null);
  assert.equal(gen.decodeHash("#s=abc&v=nope"), null);
});

test("presets are deterministic per id", () => {
  const a = gen.conjurePreset("plague-doctor", base);
  const b = gen.conjurePreset("plague-doctor", base);
  assert.equal(a.archetype.id, "plague-doctor");
  assert.deepEqual(a, b);
  assert.equal(gen.conjurePreset("no-such-id", base), null);
});

test("planToText contains the essentials", () => {
  const txt = gen.planToText(gen.conjure(base, 42));
  assert.match(txt, /Pieces/);
  assert.match(txt, /DIY steps/);
  assert.match(txt, /Makeup/);
});
