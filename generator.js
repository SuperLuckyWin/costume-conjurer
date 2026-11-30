// Costume Conjurer — pure generation logic (no DOM, no Math.random).
// Runs identically in the browser and under Node tests.
(function () {
  var DATA = (typeof module !== "undefined" && module.exports)
    ? require("./data.js")
    : globalThis.COSTUME_DATA;

  // mulberry32 — small deterministic PRNG.
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashSeed(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function archetypeById(id) {
    for (var i = 0; i < DATA.archetypes.length; i++) {
      if (DATA.archetypes[i].id === id) return DATA.archetypes[i];
    }
    return null;
  }

  function freePieces(a) {
    // A "$0 DIY" plan may only use household items: DIY and $0.
    return a.pieces.filter(function (p) { return p.diy && p.cost === 0; });
  }

  function filterArchetypes(inputs) {
    var cap = DATA.budgets[inputs.budget];
    var effortCap = DATA.efforts[inputs.effort];
    return DATA.archetypes.filter(function (a) {
      if (a.vibe !== inputs.vibe) return false;
      if (a.difficulty > effortCap) return false;
      if (inputs.budget === "free") return freePieces(a).length >= 2;
      var total = a.pieces.reduce(function (s, p) { return s + p.cost; }, 0);
      if (total > cap) return false;
      return true;
    });
  }

  function conjure(inputs, seed) {
    var rng = mulberry32(seed);
    var pool = filterArchetypes(inputs);
    if (pool.length === 0) {
      // Fall back: relax the budget, keep vibe + effort.
      var relaxed = Object.assign({}, inputs, { budget: "sky" });
      pool = filterArchetypes(relaxed);
    }
    if (pool.length === 0) {
      // Last resort: any archetype of the vibe (prefer ones with
      // at least one free piece when the budget is $0).
      pool = DATA.archetypes.filter(function (a) { return a.vibe === inputs.vibe; });
      if (inputs.budget === "free") {
        var withFree = pool.filter(function (a) { return freePieces(a).length >= 1; });
        if (withFree.length > 0) pool = withFree;
      }
    }
    var arch = pick(rng, pool);
    var twist = null;
    if (inputs.twist) twist = pick(rng, DATA.twists);
    var pieces = arch.pieces;
    if (inputs.budget === "free") {
      pieces = freePieces(arch);
    }
    var totalCost = pieces.reduce(function (s, p) { return s + p.cost; }, 0);
    return {
      archetype: arch,
      pieces: pieces,
      totalCost: totalCost,
      twist: twist,
      companion: (inputs.party === "solo") ? null : arch.companion,
      seed: seed,
      inputs: inputs
    };
  }

  function conjurePreset(id, inputs) {
    var arch = archetypeById(id);
    if (!arch) return null;
    var seed = hashSeed("preset:" + id);
    var plan = conjure(Object.assign({}, inputs, { vibe: arch.vibe }), seed);
    // Force the exact preset archetype (deterministic per preset id).
    plan.archetype = arch;
    plan.pieces = inputs.budget === "free"
      ? freePieces(arch)
      : arch.pieces;
    plan.totalCost = plan.pieces.reduce(function (s, p) { return s + p.cost; }, 0);
    plan.companion = (inputs.party === "solo") ? null : arch.companion;
    plan.seed = seed;
    return plan;
  }

  function encodeHash(plan) {
    var i = plan.inputs;
    return "#s=" + plan.seed + "&v=" + i.vibe + "&p=" + i.party +
      "&b=" + i.budget + "&e=" + i.effort + "&t=" + (i.twist ? 1 : 0);
  }

  function decodeHash(hash) {
    try {
      var h = hash.charAt(0) === "#" ? hash.slice(1) : hash;
      var params = {};
      h.split("&").forEach(function (kv) {
        var parts = kv.split("=");
        params[parts[0]] = decodeURIComponent(parts[1] || "");
      });
      var seed = parseInt(params.s, 10);
      if (isNaN(seed)) return null;
      if (DATA.vibes.indexOf(params.v) < 0) return null;
      if (["solo", "duo", "group"].indexOf(params.p) < 0) return null;
      if (!(params.b in DATA.budgets)) return null;
      if (!(params.e in DATA.efforts)) return null;
      return {
        seed: seed,
        inputs: {
          vibe: params.v, party: params.p, budget: params.b,
          effort: params.e, twist: params.t === "1"
        }
      };
    } catch (e) {
      return null;
    }
  }

  function planToText(plan) {
    var a = plan.archetype;
    var lines = [];
    lines.push("🎃 " + a.name + " — " + a.tagline);
    lines.push("Pieces (~$" + plan.totalCost + "):");
    plan.pieces.forEach(function (p) {
      lines.push("  • " + p.item + (p.cost ? " ($" + p.cost + ")" : " (free / at home)"));
    });
    lines.push("DIY steps:");
    a.steps.forEach(function (s, i) { lines.push("  " + (i + 1) + ". " + s); });
    lines.push("Makeup: " + a.makeup);
    if (plan.companion) lines.push("Plus-one: " + plan.companion);
    if (plan.twist) lines.push("Cursed twist: " + plan.twist);
    lines.push("Conjured by Costume Conjurer — Kiroween 2026");
    return lines.join("\n");
  }

  var api = {
    mulberry32: mulberry32, hashSeed: hashSeed, pick: pick,
    archetypeById: archetypeById, filterArchetypes: filterArchetypes,
    conjure: conjure, conjurePreset: conjurePreset,
    encodeHash: encodeHash, decodeHash: decodeHash, planToText: planToText,
    DATA: DATA
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalThis.CostumeGen = api;
})();
