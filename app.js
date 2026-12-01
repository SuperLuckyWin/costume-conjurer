// Costume Conjurer — DOM bindings, PNG export, WebAudio ambience.
(function () {
  "use strict";
  var G = window.CostumeGen;
  var DATA = window.COSTUME_DATA;

  var VIBE_EMOJI = { spooky: "😱", cute: "🥰", funny: "🤣", elegant: "🌙" };
  var VIBE_LABEL = { spooky: "Spooky", cute: "Cute", funny: "Funny", elegant: "Elegant" };
  var PRESET_EMOJI = {
    "plague-doctor": "🦅", "cereal-killer": "🥣", "pumpkin-pal": "🎃",
    "masquerade-vampire": "🧛", "baby-ghost": "👻", "wifi-router": "📶"
  };

  var $ = function (id) { return document.getElementById(id); };

  function readInputs() {
    function val(name) {
      var el = document.querySelector('input[name="' + name + '"]:checked');
      return el ? el.value : null;
    }
    return {
      vibe: val("vibe") || "spooky",
      party: val("party") || "solo",
      budget: val("budget") || "mid",
      effort: val("effort") || "evening",
      twist: $("twistToggle").checked
    };
  }

  function setInputs(inputs) {
    function set(name, v) {
      var el = document.querySelector('input[name="' + name + '"][value="' + v + '"]');
      if (el) el.checked = true;
    }
    set("vibe", inputs.vibe); set("party", inputs.party);
    set("budget", inputs.budget); set("effort", inputs.effort);
    $("twistToggle").checked = !!inputs.twist;
  }

  function difficultyStars(d) {
    var s = "";
    for (var i = 1; i <= 5; i++) s += i <= d ? "★" : "☆";
    return "Difficulty " + s;
  }

  var currentPlan = null;

  function render(plan) {
    currentPlan = plan;
    var a = plan.archetype;
    $("emptyState").hidden = true;
    $("planCard").hidden = false;
    $("planVibe").textContent = VIBE_EMOJI[a.vibe] + " " + VIBE_LABEL[a.vibe] + " costume";
    $("planName").textContent = a.name;
    $("planTagline").textContent = a.tagline;
    $("planCost").textContent = "💸 ~$" + plan.totalCost + " total";
    $("planDifficulty").textContent = "🛠️ " + difficultyStars(a.difficulty);
    $("planSeed").textContent = "🎲 seed " + plan.seed;
    var pal = $("planPalette");
    pal.innerHTML = "";
    a.palette.forEach(function (hex) {
      var sw = document.createElement("i");
      sw.style.background = hex;
      sw.title = hex;
      pal.appendChild(sw);
    });
    var ul = $("planPieces");
    ul.innerHTML = "";
    plan.pieces.forEach(function (p) {
      var li = document.createElement("li");
      li.textContent = p.item + " ";
      var small = document.createElement("small");
      small.textContent = p.cost ? "$" + p.cost : "free / at home";
      li.appendChild(small);
      ul.appendChild(li);
    });
    if (plan.pieces.length === 0) {
      var empty = document.createElement("li");
      empty.textContent = "No $0 DIY pieces for this style yet — try another vibe or a higher budget.";
      ul.appendChild(empty);
    }
    var ol = $("planSteps");
    ol.innerHTML = "";
    a.steps.forEach(function (s) {
      var li = document.createElement("li");
      li.textContent = s;
      ol.appendChild(li);
    });
    $("planMakeup").textContent = a.makeup;
    var comp = $("planCompanion");
    if (plan.companion) { comp.hidden = false; comp.textContent = "👥 Plus-one: " + plan.companion; }
    else comp.hidden = true;
    var tw = $("planTwist");
    if (plan.twist) { tw.hidden = false; tw.textContent = "😈 Cursed twist: " + plan.twist; }
    else tw.hidden = true;
    $("savePngBtn").disabled = false;
    $("copyStatus").textContent = "";
    history.replaceState(null, "", G.encodeHash(plan));
    $("planCard").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function conjureRandom() {
    var inputs = readInputs();
    var seed = (Math.random() * 0xffffffff) >>> 0;
    render(G.conjure(inputs, seed));
  }

  function surpriseMe() {
    var vibes = DATA.vibes;
    var inputs = {
      vibe: vibes[Math.floor(Math.random() * vibes.length)],
      party: ["solo", "duo", "group"][Math.floor(Math.random() * 3)],
      budget: ["free", "low", "mid", "sky"][Math.floor(Math.random() * 4)],
      effort: ["quick", "evening", "epic"][Math.floor(Math.random() * 3)],
      twist: true
    };
    setInputs(inputs);
    var seed = (Math.random() * 0xffffffff) >>> 0;
    render(G.conjure(inputs, seed));
  }

  // ---- PNG card export (canvas, 1080x1350) ----
  function savePng() {
    if (!currentPlan) return;
    var a = currentPlan.archetype;
    var W = 1080, H = 1350;
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var c = cv.getContext("2d");
    c.fillStyle = "#17101f"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#ff7f11"; c.fillRect(0, 0, W, 14);
    c.fillStyle = "#ff7f11"; c.fillRect(0, H - 14, W, 14);
    c.textAlign = "center";
    c.fillStyle = "#f5efe6";
    c.font = "bold 64px system-ui, sans-serif";
    c.fillText("🎃 Costume Conjurer", W / 2, 120);
    c.font = "bold 72px system-ui, sans-serif";
    wrapText(c, a.name, W / 2, 230, W - 120, 84);
    c.font = "italic 36px system-ui, sans-serif";
    c.fillStyle = "#b9a8cc";
    wrapText(c, a.tagline, W / 2, 340, W - 140, 46);
    // palette
    var x = W / 2 - (a.palette.length * 90) / 2;
    a.palette.forEach(function (hex, i) {
      c.fillStyle = hex;
      roundRect(c, x + i * 90, 420, 70, 70, 14); c.fill();
    });
    // pieces
    c.textAlign = "left";
    c.fillStyle = "#ffa94d"; c.font = "bold 40px system-ui, sans-serif";
    c.fillText("Pieces (~$" + currentPlan.totalCost + ")", 70, 580);
    c.fillStyle = "#f5efe6"; c.font = "32px system-ui, sans-serif";
    var y = 640;
    currentPlan.pieces.slice(0, 6).forEach(function (p) {
      c.fillText("• " + p.item, 70, y, W - 140);
      y += 52;
    });
    if (currentPlan.twist) {
      c.fillStyle = "#e63946"; c.font = "italic 32px system-ui, sans-serif";
      wrapText(c, "Cursed twist: " + currentPlan.twist, 70, y + 40, W - 140, 42, "left");
    }
    c.textAlign = "center";
    c.fillStyle = "#b9a8cc"; c.font = "28px system-ui, sans-serif";
    c.fillText("Kiroween 2026 · Costume Contest · Seed " + currentPlan.seed, W / 2, H - 60);
    var link = document.createElement("a");
    link.download = "costume-" + a.id + ".png";
    link.href = cv.toDataURL("image/png");
    link.click();
    $("copyStatus").textContent = "🖼️ Card saved as PNG.";
  }

  function wrapText(c, text, x, y, maxW, lh, align) {
    var words = text.split(" ");
    var line = "";
    var lines = [];
    words.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > maxW) { lines.push(line); line = w; }
      else line = test;
    });
    lines.push(line);
    var startY = y - ((lines.length - 1) * lh) / 2;
    lines.forEach(function (ln, i) {
      if (align === "left") { c.textAlign = "left"; c.fillText(ln, x, startY + i * lh); }
      else c.fillText(ln, x, startY + i * lh);
    });
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function copyText(text, msg) {
    function done() { $("copyStatus").textContent = msg; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else { fallbackCopy(text); done(); }
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  // ---- Spooky ambience (synthesized WebAudio, no audio files) ----
  var audioCtx = null, ambienceNodes = null;
  function toggleAmbience() {
    var btn = $("ambienceBtn");
    if (ambienceNodes) {
      ambienceNodes.stop();
      ambienceNodes = null;
      btn.textContent = "🔇 Spooky ambience";
      btn.setAttribute("aria-pressed", "false");
      return;
    }
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var ctx = audioCtx;
      var master = ctx.createGain();
      master.gain.value = 0.12;
      master.connect(ctx.destination);
      // Low drone: two detuned sines.
      var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      o1.frequency.value = 55; o2.frequency.value = 55.7;
      o1.type = "sine"; o2.type = "sine";
      var g1 = ctx.createGain(); g1.gain.value = 0.5;
      o1.connect(g1); o2.connect(g1); g1.connect(master);
      o1.start(); o2.start();
      // Wind: looped noise buffer through a slow-wobbling lowpass.
      var len = ctx.sampleRate * 2;
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var ch = buf.getChannelData(0);
      for (var i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      var noise = ctx.createBufferSource();
      noise.buffer = buf; noise.loop = true;
      var filt = ctx.createBiquadFilter();
      filt.type = "lowpass"; filt.frequency.value = 400;
      var lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
      var lfoGain = ctx.createGain(); lfoGain.gain.value = 220;
      lfo.connect(lfoGain); lfoGain.connect(filt.frequency); lfo.start();
      var g2 = ctx.createGain(); g2.gain.value = 0.25;
      noise.connect(filt); filt.connect(g2); g2.connect(master);
      noise.start();
      ambienceNodes = {
        stop: function () {
          try { o1.stop(); o2.stop(); noise.stop(); lfo.stop(); } catch (e) {}
          master.disconnect();
        }
      };
      btn.textContent = "🔊 Spooky ambience: on";
      btn.setAttribute("aria-pressed", "true");
    } catch (e) {
      $("copyStatus").textContent = "Audio is not available in this browser.";
    }
  }

  // ---- Preset gallery ----
  function buildGallery() {
    var grid = $("presetGrid");
    DATA.presets.forEach(function (id) {
      var a = G.archetypeById(id);
      if (!a) return;
      var card = document.createElement("div");
      card.className = "preset";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.innerHTML = "";
      var em = document.createElement("span");
      em.className = "emoji";
      em.textContent = PRESET_EMOJI[id] || "🎃";
      var strong = document.createElement("strong");
      strong.textContent = a.name;
      var small = document.createElement("small");
      small.textContent = a.vibe + " · ~$" + a.pieces.reduce(function (s, p) { return s + p.cost; }, 0);
      card.appendChild(em); card.appendChild(strong); card.appendChild(small);
      function load() { render(G.conjurePreset(id, readInputs())); }
      card.addEventListener("click", load);
      card.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") load(); });
      grid.appendChild(card);
    });
  }

  // ---- Wire up ----
  $("conjureBtn").addEventListener("click", conjureRandom);
  $("surpriseBtn").addEventListener("click", surpriseMe);
  $("ambienceBtn").addEventListener("click", toggleAmbience);
  $("savePngBtn").addEventListener("click", savePng);
  $("copyBtn").addEventListener("click", function () {
    if (currentPlan) copyText(G.planToText(currentPlan), "📋 Plan copied to clipboard.");
  });
  $("shareBtn").addEventListener("click", function () {
    if (currentPlan) copyText(location.href, "🔗 Share link copied — it conjures this exact costume.");
  });
  buildGallery();

  // Deep link: restore a plan from the URL hash if present.
  var decoded = G.decodeHash(location.hash);
  if (decoded) {
    setInputs(decoded.inputs);
    render(G.conjure(decoded.inputs, decoded.seed));
  }
})();
