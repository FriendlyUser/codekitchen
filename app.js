/* CodeKitchen engine — every frame is drawn with Canvas 2D. No images, no AI. */
(function () {
  "use strict";

  var $ = function (s) { return document.querySelector(s); };
  var canvas = $("#stage"), ctx = canvas.getContext("2d");
  var W = 960, H = 600;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
  function hexRgb(hex) { var n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mixHex(a, b, t) {
    var ca = hexRgb(a), cb = hexRgb(b), out = [];
    for (var i = 0; i < 3; i++) out.push(Math.round(lerp(ca[i], cb[i], clamp(t, 0, 1))));
    return "rgb(" + out.join(",") + ")";
  }
  function rgba(hex, a) { var c = hexRgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function fmtClock(sec) { sec = Math.max(0, Math.round(sec)); var m = Math.floor(sec / 60), s = sec % 60; return m + ":" + (s < 10 ? "0" : "") + s; }

  /* ---------------- vocabulary ---------------- */
  var VESSELS = {
    pan:   { name: "Frying pan", desc: "Cast-iron pan over the burner. Watch for the flames, the sizzle and the spatula." },
    pot:   { name: "Large pot", desc: "A deep pot of water or sauce. Bubbles and steam tell you how hard it is cooking." },
    bowl:  { name: "Mixing bowl", desc: "Everything gets stirred, whisked or kneaded together in here." },
    board: { name: "Chopping board", desc: "Out comes the knife. Ingredients shrink into pieces as the blade goes to work." },
    oven:  { name: "Oven", desc: "The window glows as the heat builds and the food browns inside." },
    plate: { name: "Serving plate", desc: "The finished dish, garnished and ready to eat." },
    blender: { name: "Blender", desc: "Load the jug, lid on, and blend until completely smooth." }
  };
  var ACTIONS = {
    chop: "Chopping", heat: "Heating", fry: "Frying", flip: "Flipping", fold: "Folding",
    boil: "Boiling", simmer: "Simmering", stir: "Stirring", toss: "Tossing", whisk: "Whisking",
    mix: "Mixing", pour: "Pouring", knead: "Kneading", roll: "Rolling out", bake: "Baking", plate: "Plating up", blend: "Blending"
  };

  function detectKind(name) {
    var n = String(name).toLowerCase();
    if (/sauce|soy|syrup|ketchup|relish|marinade/.test(n)) return "sauce";
    if (/oil|honey/.test(n)) return "sauce";
    if (/spaghetti|pasta|noodle|linguine|penne|macaroni/.test(n)) return "pasta";
    if (/rice/.test(n)) return "rice";
    if (/egg/.test(n)) return "egg";
    if (/cheese|mozzarella|parmesan|cheddar|gruyere|pecorino|feta/.test(n)) return "cheese";
    if (/flour|dough|batter|crumb/.test(n)) return "flour";
    if (/butter/.test(n)) return "butter";
    if (/milk|cream|yogurt|yoghurt/.test(n)) return "cream";
    if (/sugar/.test(n)) return "sugar";
    if (/bacon/.test(n)) return "bacon";
    if (/chicken|turkey/.test(n)) return "chicken";
    if (/beef|meat|mince|pork|lamb|sausage/.test(n)) return "meat";
    if (/tomato/.test(n)) return "tomato";
    if (/onion|shallot|leek/.test(n)) return "onion";
    if (/garlic/.test(n)) return "garlic";
    if (/carrot/.test(n)) return "carrot";
    if (/broccoli/.test(n)) return "broccoli";
    if (/lettuce|spinach|salad|kale|cabbage/.test(n)) return "lettuce";
    if (/potato|pumpkin|squash/.test(n)) return "potato";
    if (/mushroom/.test(n)) return "mushroom";
    if (/avocado/.test(n)) return "avocado";
    if (/lemon|lime/.test(n)) return "lemon";
    if (/bread|toast|bun|roll|tortilla|wrap/.test(n)) return "bread";
    if (/berry|berries|strawberry|blueberry|raspberry|blackberry|cherry|grape/.test(n)) return "berry";
    if (/basil|herb|parsley|coriander|cilantro|mint|thyme|rosemary|sage|chive/.test(n)) return "herb";
    if (/chocolate|cocoa/.test(n)) return "chocolate";
    if (/pepper|chilli|chili|capsicum/.test(n)) return "pepper";
    if (/banana/.test(n)) return "banana";
    if (/apple|pear|peach|mango|fruit/.test(n)) return "berry";
    if (/bean|pea|lentil|chickpea|tofu|corn|sweetcorn/.test(n)) return "generic";
    return "generic";
  }
  var GENERIC_COLORS = ["#D64533", "#7A9A3B", "#E9A13B", "#8A4B2A", "#C75B8A", "#5B8A72"];
  function kindColor(kind, name) {
    var map = { egg: "#F5B81E", tomato: "#D64533", onion: "#EFE3CE", carrot: "#E86A1E", pepper: "#5E9632",
      cheese: "#F2C14E", pasta: "#EFC65C", meat: "#8A4B2A", chicken: "#E3B27A", broccoli: "#4E7A2E",
      lettuce: "#7BA23F", potato: "#E9C98F", mushroom: "#B98A68", bread: "#D9A05B", flour: "#F6E7C8",
      butter: "#F7D774", cream: "#FFF3D6", sugar: "#FFFFFF", sauce: "#B84A2B", herb: "#5E9632",
      berry: "#C93B4A", bacon: "#C75B5B", garlic: "#F3E9D2", lemon: "#F2D33C", avocado: "#6E9632",
      banana: "#F2D33C", rice: "#F7EFDA", chocolate: "#6E4530" };
    if (map[kind]) return map[kind];
    return GENERIC_COLORS[hashStr(name || kind) % GENERIC_COLORS.length];
  }

  /* ---------------- custom recipe parser ---------------- */
  var SECONDS = { chop: 8, heat: 6, fry: 8, flip: 6, fold: 6, boil: 9, simmer: 9, stir: 7, toss: 7, whisk: 7, mix: 7, pour: 6, knead: 8, roll: 7, bake: 10, plate: 6, blend: 7 };
  var MINUTES = { chop: 5, heat: 2, fry: 6, flip: 3, fold: 2, boil: 10, simmer: 10, stir: 4, toss: 3, whisk: 3, mix: 3, pour: 2, knead: 8, roll: 4, bake: 12, plate: 2, blend: 2 };

  function classify(text, prevVessel) {
    var t = text.toLowerCase();
    function R(vessel, action, heat) { return { vessel: vessel, action: action, heat: heat, seconds: SECONDS[action] || 7, minutes: MINUTES[action] || 4 }; }
    if (/serve|plate|dish up|to serve|garnish/.test(t)) return R("plate", "plate", 0);
    if (/preheat/.test(t)) return R("oven", "heat", 3);
    if (/\bbake\b|\broast\b|in the oven|into the oven/.test(t)) return R("oven", "bake", 3);
    if (/boil|rolling/.test(t)) return R("pot", "boil", 3);
    if (/simmer|stew|braise/.test(t)) return R(/pan|skillet/.test(t) ? "pan" : "pot", "simmer", 1);
    if (/chop|dice|slice|mince|\bcut\b|peel|grate/.test(t)) return R("board", "chop", 0);
    if (/knead/.test(t)) return R("bowl", "knead", 0);
    if (/roll out|roll the|stretch/.test(t)) return R("board", "roll", 0);
    if (/dough/.test(t)) return R("bowl", "knead", 0);
    if (/whisk|\bbeat\b/.test(t)) return R("bowl", "whisk", 0);
    if (/smoothie|milkshake|blender/.test(t) || (/blend/.test(t) && /smoothie|shake|juice|banana|berries|fruit/.test(t))) return R("blender", "blend", 0);
    if (/blend|puree|process/.test(t)) return R(prevVessel === "pot" || /soup/.test(t) ? "pot" : "bowl", "mix", prevVessel === "pot" ? 1 : 0);
    if (/melt|warm the pan|heat the pan|hot pan/.test(t)) return R("pan", "heat", 2);
    if (/fry|saut|sear|scramble|grill/.test(t)) return R("pan", "fry", 3);
    if (/flip|pancake/.test(t)) return R("pan", "flip", 2);
    if (/fold/.test(t)) return R(prevVessel === "pan" ? "pan" : "bowl", prevVessel === "pan" ? "fold" : "mix", prevVessel === "pan" ? 1 : 0);
    if (/toss|stir-fry|stir fry/.test(t)) return R(prevVessel && prevVessel !== "plate" ? prevVessel : (/salad/.test(t) ? "bowl" : "pan"), "toss", prevVessel === "pan" ? 3 : 0);
    if (/pour/.test(t)) return R(prevVessel && prevVessel !== "plate" ? prevVessel : "bowl", "pour", prevVessel === "pan" ? 2 : 0);
    if (/stir/.test(t)) return R(prevVessel && prevVessel !== "plate" ? prevVessel : "pan", "stir", prevVessel === "pot" ? 1 : 2);
    if (/mix|combine|together|add|tip|put|place|season/.test(t)) return R(prevVessel && prevVessel !== "plate" ? prevVessel : "bowl", "mix", 0);
    if (/heat|warm|cook/.test(t)) return R("pan", "heat", 2);
    return R(prevVessel && prevVessel !== "plate" ? prevVessel : "bowl", "mix", 0);
  }

  function titleFrom(text) {
    var s = text.trim().replace(/\.$/, "");
    if (s.length > 46) s = s.slice(0, 46).replace(/\s+\S*$/, "") + "…";
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function parseCustomRecipe(title, servings, ingredientsText, instructionsText) {
    var seen = {}, ingredients = [];
    ingredientsText.split(/[\n,;]/).forEach(function (raw) {
      var name = raw.trim().replace(/^\d+(?:[.,/]\d+)*\s*(kg|g|ml|l|tbsp|tsp|cups?|x|cloves?|cans?|slices?|pieces?|heads?)?\s*[-–—:]?\s*/i, "").trim();
      if (!name || name.length > 42) return;
      var key = name.toLowerCase();
      if (seen[key]) return; seen[key] = 1;
      ingredients.push({ name: name, kind: detectKind(name), qty: "" });
    });
    if (!ingredients.length) ingredients = [{ name: "Mixed ingredients", kind: "generic", qty: "" }];

    var lines = instructionsText.split(/\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!lines.length) lines = ["Mix everything together in a bowl", "Serve on a plate"];

    var prev = null, totalMin = 0;
    var steps = lines.slice(0, 14).map(function (line) {
      var c = classify(line, prev);
      prev = c.vessel;
      totalMin += c.minutes;
      var low = line.toLowerCase();
      var matched = ingredients.filter(function (ing) {
        if (low.indexOf(ing.name.toLowerCase()) >= 0) return true;
        return ing.name.toLowerCase().split(/\s+/).some(function (w) { return w.length > 3 && low.indexOf(w) >= 0; });
      }).map(function (i) { return i.name; });
      if (c.action === "plate" && !matched.length) matched = [ingredients[ingredients.length - 1].name];
      return {
        vessel: c.vessel, action: c.action, title: titleFrom(line), text: line,
        minutes: c.minutes, seconds: c.seconds, heat: c.heat, ingredients: matched,
        surface: c.vessel === "pot" ? "#D9A441" : "#E8C98A", cookedSurface: "#C97B3D"
      };
    });

    return {
      id: "custom-" + Date.now(), name: title.trim() || "My Recipe", tag: "Your recipe", color: "#C7501F",
      desc: "Your own recipe, turned into a step-by-step coded animation.",
      servings: clamp(parseInt(servings, 10) || 2, 1, 24), minutes: totalMin, difficulty: "Your way",
      ingredients: ingredients, steps: steps
    };
  }

  /* ---------------- state ---------------- */
  var recipes = loadCustoms().concat(JSON.parse(JSON.stringify(window.RECIPES)));
  var state = {
    recipe: recipes[0], stepIdx: 0, stepTime: 0, playing: true, finished: false,
    speed: 1, t: 0, particles: [], layout: [], spawnAcc: 0, scrubbing: false,
    stepStartedAt: 0, targetServings: 0
  };

  function curStep() { return state.recipe.steps[state.stepIdx]; }
  function stepProgress() {
    if (state.finished) return 1;
    var s = curStep(); if (!s) return 1;
    return clamp(state.stepTime / s.seconds, 0, 1);
  }
  function totalSeconds() { return state.recipe.steps.reduce(function (a, s) { return a + s.seconds; }, 0); }
  function elapsedSeconds() {
    var sum = 0, i;
    for (i = 0; i < state.stepIdx && i < state.recipe.steps.length; i++) sum += state.recipe.steps[i].seconds;
    return sum + (state.finished ? 0 : Math.min(state.stepTime, curStep() ? curStep().seconds : 0));
  }
  function findIngredient(recipe, name) {
    for (var i = 0; i < recipe.ingredients.length; i++) if (recipe.ingredients[i].name === name) return recipe.ingredients[i];
    return null;
  }
  function buildLayout(step) {
    state.stepStartedAt = state.t || 0;
    state.layout = (step.ingredients || []).map(function (name, i) {
      var ing = findIngredient(state.recipe, name);
      var h = hashStr(name + ":" + step.title + ":" + i);
      var h2 = hashStr(name + ":y:" + i);
      return {
        name: name, kind: ing ? ing.kind : detectKind(name),
        nx: ((h % 200) / 100 - 1) * 0.78, ny: ((h2 % 200) / 100 - 1) * 0.55,
        rot: (h % 360) * Math.PI / 180, scale: 0.8 + ((h >> 4) % 45) / 100, phase: (h % 628) / 100
      };
    });
  }

  /* ---------------- UI rendering ---------------- */
  var els = {
    list: $("#recipeList"), count: $("#recipeCount"), title: $("#recipeTitle"), desc: $("#recipeDesc"), meta: $("#recipeMeta"),
    stepBadge: $("#stepBadge"), heatBadge: $("#heatBadge"), play: $("#playBtn"), time: $("#timeLabel"), scrub: $("#scrub"),
    kicker: $("#stepKicker"), stepTitle: $("#stepTitle"), stepText: $("#stepText"), stepChips: $("#stepChips"),
    timeline: $("#stepsTimeline"), ingList: $("#ingredientsList"), ingCount: $("#ingCount"),
    equipName: $("#equipName"), equipDesc: $("#equipDesc"), actionName: $("#actionName"), heatDots: $("#heatDots"),
    remainTime: $("#remainTime"), remainBar: $("#remainBar"), overallPct: $("#overallPct"),
    done: $("#doneBanner"), doneText: $("#doneText"), modal: $("#recipeModal")
  };
  var HEAT_LABELS = ["No heat", "Low heat", "Medium heat", "High heat"];

  var VESSEL_ICONS = {
    pan: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><ellipse cx="10" cy="13" rx="7" ry="3"/><path d="M16 11l5-2"/><path d="M7 8c0-1.5 1-1.5 1-3M11 8c0-1.5 1-1.5 1-3"/></svg>',
    pot: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 10h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M3 10h18M9 6c1 1 2 1 3 0s2-1 3 0"/></svg>',
    bowl: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 12h18a9 9 0 0 1-18 0z"/><path d="M8 8c0-2 2-2 2-4M13 8c0-2 2-2 2-4"/></svg>',
    oven: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="7" y="10" width="10" height="6"/><path d="M4 7h16"/><circle cx="7.5" cy="5.5" r="0.7" fill="currentColor"/><circle cx="12" cy="5.5" r="0.7" fill="currentColor"/></svg>',
    board: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="6" width="16" height="12" rx="2"/><circle cx="17" cy="9" r="1.2"/><path d="M7 13h6"/></svg>',
    plate: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><ellipse cx="12" cy="13" rx="9" ry="4"/><ellipse cx="12" cy="13" rx="5" ry="2"/></svg>',
    blender: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 3h10l-1.5 10h-7z"/><path d="M6 17h12v3H6z"/><path d="M10 8c1 1 3 1 4 0"/></svg>'
  };
  function vesselIcon(recipe) {
    var counts = {}, best = "bowl", bestN = -1;
    recipe.steps.forEach(function (s) { counts[s.vessel] = (counts[s.vessel] || 0) + 1; });
    Object.keys(counts).forEach(function (k) { if (counts[k] > bestN) { bestN = counts[k]; best = k; } });
    return VESSEL_ICONS[best] || VESSEL_ICONS.bowl;
  }

  /* custom recipes persist in localStorage (guarded: sandboxed previews may deny it) */
  function loadCustoms() {
    try {
      var raw = localStorage.getItem("codekitchen_custom_v1");
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter(function (r) { return r && r.id && r.steps && r.ingredients; }) : [];
    } catch (e) { return []; }
  }
  function saveCustoms() {
    try { localStorage.setItem("codekitchen_custom_v1", JSON.stringify(recipes.filter(function (r) { return r.custom; }))); } catch (e) { /* storage unavailable */ }
  }
  var thumbCache = {};
  var searchQuery = "";
  function representativeStep(recipe) {
    var best = 0, bestScore = -1;
    recipe.steps.forEach(function (s, i) {
      var score = (s.ingredients ? s.ingredients.length : 0);
      if (s.vessel === "pan" || s.vessel === "pot" || s.vessel === "oven" || s.vessel === "blender") score += 3;
      if (s.action === "fry" || s.action === "boil" || s.action === "bake" || s.action === "blend" || s.action === "flip") score += 2;
      if (score > bestScore) { bestScore = score; best = i; }
    });
    return best;
  }
  function renderThumb(recipe) {
    if (thumbCache[recipe.id]) return thumbCache[recipe.id];
    var c = document.createElement("canvas");
    c.width = 288; c.height = 180;
    var tctx = c.getContext("2d");
    tctx.scale(0.3, 0.3);
    var saved = {
      recipe: state.recipe, stepIdx: state.stepIdx, stepTime: state.stepTime, finished: state.finished,
      particles: state.particles, layout: state.layout, t: state.t, stepStartedAt: state.stepStartedAt
    };
    var mainCtx = ctx;
    ctx = tctx;
    try {
      state.recipe = recipe;
      state.stepIdx = representativeStep(recipe);
      state.stepTime = (curStep() ? curStep().seconds : 6) * 0.55;
      state.finished = false;
      state.particles = [];
      state.t = 3.1;
      buildLayout(curStep());
      drawScene();
    } catch (e) { /* blank thumb is fine */ }
    ctx = mainCtx;
    Object.assign(state, saved);
    thumbCache[recipe.id] = c;
    return c;
  }
  function paintThumbnails() {
    els.list.querySelectorAll("canvas.rc-thumb").forEach(function (tc) {
      var id = tc.getAttribute("data-thumb"), rec = null;
      recipes.forEach(function (r) { if (r.id === id) rec = r; });
      if (!rec) return;
      var g = tc.getContext("2d");
      g.clearRect(0, 0, tc.width, tc.height);
      g.drawImage(renderThumb(rec), 0, 0, tc.width, tc.height);
    });
  }
  function deleteCustom(id) {
    recipes = recipes.filter(function (r) { return r.id !== id; });
    delete thumbCache[id];
    saveCustoms();
    if (state.recipe && state.recipe.id === id && recipes.length) selectRecipe(recipes[0].id, true);
    else renderRecipeList();
  }

  function renderRecipeList() {
    var q = searchQuery.trim().toLowerCase();
    var visible = recipes.filter(function (r) {
      if (!q) return true;
      var hay = (r.name + " " + (r.tag || "") + " " + (r.desc || "") + " " + r.difficulty + " " + r.ingredients.map(function (i) { return i.name; }).join(" ")).toLowerCase();
      return hay.indexOf(q) >= 0;
    });
    els.count.textContent = q ? (visible.length + " of " + recipes.length) : (recipes.length + " recipes");
    if (!visible.length) {
      els.list.innerHTML = '<div class="card empty-note">No recipes match &ldquo;' + esc(searchQuery) + '&rdquo;.<br><button type="button" class="btn ghost small" data-clear-search>Clear search</button></div>';
      return;
    }
    els.list.innerHTML = visible.map(function (r) {
      var active = state.recipe && r.id === state.recipe.id ? " active" : "";
      return '<div class="recipe-card' + active + '" data-id="' + esc(r.id) + '" tabindex="0" role="button" style="--rc:' + esc(r.color || "#D9A441") + '" aria-label="' + esc(r.name) + '">' +
        '<canvas class="rc-thumb" data-thumb="' + esc(r.id) + '" width="288" height="180" aria-hidden="true"></canvas>' +
        '<span class="rc-body"><span class="rc-top"><span class="rc-name">' + esc(r.name) + '</span><span class="rc-tag">' + esc(r.tag || "") + "</span></span>" +
        '<span class="rc-meta">' + r.minutes + " min · " + esc(r.difficulty) + " · " + r.steps.length + " steps</span></span>" +
        (r.custom ? '<button type="button" class="rc-del" data-del="' + esc(r.id) + '" aria-label="Delete ' + esc(r.name) + '">✕ Delete</button>' : "") +
        "</div>";
    }).join("");
    paintThumbnails();
  }

  /* servings scaler: parse "250 g", "1/2", "2 tbsp" and rescale */
  function parseAmount(qty) {
    if (!qty) return null;
    var m = String(qty).match(/^\s*(\d+\s+\d+\/[0-9]+|\d+\/[0-9]+|\d+(?:[.,]\d+)?)\s*(.*)$/);
    if (!m) return null;
    var numStr = m[1].trim(), val;
    var parts = numStr.split(/\s+/);
    if (parts.length === 2) { var f = parts[1].split("/"); val = parseInt(parts[0], 10) + parseInt(f[0], 10) / parseInt(f[1], 10); }
    else if (numStr.indexOf("/") >= 0) { var f2 = numStr.split("/"); val = parseInt(f2[0], 10) / parseInt(f2[1], 10); }
    else val = parseFloat(numStr.replace(",", "."));
    if (isNaN(val)) return null;
    return { value: val, unit: (m[2] || "").trim() };
  }
  function formatAmount(v, unit) {
    var out;
    if (/^(g|ml)$/.test(unit) && v >= 20) {
      out = String(Math.round(v / 5) * 5);
    } else if (unit === "kg" || unit === "l") {
      out = String(Math.round(v * 100) / 100);
    } else {
      var whole = Math.floor(v + 1e-9), frac = v - whole;
      var snaps = [[0, ""], [0.25, "¼"], [0.5, "½"], [0.75, "¾"], [1, ""]];
      var best = snaps[0];
      snaps.forEach(function (s) { if (Math.abs(frac - s[0]) < Math.abs(frac - best[0])) best = s; });
      if (best[0] === 1) { whole += 1; best = snaps[0]; }
      out = (whole > 0 ? String(whole) : "") + best[1];
      if (!out) out = String(Math.round(v * 10) / 10);
    }
    return out + (unit ? " " + unit : "");
  }
  function scaledQty(ing) {
    var target = state.targetServings || state.recipe.servings;
    var base = state.recipe.servings || target;
    if (!ing.qty || target === base) return ing.qty || "";
    var p = parseAmount(ing.qty);
    if (!p) return ing.qty;
    return formatAmount(p.value * target / base, p.unit);
  }
  function effectiveRecipe() {
    var r = state.recipe;
    var target = state.targetServings || r.servings;
    if (target === r.servings) return r;
    return Object.assign({}, r, {
      servings: target,
      ingredients: r.ingredients.map(function (ing) {
        return { name: ing.name, kind: ing.kind, qty: scaledQty(ing) };
      })
    });
  }

  function renderIngredients() {
    var r = state.recipe, step = curStep();
    var usedBefore = {}, i, j;
    for (i = 0; i < state.stepIdx; i++) (r.steps[i].ingredients || []).forEach(function (n) { usedBefore[n] = true; });
    if (state.finished) (step.ingredients || []).forEach(function (n) { usedBefore[n] = true; });
    var activeNow = {};
    if (!state.finished && step) (step.ingredients || []).forEach(function (n) { activeNow[n] = true; });
    var doneCount = 0;
    els.ingList.innerHTML = r.ingredients.map(function (ing) {
      var done = !!usedBefore[ing.name], active = !!activeNow[ing.name];
      if (done) doneCount++;
      var cls = done ? "done" : (active ? "active" : "");
      return '<li class="' + cls + '"><span class="box">' + (done ? "✓" : "") + '</span><span class="ing-name">' + esc(ing.name) +
        '</span>' + (scaledQty(ing) ? '<span class="qty">' + esc(scaledQty(ing)) + "</span>" : "") + "</li>";
    }).join("");
    els.ingCount.textContent = doneCount + "/" + r.ingredients.length + " used";
  }

  function renderTimeline() {
    els.timeline.innerHTML = state.recipe.steps.map(function (s, i) {
      var cls = "step-chip" + (i < state.stepIdx || state.finished ? " done" : (i === state.stepIdx ? " active" : ""));
      var inner = (i < state.stepIdx || state.finished) ? "✓" : (i + 1);
      return '<button type="button" class="' + cls + '" data-i="' + i + '"><span class="n">' + inner + "</span>" + esc(s.title) + "</button>";
    }).join("");
    els.timeline.querySelectorAll(".step-chip").forEach(function (b) {
      b.addEventListener("click", function () { goToStep(parseInt(b.getAttribute("data-i"), 10)); });
    });
  }

  function renderStepPanel() {
    var r = state.recipe, s = curStep(), heat = s ? s.heat : 0;
    els.kicker.textContent = state.finished ? "Finished" : "Step " + (state.stepIdx + 1) + " of " + r.steps.length;
    els.stepTitle.textContent = s ? s.title : "Done";
    els.stepText.textContent = s ? s.text : "";
    els.stepChips.innerHTML = s ?
      '<span class="chip plain">' + esc(VESSELS[s.vessel].name) + '</span><span class="chip plain">' + esc(ACTIONS[s.action]) + '</span><span class="chip">⏱ <b>' + s.minutes + " min</b></span>" : "";
    els.stepBadge.textContent = state.finished ? "✓ Finished" : "Step " + (state.stepIdx + 1) + " · " + s.title;
    els.heatBadge.textContent = "● " + HEAT_LABELS[heat];
    els.equipName.textContent = s ? VESSELS[s.vessel].name : "—";
    els.equipDesc.textContent = s ? VESSELS[s.vessel].desc : "";
    els.actionName.textContent = s ? ACTIONS[s.action] : "—";
    els.heatDots.textContent = "●".repeat(heat) + "○".repeat(3 - heat) + " " + ["off", "low", "med", "high"][heat];
    els.title.textContent = r.name;
    els.desc.textContent = r.desc || "";
    els.meta.innerHTML =
      '<span class="chip serv-chip">Serves <button type="button" data-serv="-1" aria-label="Decrease servings">−</button><b>' + (state.targetServings || r.servings) + '</b><button type="button" data-serv="1" aria-label="Increase servings">+</button></span>' +
      '<span class="chip"><b>' + r.minutes + " min</b> total</span>" +
      '<span class="chip plain">' + esc(r.difficulty) + "</span>" +
      '<span class="chip plain">' + r.steps.length + " animated steps</span>";
    renderIngredients();
    renderTimeline();
    updateRemainPanel();
  }

  function updateRemainPanel() {
    var r = state.recipe, remainMin = 0, i;
    if (state.finished) remainMin = 0;
    else {
      var p = stepProgress();
      for (i = state.stepIdx; i < r.steps.length; i++) remainMin += r.steps[i].minutes * (i === state.stepIdx ? (1 - p) : 1);
    }
    var total = totalSeconds(), el = elapsedSeconds();
    var pct = total ? Math.round(el / total * 100) : 100;
    els.remainTime.textContent = remainMin < 1 ? "0 min" : Math.ceil(remainMin) + " min";
    els.remainBar.style.width = pct + "%";
    els.overallPct.textContent = pct + "% cooked";
  }

  var wakeLockSentinel = null;
  function updateWakeLock() {
    try {
      if (state.playing && !state.finished && navigator.wakeLock) {
        navigator.wakeLock.request("screen").then(function (s) {
          wakeLockSentinel = s;
          s.addEventListener("release", function () { wakeLockSentinel = null; });
        }).catch(function () { /* not allowed here - fine */ });
      } else if (wakeLockSentinel) {
        wakeLockSentinel.release().catch(function () {});
        wakeLockSentinel = null;
      }
    } catch (e) { /* wake lock unavailable */ }
  }
  function setPlaying(p) {
    state.playing = p;
    els.play.textContent = p ? "❚❚ Pause" : "▶ Play";
    updateWakeLock();
  }

  function selectRecipe(id, autoplay) {
    for (var i = 0; i < recipes.length; i++) if (recipes[i].id === id) { state.recipe = recipes[i]; break; }
    state.stepIdx = 0; state.stepTime = 0; state.finished = false; state.particles = [];
    state.targetServings = state.recipe.servings;
    els.done.hidden = true;
    buildLayout(curStep());
    renderRecipeList();
    renderStepPanel();
    setPlaying(autoplay !== false);
  }

  function goToStep(idx) {
    idx = clamp(idx, 0, state.recipe.steps.length - 1);
    state.stepIdx = idx; state.stepTime = 0; state.finished = false;
    els.done.hidden = true;
    state.particles = [];
    buildLayout(curStep());
    renderStepPanel();
  }

  function restart() {
    state.stepIdx = 0; state.stepTime = 0; state.finished = false; state.particles = [];
    els.done.hidden = true;
    buildLayout(curStep());
    renderStepPanel();
    setPlaying(true);
  }

  function finish() {
    state.finished = true; state.stepTime = curStep().seconds;
    setPlaying(false);
    els.doneText.textContent = state.recipe.name + " is ready — " + state.recipe.steps.length + " steps, all drawn live in code. That took " + fmtClock(totalSeconds()) + " on screen (" + state.recipe.minutes + " min for real).";
    els.done.hidden = false;
    renderStepPanel();
  }

  function advance() {
    if (state.stepIdx >= state.recipe.steps.length - 1) { finish(); return; }
    state.stepIdx++; state.stepTime = 0; state.particles = [];
    buildLayout(curStep());
    renderStepPanel();
  }

  /* ---------------- canvas helpers ---------------- */
  function fitCanvas() {
    /* supersample 1.5x beyond device pixels so fullscreen/focus stays crisp */
    var scale = Math.min(window.devicePixelRatio || 1, 2) * 1.5;
    canvas.width = W * scale; canvas.height = H * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }
  function ellipse(x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
  function circle(x, y, r, fill) { ellipse(x, y, r, r, fill); }
  function rr(x, y, w, h, r, fill) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
  }
  function shadow(x, y, rx, ry) { ellipse(x, y, rx, ry, "rgba(62,40,18,0.20)"); }

  /* ---------------- procedural food ---------------- */
  function drawFood(kind, x, y, s, cooked, phase, rot, name) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    var wob = Math.sin(phase) * 0.08;
    ctx.rotate(wob);
    if (kind === "egg") {
      ellipse(0, 0, s * 1.3, s * 0.92, "#FFF8EA");
      ctx.strokeStyle = "rgba(150,115,60,0.50)"; ctx.lineWidth = Math.max(1.5, s * 0.12); ctx.stroke();
      circle(-1, -1, s * 0.52, mixHex("#F7B733", "#E8861B", cooked));
      circle(-s * 0.18, -s * 0.22, s * 0.14, "rgba(255,255,255,0.55)");
    } else if (kind === "tomato") {
      circle(0, 0, s, mixHex("#D64533", "#B83A28", cooked));
      circle(-s * 0.35, -s * 0.35, s * 0.28, "rgba(255,255,255,0.35)");
      ellipse(0, -s * 0.85, s * 0.32, s * 0.14, "#5E9632");
    } else if (kind === "onion") {
      circle(0, 0, s, "#F3E9D2");
      ctx.strokeStyle = "#C9A0B8"; ctx.lineWidth = Math.max(1.2, s * 0.11);
      [0.3, 0.55, 0.8].forEach(function (f) { ctx.beginPath(); ctx.arc(0, 0, s * f, 0.4, Math.PI * 1.7); ctx.stroke(); });
    } else if (kind === "carrot") {
      circle(0, 0, s * 0.9, "#E86A1E"); circle(0, 0, s * 0.45, "#F48B3C"); circle(0, 0, s * 0.16, "#FBD9A8");
    } else if (kind === "pepper") {
      rr(-s, -s * 0.7, s * 2, s * 1.4, s * 0.4, mixHex("#6FA843", "#55862E", cooked));
      ctx.strokeStyle = "rgba(50,90,25,0.55)"; ctx.lineWidth = Math.max(1.4, s * 0.11); ctx.stroke();
      rr(-s * 0.6, -s * 0.45, s * 1.2, s * 0.4, s * 0.2, "rgba(255,255,255,0.35)");
    } else if (kind === "cheese") {
      ctx.rotate(0.5);
      rr(-s, -s * 0.8, s * 2, s * 1.6, s * 0.25, mixHex("#F2C14E", "#E8A33B", cooked));
      ctx.strokeStyle = "rgba(150,95,20,0.55)"; ctx.lineWidth = Math.max(1.4, s * 0.11); ctx.stroke();
      ctx.fillStyle = "rgba(180,120,20,0.5)";
      circle(-s * 0.4, -s * 0.2, s * 0.18, "rgba(180,120,20,0.5)"); circle(s * 0.35, s * 0.25, s * 0.14, "rgba(180,120,20,0.5)");
    } else if (kind === "pasta") {
      ctx.strokeStyle = mixHex("#EFC65C", "#E0AC3E", cooked); ctx.lineWidth = Math.max(2, s * 0.24); ctx.lineCap = "round";
      for (var i = -1; i <= 1; i++) {
        ctx.beginPath();
        for (var px = -s * 1.3; px <= s * 1.3; px += 4) {
          var py = i * s * 0.45 + Math.sin(px * 0.18 + phase + i) * s * 0.22;
          if (px === -s * 1.3) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    } else if (kind === "rice") {
      ctx.fillStyle = "#F7EFDA";
      for (var j = 0; j < 7; j++) { var a = phase + j * 2.4; ellipse(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.4, s * 0.42, s * 0.16, "#F7EFDA"); }
    } else if (kind === "meat") {
      ellipse(0, 0, s * 1.25, s * 0.9, mixHex("#A86A5A", "#7C4526", cooked));
      ctx.strokeStyle = "rgba(80,40,15,0.55)"; ctx.lineWidth = Math.max(1.4, s * 0.11); ctx.stroke();
      ctx.fillStyle = mixHex("#8A4B2A", "#5E3319", cooked);
      for (var k = 0; k < 5; k++) circle(Math.cos(phase + k * 1.7) * s * 0.6, Math.sin(phase * 2 + k * 2.1) * s * 0.4, s * 0.22, ctx.fillStyle);
    } else if (kind === "chicken") {
      ellipse(0, 0, s * 1.2, s * 0.9, mixHex("#EAD0A4", "#C98A4B", cooked));
      ctx.strokeStyle = "rgba(140,95,40,0.50)"; ctx.lineWidth = Math.max(1.4, s * 0.11); ctx.stroke();
      circle(-s * 0.3, -s * 0.3, s * 0.3, "rgba(255,255,255,0.3)");
    } else if (kind === "broccoli") {
      rr(-s * 0.22, 0, s * 0.44, s * 0.85, s * 0.15, "#9CC184");
      [[-0.55, -0.35], [0, -0.6], [0.55, -0.35], [-0.25, -0.75], [0.3, -0.8]].forEach(function (o) { circle(o[0] * s, o[1] * s, s * 0.42, mixHex("#5E8F3A", "#486E2A", cooked)); });
    } else if (kind === "lettuce") {
      [[-0.5, 0, -0.5], [0.5, 0, 0.5], [0, -0.3, 0]].forEach(function (o) {
        ctx.save(); ctx.translate(o[0] * s, o[1] * s); ctx.rotate(o[2]);
        ellipse(0, 0, s * 0.75, s * 0.45, mixHex("#8BB84E", "#6E9638", cooked)); ctx.restore();
      });
    } else if (kind === "potato") {
      ellipse(0, 0, s, s * 0.8, mixHex("#E9C98F", "#C98F4B", cooked));
      ctx.strokeStyle = "rgba(150,105,45,0.55)"; ctx.lineWidth = Math.max(1.4, s * 0.11); ctx.stroke();
      circle(-s * 0.3, -s * 0.25, s * 0.16, "rgba(160,110,50,0.5)");
    } else if (kind === "mushroom") {
      ellipse(0, -s * 0.25, s, s * 0.62, mixHex("#C4A07C", "#9A6B44", cooked));
      ctx.strokeStyle = "rgba(120,80,45,0.55)"; ctx.lineWidth = Math.max(1.4, s * 0.11); ctx.stroke();
      rr(-s * 0.28, -s * 0.15, s * 0.56, s * 0.75, s * 0.2, "#F3E9D2");
      circle(-s * 0.35, -s * 0.45, s * 0.14, "rgba(255,255,255,0.6)"); circle(s * 0.3, -s * 0.3, s * 0.11, "rgba(255,255,255,0.6)");
    } else if (kind === "bread") {
      rr(-s * 1.15, -s * 0.8, s * 2.3, s * 1.6, s * 0.45, mixHex("#D9A05B", "#B97C36", cooked));
      ctx.strokeStyle = "rgba(140,90,35,0.60)"; ctx.lineWidth = Math.max(1.4, s * 0.11); ctx.stroke();
      rr(-s * 0.9, -s * 0.55, s * 1.8, s * 1.1, s * 0.32, mixHex("#FBEED3", "#EFD9A8", cooked));
      ctx.strokeStyle = "rgba(170,130,70,0.45)"; ctx.lineWidth = Math.max(1.2, s * 0.09); ctx.stroke();
    } else if (kind === "flour" || kind === "sugar") {
      ctx.beginPath(); ctx.moveTo(-s * 1.1, s * 0.7); ctx.quadraticCurveTo(0, -s * 1.25, s * 1.1, s * 0.7); ctx.closePath();
      ctx.fillStyle = kind === "sugar" ? "#FFFFFF" : "#F6E7C8"; ctx.fill();
      ctx.strokeStyle = "rgba(170,140,90,0.60)"; ctx.lineWidth = Math.max(1.4, s * 0.1); ctx.stroke();
      circle(-s * 0.3, 0, s * 0.12, "rgba(200,170,110,0.45)"); circle(s * 0.35, s * 0.3, s * 0.1, "rgba(200,170,110,0.45)");
    } else if (kind === "butter") {
      ctx.rotate(0.35);
      rr(-s, -s * 0.55, s * 2, s * 1.1, s * 0.3, mixHex("#F7D774", "#E8B64E", cooked));
      ctx.strokeStyle = "rgba(160,120,30,0.55)"; ctx.lineWidth = Math.max(1.4, s * 0.11); ctx.stroke();
      rr(-s * 0.7, -s * 0.38, s * 1.1, s * 0.32, s * 0.15, "rgba(255,255,255,0.5)");
    } else if (kind === "cream") {
      ellipse(0, 0, s, s * 0.8, "#FFF3D6"); circle(-s * 0.3, -s * 0.25, s * 0.22, "rgba(255,255,255,0.8)");
    } else if (kind === "sauce") {
      ellipse(0, 0, s * 1.15, s * 0.85, mixHex("#B84A2B", "#9C3A20", cooked));
      circle(-s * 0.35, -s * 0.3, s * 0.28, "rgba(255,220,180,0.4)");
    } else if (kind === "herb") {
      ctx.strokeStyle = "#4E7A2E"; ctx.lineWidth = Math.max(1.4, s * 0.14);
      ctx.beginPath(); ctx.moveTo(0, s * 0.7); ctx.lineTo(0, -s * 0.7); ctx.stroke();
      [-0.4, 0, 0.4].forEach(function (o, idx) { ctx.save(); ctx.translate(o * s, (-0.3 + idx * 0.25) * s); ctx.rotate(o * 1.6); ellipse(0, 0, s * 0.5, s * 0.24, mixHex("#6FA843", "#55862E", cooked)); ctx.restore(); });
    } else if (kind === "banana") {
      ctx.beginPath();
      ctx.moveTo(-s * 0.9, -s * 0.7);
      ctx.quadraticCurveTo(s * 0.2, s * 1.05, s * 1.0, -s * 0.25);
      ctx.quadraticCurveTo(s * 0.35, s * 0.55, -s * 0.75, -s * 0.3);
      ctx.closePath();
      ctx.fillStyle = "#F2D33C"; ctx.fill();
      ctx.strokeStyle = "rgba(160,120,20,0.55)"; ctx.lineWidth = Math.max(1.2, s * 0.09); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.9, -s * 0.7); ctx.lineTo(-s * 1.08, -s * 1.02);
      ctx.strokeStyle = "#7A5A2E"; ctx.lineWidth = Math.max(1.4, s * 0.12); ctx.stroke();
    } else if (kind === "berry") {
      ctx.beginPath(); ctx.moveTo(0, s * 0.95);
      ctx.quadraticCurveTo(-s, -s * 0.1, -s * 0.45, -s * 0.7); ctx.quadraticCurveTo(0, -s * 0.45, s * 0.45, -s * 0.7);
      ctx.quadraticCurveTo(s, -s * 0.1, 0, s * 0.95); ctx.closePath();
      ctx.fillStyle = mixHex("#C93B4A", "#B02A3C", cooked); ctx.fill();
      ellipse(0, -s * 0.7, s * 0.42, s * 0.18, "#5E9632");
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      [[-0.3, 0], [0.25, 0.15], [0, 0.45], [-0.15, -0.3]].forEach(function (o) { circle(o[0] * s, o[1] * s, s * 0.09, "rgba(255,255,255,0.75)"); });
    } else if (kind === "bacon") {
      ctx.beginPath();
      for (var bx = -s * 1.3; bx <= s * 1.3; bx += 5) { var by = Math.sin(bx * 0.14 + phase) * s * 0.28; if (bx === -s * 1.3) ctx.moveTo(bx, by - s * 0.4); else ctx.lineTo(bx, by - s * 0.4); }
      for (var bx2 = s * 1.3; bx2 >= -s * 1.3; bx2 -= 5) { var by2 = Math.sin(bx2 * 0.14 + phase) * s * 0.28; ctx.lineTo(bx2, by2 + s * 0.4); }
      ctx.closePath(); ctx.fillStyle = mixHex("#C75B5B", "#A84343", cooked); ctx.fill();
      ctx.strokeStyle = "rgba(251,238,211,0.85)"; ctx.lineWidth = s * 0.18; ctx.beginPath();
      for (var bx3 = -s * 1.3; bx3 <= s * 1.3; bx3 += 5) { var by3 = Math.sin(bx3 * 0.14 + phase) * s * 0.28; if (bx3 === -s * 1.3) ctx.moveTo(bx3, by3); else ctx.lineTo(bx3, by3); }
      ctx.stroke();
    } else if (kind === "garlic") {
      ctx.beginPath(); ctx.moveTo(0, -s * 1.05); ctx.quadraticCurveTo(s * 0.8, -s * 0.2, s * 0.65, s * 0.45);
      ctx.quadraticCurveTo(s * 0.3, s * 0.9, 0, s * 0.9); ctx.quadraticCurveTo(-s * 0.3, s * 0.9, -s * 0.65, s * 0.45);
      ctx.quadraticCurveTo(-s * 0.8, -s * 0.2, 0, -s * 1.05); ctx.closePath();
      ctx.fillStyle = "#F3E9D2"; ctx.fill();
      ctx.strokeStyle = "#D8C4A0"; ctx.lineWidth = Math.max(1, s * 0.08);
      [-0.35, 0, 0.35].forEach(function (o) { ctx.beginPath(); ctx.moveTo(o * s, -s * 0.6); ctx.quadraticCurveTo(o * s * 1.3, 0, o * s * 0.8, s * 0.7); ctx.stroke(); });
    } else if (kind === "lemon") {
      ellipse(0, 0, s * 1.15, s * 0.8, "#F2D33C");
      circle(-s * 0.35, -s * 0.25, s * 0.22, "rgba(255,255,255,0.5)");
    } else if (kind === "avocado") {
      ellipse(0, 0, s * 0.85, s * 1.1, "#4E7A2E");
      ellipse(0, 0, s * 0.62, s * 0.88, "#C6D98A");
      circle(0, s * 0.25, s * 0.3, "#7C4A21");
    } else if (kind === "chocolate") {
      [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(function (o) { rr((o[0] - 0.42) * s, (o[1] - 0.42) * s, s * 0.84, s * 0.84, s * 0.16, mixHex("#6E4530", "#4E2E1E", cooked)); });
    } else {
      var col = kindColor(kind, name);
      circle(0, 0, s * 0.95, col);
      circle(-s * 0.3, -s * 0.3, s * 0.26, "rgba(255,255,255,0.35)");
      circle(s * 0.3, s * 0.35, s * 0.16, "rgba(0,0,0,0.12)");
    }
    ctx.restore();
  }

  function shadeSurface(cx, cy, rx, ry) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(255,255,255,0.28)"; ctx.lineWidth = Math.max(2, ry * 0.16);
    ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.82, ry * 0.8, 0, Math.PI * 1.08, Math.PI * 1.55); ctx.stroke();
    ctx.strokeStyle = "rgba(90,50,20,0.20)";
    ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.88, ry * 0.85, 0, Math.PI * 0.18, Math.PI * 0.62); ctx.stroke();
    ctx.restore();
  }

  function drawSurfaceItems(cx, cy, rx, ry, cooked, p, size, rotAmt) {
    var angle = rotAmt || 0;
    if (angle) {
      ctx.strokeStyle = "rgba(255,255,255,0.38)"; ctx.lineWidth = 3.5; ctx.lineCap = "round";
      for (var sw = 0; sw < 2; sw++) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * (0.45 + sw * 0.3), ry * (0.5 + sw * 0.28), 0, angle + sw * 2.4, angle + sw * 2.4 + 1.5);
        ctx.stroke();
      }
    }
    state.layout.forEach(function (it, i) {
      var nx = it.nx, ny = it.ny;
      if (angle) { var ca = Math.cos(angle), sa = Math.sin(angle); var tx = nx * ca - ny * sa, ty = nx * sa + ny * ca; nx = tx; ny = ty * (ry / Math.max(rx, 1)) * 2.2; ny = clamp(ny, -0.62, 0.62); }
      var x = cx + nx * rx * 0.8, y = cy + ny * ry * 0.62;
      var appear = clamp(p * 3 - i * 0.12, 0, 1);
      if (appear <= 0) return;
      var fs = size * it.scale * (0.5 + 0.5 * appear);
      ellipse(x, y + fs * 0.52, fs * 0.9, fs * 0.3, "rgba(90,50,20,0.20)");
      drawFood(it.kind, x, y, fs, cooked, it.phase, it.rot, it.name);
    });
  }

  function cookedAmount(step, p) {
    if (step.action === "plate") return 1;
    if (["fry", "flip", "fold", "grill", "bake", "boil", "simmer"].indexOf(step.action) >= 0) return p;
    if (step.action === "toss" || step.action === "stir") return 0.55 + 0.45 * p;
    return 0.12 * p;
  }

  /* ---------------- utensils ---------------- */
  function drawSpoon(x, y, ang) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.strokeStyle = "#B98A5E"; ctx.lineWidth = 9; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -72); ctx.stroke();
    ellipse(0, 10, 14, 19, "#C9A87C"); ellipse(0, 10, 9, 13, "#A87F56");
    ctx.restore();
  }
  function drawSpatula(x, y, ang) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    rr(-5, -72, 10, 52, 5, "#8A5A34");
    rr(-22, -24, 44, 34, 7, "#C7501F");
    rr(-15, -18, 30, 8, 4, "rgba(255,255,255,0.35)");
    ctx.restore();
  }
  function drawWhisk(x, y, ang) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    rr(-5, -80, 10, 36, 5, "#6E4F2A");
    ctx.strokeStyle = "#7E8A93"; ctx.lineWidth = 3;
    [-22, -11, 0, 11, 22].forEach(function (off) {
      ctx.beginPath(); ctx.moveTo(0, -46);
      ctx.quadraticCurveTo(off * 1.5, -14, off * 0.6, 18);
      ctx.quadraticCurveTo(off * 0.2, 28, 0, 23);
      ctx.stroke();
    });
    ctx.restore();
  }
  function drawKnife(x, y, lift) {
    ctx.save(); ctx.translate(x, y - lift); ctx.rotate(-0.32);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(94, 5); ctx.lineTo(86, 30); ctx.lineTo(0, 22); ctx.closePath();
    ctx.fillStyle = "#D8DEE2"; ctx.fill(); ctx.strokeStyle = "#7E8A93"; ctx.lineWidth = 2; ctx.stroke();
    rr(88, -3, 52, 17, 7, "#6E4F2A"); circle(100, 5, 3, "#D8C9AE"); circle(126, 5, 3, "#D8C9AE");
    ctx.restore();
  }
  function drawJug(x, y, tilt, pouring) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(1.3, 1.3);
    rr(-26, -22, 56, 62, 10, "#EFE6D2");
    ctx.strokeStyle = "#C9BBA3"; ctx.lineWidth = 2.5; ctx.beginPath();
    ctx.moveTo(-26, -10); ctx.lineTo(-46, -22); ctx.lineTo(-24, 2); ctx.closePath(); ctx.fillStyle = "#EFE6D2"; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(36, 6, 18, -1.1, 1.3); ctx.strokeStyle = "#C9BBA3"; ctx.lineWidth = 6; ctx.stroke();
    ellipse(-6, -8, 17, 7, pouring ? "#E9C46A" : "#D9B96A");
    ctx.restore();
  }
  function drawRollingPin(x, y) {
    rr(x - 78, y - 10, 156, 20, 10, "#D9B078");
    rr(x - 78, y - 13, 156, 7, 3, "rgba(255,255,255,0.4)");
    rr(x - 102, y - 5, 26, 10, 5, "#A87F56"); rr(x + 76, y - 5, 26, 10, 5, "#A87F56");
  }

  function drawUtensil(step, p, t, cx, cy) {
    var a = step.action;
    if (a === "stir" || a === "mix" || a === "toss" || a === "simmer") {
      var ang = t * (step.vessel === "pot" ? 1.9 : 2.6);
      var x = cx + Math.cos(ang) * 88, y = cy - 4 + Math.sin(ang) * 13;
      drawSpoon(x, y - 8, Math.atan2(Math.cos(ang) * 13, -Math.sin(ang) * 88) + 0.6);
    } else if (a === "whisk") {
      drawWhisk(cx + Math.cos(t * 7) * 46, cy - 32 + Math.sin(t * 7) * 10, Math.sin(t * 7) * 0.4);
    } else if (a === "fry" || a === "flip" || a === "fold") {
      var sx = cx + Math.sin(t * 1.7) * 114;
      var lift = a === "flip" ? Math.max(0, Math.sin(t * 1.7)) * -26 : 0;
      var foldLift = a === "fold" ? Math.max(0, Math.sin(t * 1.4)) * -34 : 0;
      drawSpatula(sx, cy - 18 + lift + foldLift, Math.sin(t * 1.7) * 0.5 + (a === "fold" ? -0.4 * Math.max(0, Math.sin(t * 1.4)) : 0));
    } else if (a === "knead") {
      var press = Math.sin(t * 3.2);
      ellipse(cx - 34, cy - 20 - Math.max(0, press) * 8, 20, 13, "#E8B48C");
      ellipse(cx + 34, cy - 20 - Math.max(0, -press) * 8, 20, 13, "#E8B48C");
    }
  }

  function drawFlames(cx, yBase, width, heat, t) {
    if (heat <= 0) return;
    ellipse(cx, yBase - 4, width * 0.62, 15 + heat * 3, "rgba(232,93,38,0.15)");
    ellipse(cx, yBase - 2, width * 0.44, 9 + heat * 2, "rgba(255,170,60,0.18)");
    for (var x = cx - width / 2; x <= cx + width / 2; x += 26) {
      var flick = 0.78 + 0.22 * Math.sin(t * 13 + x * 0.35) + 0.12 * Math.sin(t * 23 + x);
      var hgt = (20 + heat * 13) * flick;
      ctx.beginPath();
      ctx.moveTo(x - 11, yBase);
      ctx.quadraticCurveTo(x - 12, yBase - hgt * 0.55, x, yBase - hgt);
      ctx.quadraticCurveTo(x + 12, yBase - hgt * 0.55, x + 11, yBase);
      ctx.closePath(); ctx.fillStyle = "rgba(232,93,38,0.85)"; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 6, yBase);
      ctx.quadraticCurveTo(x - 6, yBase - hgt * 0.35, x, yBase - hgt * 0.62);
      ctx.quadraticCurveTo(x + 6, yBase - hgt * 0.35, x + 6, yBase);
      ctx.closePath(); ctx.fillStyle = "rgba(242,165,65,0.9)"; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 3, yBase); ctx.lineTo(x, yBase - hgt * 0.32); ctx.lineTo(x + 3, yBase);
      ctx.closePath(); ctx.fillStyle = "rgba(255,209,102,0.95)"; ctx.fill();
    }
  }

  function drawBubbles(cx, cy, rx, ry, heat, t, base) {
    if (heat <= 0) return;
    var n = 5 + heat * 5;
    for (var i = 0; i < n; i++) {
      var h = hashStr("bubble" + cx + i + base);
      var bx = cx + (((h % 200) / 100) - 1) * rx * 0.78;
      var by = cy + (((h >> 3) % 100) / 50 - 1) * ry * 0.4;
      var r = (3.5 + (h % 5)) * (heat / 3 + 0.35) * (0.7 + 0.3 * Math.sin(t * 4 + i * 1.7));
      circle(bx, by, Math.max(1.4, r), "rgba(255,255,255,0.68)");
    }
  }

  /* ---------------- kitchen backdrop ---------------- */
  function drawKitchen() {
    ctx.fillStyle = "#F3E6CF"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(180,150,105,0.15)"; ctx.lineWidth = 2;
    for (var x = 48; x < W; x += 96) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 392); ctx.stroke(); }
    for (var y = 56; y < 392; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    /* window */
    rr(52, 44, 150, 150, 10, "#FBEED3");
    ctx.strokeStyle = "#C9A87C"; ctx.lineWidth = 5; ctx.strokeRect(52, 44, 150, 150);
    ctx.beginPath(); ctx.moveTo(127, 44); ctx.lineTo(127, 194); ctx.moveTo(52, 119); ctx.lineTo(202, 119);
    ctx.lineWidth = 4; ctx.stroke();
    circle(168, 78, 17, "#F2C14E");
    ellipse(96, 86, 24, 11, "#FFFFFF"); ellipse(112, 82, 19, 9, "#FFFFFF");
    /* pendant lamps */
    [405, 575].forEach(function (lx) {
      ctx.strokeStyle = "#5B4630"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 44); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(lx - 34, 78); ctx.lineTo(lx - 10, 44); ctx.lineTo(lx + 10, 44); ctx.lineTo(lx + 34, 78); ctx.closePath();
      ctx.fillStyle = "#C7501F"; ctx.fill(); ctx.strokeStyle = "#8A3A12"; ctx.lineWidth = 2.5; ctx.stroke();
      circle(lx, 82, 15, "rgba(255,214,120,0.30)");
      circle(lx, 82, 7, "#FFD98A");
    });
    /* shelf with jars */
    rr(700, 108, 210, 10, 4, "#8A5A34");
    [[722, "#C7501F"], [758, "#7A9A3B"], [794, "#D9A441"], [830, "#8A4B2A"]].forEach(function (j, i) {
      rr(j[0], 66, 26, 42, 6, j[1]); rr(j[0] - 2, 58, 30, 10, 3, "#5B4630");
      rr(j[0] + 5, 78, 16, 14, 2, "rgba(255,253,248,0.88)");
    });
    /* hanging utensils */
    ctx.strokeStyle = "#6E5A44"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(252, 58); ctx.lineTo(252, 118); ctx.stroke();
    ellipse(252, 132, 13, 18, "#6E5A44");
    ctx.beginPath(); ctx.moveTo(288, 58); ctx.lineTo(288, 112); ctx.stroke();
    rr(274, 112, 28, 34, 5, "#6E5A44");
    /* counter */
    ctx.fillStyle = "#C9A87C"; ctx.fillRect(0, 392, W, 118);
    ctx.strokeStyle = "rgba(140,100,60,0.35)"; ctx.lineWidth = 2;
    for (var px = 0; px < W; px += 160) { ctx.beginPath(); ctx.moveTo(px, 392); ctx.lineTo(px - 30, 510); ctx.stroke(); }
    ctx.fillStyle = "#A87F56"; ctx.fillRect(0, 510, W, 90);
    ctx.fillStyle = "rgba(255,240,210,0.16)"; ctx.fillRect(110, 404, 300, 26);
    /* warm light pools under the pendants + counter speckle */
    ellipse(405, 412, 125, 14, "rgba(255,220,150,0.20)");
    ellipse(575, 412, 125, 14, "rgba(255,220,150,0.20)");
    for (var sp = 0; sp < 36; sp++) {
      var sx2 = 14 + ((sp * 167) % 930), sy2 = 402 + ((sp * 53) % 100);
      circle(sx2, sy2, 1.6, sp % 2 ? "rgba(255,240,210,0.16)" : "rgba(120,85,45,0.14)");
    }
    /* cabinet fronts on the counter face */
    [36, 266, 496, 726].forEach(function (dx) {
      rr(dx, 528, 198, 58, 9, "rgba(0,0,0,0.10)");
      ctx.strokeStyle = "rgba(70,45,20,0.5)"; ctx.lineWidth = 2; ctx.stroke();
      rr(dx + 80, 540, 38, 7, 3, "#5B4630");
    });
    /* utensil crock, left of the stove */
    rr(84, 342, 54, 50, 7, "#8A5A34");
    ellipse(111, 342, 27, 7, "#6E4F2A");
    ctx.strokeStyle = "#8A5A34"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(100, 344); ctx.lineTo(88, 296); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(114, 344); ctx.lineTo(122, 292); ctx.stroke();
    ellipse(86, 290, 8, 12, "#B98A5E");
    rr(116, 272, 13, 24, 4, "#C7501F");
    /* potted herb, right counter */
    rr(836, 354, 46, 38, 6, "#C7501F");
    ellipse(859, 354, 23, 6, "#A83E14");
    [[842, 322, -0.5], [859, 312, 0], [876, 322, 0.5]].forEach(function (lf) {
      ctx.save(); ctx.translate(lf[0], lf[1] + 22); ctx.rotate(lf[2]); ellipse(0, 0, 10, 24, "#667C2E"); ctx.restore();
    });
  }

  /* ---------------- vessels ---------------- */
  function surfaceColor(step, p) {
    var from = step.surface || "#E8C98A", to = step.cookedSurface || "#C97B3D";
    return mixHex(from, to, cookedAmount(step, p) * 0.75);
  }
  function rotationFor(step, t) {
    if (["stir", "mix", "toss", "simmer"].indexOf(step.action) >= 0) return t * 2.1;
    if (step.action === "whisk") return t * 3.6;
    if (step.action === "blend") return t * 5;
    return 0;
  }

  function drawBoard(step, p, t) {
    shadow(480, 512, 250, 22);
    rr(248, 352, 464, 156, 20, "#D9B078");
    ctx.strokeStyle = "#B98A5E"; ctx.lineWidth = 3; ctx.strokeRect(258, 362, 444, 136);
    ctx.strokeStyle = "rgba(160,115,65,0.4)"; ctx.lineWidth = 2;
    [392, 432, 472].forEach(function (yy) { ctx.beginPath(); ctx.moveTo(262, yy); ctx.lineTo(698, yy); ctx.stroke(); });
    ctx.strokeStyle = "rgba(140,95,45,0.20)"; ctx.lineWidth = 2;
    [412, 452].forEach(function (gy, gi) {
      ctx.beginPath();
      for (var gx = 268; gx <= 692; gx += 14) { var gyy = gy + Math.sin(gx * 0.03 + gi * 2) * 3; if (gx === 268) ctx.moveTo(gx, gyy); else ctx.lineTo(gx, gyy); }
      ctx.stroke();
    });
    circle(680, 378, 10, "#B98A5E"); circle(680, 378, 5, "#F3E6CF");

    if (step.action === "roll") {
      var flat = p;
      ellipse(480, 432, 90 + flat * 90, 52 - flat * 16, "#F6E7C8");
      ellipse(480, 424, 74 + flat * 78, 40 - flat * 12, "#FBF0D8");
      drawRollingPin(480 + Math.sin(t * 2.2) * 85, 408 - flat * 6);
      state.layout.forEach(function (it, i) { drawFood(it.kind, 322 + i * 42, 474, 15, 0, it.phase, it.rot, it.name); });
      return;
    }
    state.layout.forEach(function (it, i) {
      var x = 480 + it.nx * 168, y = 432 + it.ny * 42;
      var s = 34 * it.scale * (1 - p * 0.34);
      ellipse(x, y + s * 0.55, s * 0.95, s * 0.32, "rgba(90,50,20,0.20)");
      drawFood(it.kind, x, y, s, 0, it.phase, it.rot, it.name);
      var bits = Math.floor(p * 4);
      for (var b = 0; b < bits; b++) {
        var a = it.phase + b * 1.9;
        var bx = x + Math.cos(a) * (20 + b * 11) * (0.4 + p * 0.8);
        var by = y + Math.sin(a) * (12 + b * 6) * (0.4 + p * 0.8) + 9;
        circle(bx, by, 6.5, kindColor(it.kind, it.name));
        circle(bx + 7, by + 4, 4, kindColor(it.kind, it.name));
      }
    });
    if (step.action === "chop") {
      var kx = 352 + p * 240 + Math.sin(t * 2) * 8;
      var lift = 18 + Math.abs(Math.sin(t * 6.5)) * 52 * (state.playing ? 1 : 0.35);
      drawKnife(kx, 400, lift);
      if (lift < 30) {
        ctx.strokeStyle = "rgba(160,90,30," + (0.8 * (1 - lift / 30)).toFixed(3) + ")"; ctx.lineWidth = 3.5; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(kx + 10, 420); ctx.lineTo(kx - 4, 444);
        ctx.moveTo(kx + 38, 422); ctx.lineTo(kx + 34, 448);
        ctx.moveTo(kx + 66, 420); ctx.lineTo(kx + 78, 444);
        ctx.stroke();
      }
    }
  }

  function drawPan(step, p, t) {
    rr(215, 460, 530, 58, 14, "#3B332B");
    [330, 480, 630].forEach(function (kx) { circle(kx, 490, 13, "#241E18"); circle(kx, 490, 6, "#8A7A66"); });
    shadow(480, 478, 235, 20);
    ctx.save(); ctx.translate(652, 416); ctx.rotate(0.1); rr(0, -9, 155, 18, 9, "#241E18"); rr(8, -6, 138, 5, 2, "rgba(255,255,255,0.20)"); ctx.restore();
    ctx.beginPath();
    ctx.moveTo(268, 402); ctx.quadraticCurveTo(300, 472, 480, 474); ctx.quadraticCurveTo(660, 472, 692, 402);
    ctx.closePath(); ctx.fillStyle = "#33302B"; ctx.fill();
    ctx.save(); ctx.translate(362, 440); ctx.rotate(0.35); ellipse(0, 0, 17, 27, "rgba(255,255,255,0.10)"); ctx.restore();
    ctx.save(); ctx.translate(612, 442); ctx.rotate(-0.3); ellipse(0, 0, 12, 22, "rgba(0,0,0,0.18)"); ctx.restore();
    drawFlames(292, 472, 64, step.heat, t); drawFlames(668, 472, 64, step.heat, t);
    ellipse(480, 402, 212, 32, surfaceColor(step, p));
    ellipse(480, 402, 212, 32, "rgba(0,0,0,0.06)");
    ctx.strokeStyle = "#171310"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(480, 402, 212, 32, 0, 0, Math.PI * 2); ctx.stroke();
    shadeSurface(480, 402, 212, 32);
    if (step.heat > 0 && (step.action === "heat" || step.action === "fry" || step.action === "flip")) {
      ellipse(448, 398, 40, 7, "rgba(255,255,255,0.20)");
    }
    drawSurfaceItems(480, 400, 168, 22, cookedAmount(step, p), p, 23, rotationFor(step, t));
    drawBubbles(480, 400, 165, 18, step.action === "heat" ? 0 : step.heat, t, 7);
    if (step.action === "flip") {
      var fp = (t * 0.75) % 1;
      var fx = 372 + fp * 216, fy = 390 - Math.sin(fp * Math.PI) * 104;
      ellipse(fx, 404, 42, 8, "rgba(62,40,18,0.25)");
      ctx.save(); ctx.translate(fx, fy); ctx.rotate((fp - 0.5) * 1.5);
      ellipse(0, 0, 52, 15, mixHex("#F0D9A4", "#DFA64F", p));
      ellipse(0, -4, 40, 9, mixHex("#F7E7BE", "#EDBE72", p));
      ctx.restore();
    }
    if (step.action === "pour") {
      drawJug(660, 268, -0.7, true);
      ctx.strokeStyle = "rgba(233,196,106,0.9)"; ctx.lineWidth = 9; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(618, 292); ctx.quadraticCurveTo(600, 340, 560, 392); ctx.stroke();
    } else drawUtensil(step, p, t, 480, 398);
  }

  function drawPot(step, p, t) {
    rr(268, 460, 424, 58, 14, "#3B332B");
    [370, 480, 590].forEach(function (kx) { circle(kx, 490, 12, "#241E18"); circle(kx, 490, 5, "#8A7A66"); });
    shadow(480, 478, 195, 18);
    /* lid leaning on the counter */
    ctx.save(); ctx.translate(706, 460); ctx.rotate(-0.5); ellipse(0, 0, 58, 19, "#B7C2C9"); ellipse(0, -4, 40, 12, "#CBD5DB"); circle(0, -8, 7, "#75828C"); ctx.restore();
    ctx.strokeStyle = "#5B666E"; ctx.lineWidth = 10; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(316, 340, 26, Math.PI * 0.6, Math.PI * 1.45); ctx.stroke();
    ctx.beginPath(); ctx.arc(644, 340, 26, -Math.PI * 0.45, Math.PI * 0.4); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(322, 302); ctx.lineTo(336, 452); ctx.quadraticCurveTo(342, 470, 480, 470);
    ctx.quadraticCurveTo(618, 470, 624, 452); ctx.lineTo(638, 302); ctx.closePath();
    ctx.fillStyle = "#9AA7B0"; ctx.fill(); ctx.strokeStyle = "#75828C"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.fillRect(352, 330, 26, 110);
    ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fillRect(596, 330, 10, 110);
    drawFlames(326, 468, 58, step.heat, t); drawFlames(634, 468, 58, step.heat, t);
    ellipse(480, 302, 158, 26, surfaceColor(step, p));
    drawBubbles(480, 300, 135, 16, step.heat, t, 13);
    drawSurfaceItems(480, 300, 124, 17, cookedAmount(step, p), p, 22, rotationFor(step, t));
    /* hanging pasta strands for a boil */
    if (state.layout.some(function (i) { return i.kind === "pasta"; }) && step.action === "boil") {
      ctx.strokeStyle = "#EFC65C"; ctx.lineWidth = 5.5; ctx.lineCap = "round";
      for (var i = 0; i < 6; i++) {
        var sx = 400 + i * 32 + Math.sin(t * 2 + i) * 3;
        ctx.beginPath(); ctx.moveTo(sx, 300);
        ctx.quadraticCurveTo(sx + 8, 342, sx - 4, 384 - (i % 3) * 14); ctx.stroke();
      }
    }
    ctx.strokeStyle = "#75828C"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(480, 302, 158, 26, 0, 0, Math.PI * 2); ctx.stroke();
    shadeSurface(480, 302, 158, 26);
    if (step.action === "pour") {
      drawJug(620, 168, -0.7, true);
      ctx.strokeStyle = "rgba(233,196,106,0.9)"; ctx.lineWidth = 9; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(578, 192); ctx.quadraticCurveTo(560, 240, 520, 292); ctx.stroke();
    } else drawUtensil(step, p, t, 480, 296);
  }

  function drawBowl(step, p, t) {
    shadow(480, 486, 195, 18);
    ctx.beginPath();
    ctx.moveTo(292, 330); ctx.quadraticCurveTo(300, 440, 420, 468); ctx.lineTo(540, 468);
    ctx.quadraticCurveTo(660, 440, 668, 330); ctx.closePath();
    ctx.fillStyle = "#C7501F"; ctx.fill();
    ctx.save(); ctx.translate(362, 402); ctx.rotate(0.35); ellipse(0, 0, 24, 42, "rgba(255,255,255,0.16)"); ctx.restore();
    ctx.beginPath(); ctx.moveTo(318, 392); ctx.quadraticCurveTo(480, 424, 642, 392); ctx.lineTo(648, 414);
    ctx.quadraticCurveTo(480, 448, 312, 414); ctx.closePath(); ctx.fillStyle = "#A83E14"; ctx.fill();
    ellipse(480, 472, 62, 10, "#8A5A34");
    ellipse(480, 330, 188, 32, surfaceColor(step, p));
    if (step.action === "knead") {
      var squash = 1 + Math.sin(t * 3.2) * 0.09;
      ellipse(480, 322, 88 * squash, 44 / squash, "#F6E7C8");
      ellipse(480, 314, 62 * squash, 30 / squash, "#FBF0D8");
      state.layout.forEach(function (it, i) { if (i < 2) drawFood(it.kind, 480 + it.nx * 70, 318 + it.ny * 18, 17, 0, it.phase, it.rot, it.name); });
      drawUtensil(step, p, t, 480, 320);
      return;
    }
    drawSurfaceItems(480, 328, 148, 22, cookedAmount(step, p), p, 25, rotationFor(step, t));
    drawBubbles(480, 328, 140, 18, step.heat, t, 21);
    ctx.strokeStyle = "#8A3A12"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(480, 330, 188, 32, 0, 0, Math.PI * 2); ctx.stroke();
    shadeSurface(480, 330, 188, 32);
    if (step.action === "pour") {
      drawJug(640, 196, -0.7, true);
      ctx.strokeStyle = "rgba(233,196,106,0.9)"; ctx.lineWidth = 9; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(598, 220); ctx.quadraticCurveTo(580, 268, 545, 322); ctx.stroke();
    } else drawUtensil(step, p, t, 480, 324);
  }

  function drawBlender(step, p, t) {
    shadow(480, 494, 150, 18);
    rr(390, 384, 180, 108, 16, "#3B332B");
    rr(390, 384, 180, 30, 14, "#4A4036");
    ctx.fillStyle = "#4A4036"; ctx.fillRect(390, 400, 180, 14);
    circle(480, 450, 24, "#C7501F"); circle(480, 450, 10, "#FFF3D6");
    [426, 534].forEach(function (bx) { circle(bx, 450, 7, "#8A7A66"); });
    ctx.save();
    if (step.action === "blend") ctx.translate(Math.sin(t * 42) * 1.6, 0);
    ctx.beginPath();
    ctx.moveTo(400, 148); ctx.lineTo(560, 148); ctx.lineTo(538, 390); ctx.lineTo(422, 390); ctx.closePath();
    ctx.fillStyle = "rgba(255,253,248,0.28)"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(420, 158); ctx.lineTo(440, 158); ctx.lineTo(432, 382); ctx.lineTo(420, 382); ctx.closePath();
    ctx.fillStyle = "rgba(255,255,255,0.20)"; ctx.fill();
    var fillH = 70 + p * 145;
    var liqTop = 390 - fillH;
    var hwTop = 58 + (fillH / 242) * 22;
    ctx.beginPath();
    ctx.moveTo(480 - hwTop, liqTop);
    ctx.lineTo(480 + hwTop, liqTop);
    ctx.lineTo(534, 388); ctx.lineTo(426, 388);
    ctx.closePath();
    ctx.fillStyle = surfaceColor(step, p); ctx.fill();
    ellipse(480, liqTop, hwTop, 11, "rgba(255,255,255,0.25)");
    if (step.action === "blend") {
      ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 4; ctx.lineCap = "round";
      for (var k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.ellipse(480, liqTop, hwTop * 0.72, 8, 0, t * 7 + k * 2.1, t * 7 + k * 2.1 + 1.3);
        ctx.stroke();
      }
    }
    drawSurfaceItems(480, liqTop - 2, Math.max(hwTop * 0.75, 30), 10, cookedAmount(step, p), p, 19, rotationFor(step, t));
    ctx.beginPath();
    ctx.moveTo(400, 148); ctx.lineTo(560, 148); ctx.lineTo(538, 390); ctx.lineTo(422, 390); ctx.closePath();
    ctx.strokeStyle = "#8A7A66"; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = "#8A7A66"; ctx.lineWidth = 9; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(568, 238, 34, -1.25, 1.25); ctx.stroke();
    ctx.strokeStyle = "rgba(90,70,45,0.55)"; ctx.lineWidth = 2.5;
    [215, 265, 315].forEach(function (ty) { ctx.beginPath(); ctx.moveTo(428, ty); ctx.lineTo(450, ty); ctx.stroke(); });
    rr(396, 126, 168, 26, 9, "#241E18");
    circle(480, 120, 10, "#C7501F");
    ctx.restore();
    rr(418, 378, 124, 16, 6, "#241E18");
  }

  function drawOven(step, p, t) {
    shadow(480, 502, 240, 20);
    rr(252, 148, 456, 342, 18, "#3B332B");
    rr(252, 148, 456, 60, 18, "#4A4036");
    ctx.fillStyle = "#4A4036"; ctx.fillRect(252, 190, 456, 18);
    [330, 400, 470].forEach(function (dx) { circle(dx, 178, 17, "#EFE6D2"); circle(dx, 178, 5, "#C7501F"); });
    rr(540, 162, 130, 32, 6, "#241E18");
    for (var d = 0; d < 6; d++) { ctx.fillStyle = d < 4 ? "#F2A541" : "#6E5A44"; ctx.fillRect(550 + d * 20, 172, 12, 12); }
    rr(282, 222, 396, 13, 6, "#C9BBA3");
    rr(296, 252, 368, 182, 14, "#241A12");
    var glow = step.action === "heat" ? 0.5 + 0.16 * Math.sin(t * 3) : 0.22 + 0.45 * p;
    ctx.fillStyle = "rgba(232,93,38," + glow.toFixed(3) + ")"; ctx.fillRect(308, 264, 344, 158);
    ctx.strokeStyle = "rgba(255,140,50,0.85)"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath();
    for (var coilX = 322; coilX <= 638; coilX += 8) { var coilY = 278 + Math.sin(coilX * 0.11 + t * 2) * 4; if (coilX === 322) ctx.moveTo(coilX, coilY); else ctx.lineTo(coilX, coilY); }
    ctx.stroke();
    /* rack + tray */
    ctx.fillStyle = "#6B5B45"; ctx.fillRect(330, 392, 300, 10);
    ctx.strokeStyle = "rgba(220,200,170,0.35)"; ctx.lineWidth = 2;
    for (var rx = 345; rx < 630; rx += 26) { ctx.beginPath(); ctx.moveTo(rx, 300); ctx.lineTo(rx, 392); ctx.stroke(); }
    if (step.action !== "heat") {
      var hasPizza = state.layout.some(function (i) { return i.kind === "cheese" || i.kind === "sauce"; });
      if (hasPizza && step.vessel === "oven") {
        circle(480, 348, 67, mixHex("#EFD9A8", "#D9A05B", p));
        circle(480, 348, 54, mixHex("#C2502E", "#A93E22", p));
        ctx.fillStyle = mixHex("#FBEED3", "#F2C14E", p);
        for (var i = 0; i < 7; i++) { var a = i * 2.4 + 0.5; circle(480 + Math.cos(a) * 31, 348 + Math.sin(a) * 21, 11, ctx.fillStyle); }
        if (p > 0.6) state.layout.forEach(function (it) { if (it.kind === "herb") drawFood("herb", 480 + it.nx * 58, 348 + it.ny * 34, 11, 1, it.phase, it.rot, it.name); });
      } else {
        ellipse(480, 376, 96, 20, "#8A7A66");
        drawSurfaceItems(480, 362, 74, 12, cookedAmount(step, p), p, 26, 0);
        circle(480, 352, 34 + p * 8, mixHex("#F6E7C8", "#DFA64F", p));
      }
    } else {
      ellipse(480, 376, 96, 20, "#8A7A66");
    }
    ctx.strokeStyle = "#171310"; ctx.lineWidth = 4; ctx.strokeRect(296, 252, 368, 182);
    ctx.beginPath(); ctx.moveTo(348, 258); ctx.lineTo(398, 258); ctx.lineTo(338, 428); ctx.lineTo(306, 428); ctx.closePath();
    ctx.fillStyle = "rgba(255,255,255,0.09)"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(416, 258); ctx.lineTo(438, 258); ctx.lineTo(378, 428); ctx.lineTo(362, 428); ctx.closePath();
    ctx.fillStyle = "rgba(255,255,255,0.06)"; ctx.fill();
    circle(640, 424, 9, "#C9BBA3");
  }

  function drawPlate(step, p, t) {
    shadow(480, 462, 245, 24);
    /* fork */
    ctx.strokeStyle = "#9AA5AD"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(196, 430); ctx.lineTo(248, 452); ctx.stroke();
    [-8, 0, 8].forEach(function (o) { ctx.beginPath(); ctx.moveTo(248 + o * 0.4, 452 + o); ctx.lineTo(272 + o * 0.4, 462 + o); ctx.stroke(); });
    ellipse(480, 438, 238, 54, "#FFFDF8");
    ctx.strokeStyle = "#D8C9AE"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(480, 438, 238, 54, 0, 0, Math.PI * 2); ctx.stroke();
    ellipse(480, 436, 188, 40, "#FBF3DF");
    shadeSurface(480, 436, 188, 40);
    var grow = 0.55 + 0.45 * p;
    var baseCol = step.surface ? mixHex(step.surface, step.cookedSurface || step.surface, 0.7) : "#D9A05B";
    ellipse(480, 428, 154 * grow, 37 * grow, baseCol);
    ellipse(480, 421, 112 * grow, 25 * grow, "rgba(255,255,255,0.22)");
    ctx.strokeStyle = "rgba(90,50,20,0.25)"; ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.ellipse(480, 428, 138 * grow, 33 * grow, 0, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke();
    var hasFlour = state.layout.some(function (i) { return i.kind === "flour"; });
    if (hasFlour && state.layout.length <= 2) {
      for (var i = 0; i < 3; i++) ellipse(480, 414 - i * 12, 88 - i * 9, 18, mixHex("#F0D9A4", "#DFA64F", 0.7));
    }
    drawSurfaceItems(480, 420, 120, 20, 1, 1, 30, 0);
    if (p > 0.45) {
      ctx.strokeStyle = "rgba(184,74,43,0.8)"; ctx.lineWidth = 4; ctx.beginPath();
      ctx.moveTo(420, 408); ctx.quadraticCurveTo(480, 392 + Math.sin(t * 3) * 3, 545, 410); ctx.stroke();
    }
    if (step.action === "plate") {
      for (var g = 0; g < 5; g++) {
        var gp = clamp(p * 1.4 - g * 0.15, 0, 1);
        if (gp <= 0) continue;
        drawFood("herb", 410 + g * 36, 410 - (1 - gp) * 28, 10, 1, g * 1.3, g, "Basil");
      }
    }
  }

  /* ---------------- particles ---------------- */
  function vesselOrigin(step) {
    if (step.vessel === "pan") return { x: 480, y: 398, rx: 165, ry: 16 };
    if (step.vessel === "pot") return { x: 480, y: 298, rx: 125, ry: 14 };
    if (step.vessel === "bowl") return { x: 480, y: 326, rx: 145, ry: 16 };
    if (step.vessel === "board") return { x: 480, y: 428, rx: 160, ry: 30 };
    if (step.vessel === "oven") return { x: 480, y: 380, rx: 120, ry: 8 };
    if (step.vessel === "blender") return { x: 480, y: 205, rx: 55, ry: 10 };
    return { x: 480, y: 422, rx: 110, ry: 12 };
  }
  function spawnParticle(step, p) {
    var o = vesselOrigin(step), h = hashStr("p" + state.particles.length + ":" + step.title + ":" + Math.floor(state.t * 7));
    var type = "steam";
    var x = o.x + (((h % 200) / 100) - 1) * o.rx, y = o.y + (((h >> 3) % 100) / 50 - 1) * o.ry;
    var vx = 0, vy = -42, life = 1.6, size = 9 + (h % 9);
    if (step.action === "fry" && step.vessel === "pan" && (h % 3) === 0) { type = "spark"; vy = -60 - (h % 50); vx = (((h >> 5) % 100) - 50); life = 0.45; size = 2.6; }
    if (step.vessel === "board" && step.action === "chop") { type = "crumb"; vy = -26 - (h % 30); vx = (((h >> 4) % 100) - 50) * 0.8; life = 0.6; size = 3 + (h % 3); }
    if (step.action === "pour") { type = "drop"; y = o.y - 6; vy = 30; vx = (((h >> 6) % 60) - 30); life = 0.5; size = 3; }
    if (step.vessel === "plate" && p < 0.85) { type = "herb"; y = o.y - 52 - (h % 20); x = o.x + (((h >> 2) % 200) - 100); vy = 54; vx = 6; life = 1.0; size = 8; }
    if (step.vessel === "oven" && step.action === "bake") { type = "ember"; vy = -16; life = 1.2; size = 2.4; }
    if (step.vessel === "blender" && step.action === "blend") { type = "drop"; y = o.y - 24; vy = -34 - (h % 30); vx = (((h >> 6) % 80) - 40); life = 0.55; size = 3.2; }
    state.particles.push({ type: type, x: x, y: y, vx: vx, vy: vy, life: life, maxLife: life, size: size, seed: (h % 628) / 100 });
    if (state.particles.length > 240) state.particles.splice(0, state.particles.length - 240);
  }
  function updateParticles(step, p, dt) {
    var rate = 0;
    if (step.vessel === "pot" && step.heat > 0) rate = 5 + step.heat * 6;
    else if (step.vessel === "pan" && step.heat > 0 && step.action !== "heat") rate = 3 + step.heat * 4;
    else if (step.vessel === "pan" && step.action === "heat") rate = 2;
    else if (step.vessel === "bowl" && step.heat > 0) rate = 4;
    if (step.action === "chop" && step.vessel === "board") rate = Math.max(rate, 10 * (state.playing ? 1 : 0.2));
    if (step.action === "pour") rate = Math.max(rate, 26);
    if (step.vessel === "plate" && p < 0.85) rate = Math.max(rate, 7);
    if (step.vessel === "oven" && step.action === "bake") rate = Math.max(rate, 5);
    if (step.vessel === "blender" && step.action === "blend") rate = Math.max(rate, 10);
    state.spawnAcc += rate * dt;
    while (state.spawnAcc >= 1) { state.spawnAcc -= 1; spawnParticle(step, p); }
    for (var i = state.particles.length - 1; i >= 0; i--) {
      var pt = state.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) { state.particles.splice(i, 1); continue; }
      if (pt.type === "spark" || pt.type === "crumb") pt.vy += 260 * dt;
      if (pt.type === "steam") pt.x += Math.sin(state.t * 2 + pt.seed) * 12 * dt;
      if (pt.type === "herb") pt.x += Math.sin(state.t * 3 + pt.seed) * 16 * dt;
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    }
  }
  function drawParticles() {
    state.particles.forEach(function (pt) {
      var f = clamp(pt.life / pt.maxLife, 0, 1);
      if (pt.type === "steam") {
        var r = pt.size * (1.6 - f * 0.7);
        circle(pt.x, pt.y, r * 1.35, "rgba(165,180,188," + (0.20 * f).toFixed(3) + ")");
        circle(pt.x, pt.y, r, "rgba(255,255,255," + (0.42 * f).toFixed(3) + ")");
        circle(pt.x + r * 0.4, pt.y - r * 0.3, r * 0.6, "rgba(255,255,255," + (0.28 * f).toFixed(3) + ")");
      } else if (pt.type === "spark") {
        circle(pt.x, pt.y, pt.size, "rgba(242,165,65," + f.toFixed(3) + ")");
      } else if (pt.type === "crumb") {
        circle(pt.x, pt.y, pt.size, "rgba(180,130,70," + f.toFixed(3) + ")");
      } else if (pt.type === "drop") {
        circle(pt.x, pt.y, pt.size, "rgba(233,196,106," + (0.85 * f).toFixed(3) + ")");
      } else if (pt.type === "herb") {
        drawFood("herb", pt.x, pt.y, pt.size, 1, pt.seed, pt.seed + state.t, "Basil");
      } else if (pt.type === "ember") {
        circle(pt.x, pt.y, pt.size, "rgba(255,160,60," + (0.8 * f).toFixed(3) + ")");
      }
    });
  }

  /* ---------------- main loop ---------------- */
  function drawScene() {
    drawKitchen();
    var step = curStep(); if (!step) return;
    var p = stepProgress();
    if (step.vessel === "pan") drawPan(step, p, state.t);
    else if (step.vessel === "pot") drawPot(step, p, state.t);
    else if (step.vessel === "bowl") drawBowl(step, p, state.t);
    else if (step.vessel === "board") drawBoard(step, p, state.t);
    else if (step.vessel === "oven") drawOven(step, p, state.t);
    else if (step.vessel === "blender") drawBlender(step, p, state.t);
    else drawPlate(step, p, state.t);
    drawParticles();
    var pulseAge = state.t - (state.stepStartedAt || 0);
    if (pulseAge >= 0 && pulseAge < 0.7 && !state.finished) {
      var org = vesselOrigin(step);
      var pr = 30 + pulseAge * 260;
      ctx.strokeStyle = "rgba(199,80,31," + (0.5 * (1 - pulseAge / 0.7)).toFixed(3) + ")"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(org.x, org.y, pr, pr * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (!state.finished) {
      var capLabel = (ACTIONS[step.action] || "Cooking").toUpperCase() + "  ·  STEP " + (state.stepIdx + 1) + "/" + state.recipe.steps.length;
      ctx.font = "800 15px system-ui, sans-serif";
      var capW = ctx.measureText(capLabel).width + 66;
      rr(16, 546, capW, 38, 19, "rgba(255,253,248,0.95)");
      ctx.strokeStyle = "#D8C9AE"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = "#9E3E14"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText(capLabel, 34, 566);
      for (var dd = 0; dd < 3; dd++) circle(16 + capW - 44 + dd * 14, 565, 3.4, "rgba(199,80,31," + (0.35 + 0.65 * Math.abs(Math.sin(state.t * 3.2 + dd * 0.9))).toFixed(3) + ")");
      ctx.textBaseline = "alphabetic";
    }
    if (state.finished) {
      ctx.fillStyle = "rgba(255,253,248,0.92)";
      rr(330, 548, 300, 34, 17, ctx.fillStyle);
      ctx.fillStyle = "#9E3E14"; ctx.font = "700 16px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("✓ Done — serve hot", 480, 570);
    }
  }

  var lastTs = 0;
  function frame(ts) {
    var dt = lastTs ? clamp((ts - lastTs) / 1000, 0, 0.05) : 0.016;
    lastTs = ts;
    state.t += dt;
    var step = curStep();
    if (state.playing && !state.finished && step) {
      state.stepTime += dt * state.speed;
      if (state.stepTime >= step.seconds) {
        var over = state.stepTime - step.seconds;
        advance();
        if (!state.finished) state.stepTime = over;
      }
      step = curStep();
    }
    if (step) updateParticles(step, stepProgress(), dt);
    drawScene();
    if (!state.scrubbing) els.scrub.value = String(Math.round(elapsedSeconds() / Math.max(totalSeconds(), 1) * 1000));
    els.time.textContent = fmtClock(elapsedSeconds()) + " / " + fmtClock(totalSeconds());
    updateRemainPanel();
    requestAnimationFrame(frame);
  }

  /* ---------------- events ---------------- */
  els.list.addEventListener("click", function (e) {
    var del = e.target.closest ? e.target.closest("[data-del]") : null;
    if (del) { e.stopPropagation(); deleteCustom(del.getAttribute("data-del")); return; }
    if (e.target.closest && e.target.closest("[data-clear-search]")) {
      searchQuery = "";
      var si = $("#recipeSearch");
      if (si) si.value = "";
      renderRecipeList();
      return;
    }
    var card = e.target.closest ? e.target.closest(".recipe-card") : null;
    if (card) selectRecipe(card.getAttribute("data-id"), true);
  });
  els.list.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("recipe-card")) {
      e.preventDefault(); e.stopPropagation();
      selectRecipe(e.target.getAttribute("data-id"), true);
    }
  });
  var searchInput = $("#recipeSearch");
  if (searchInput) searchInput.addEventListener("input", function () { searchQuery = searchInput.value; renderRecipeList(); });
  els.meta.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-serv]") : null;
    if (!b) return;
    var cur = state.targetServings || state.recipe.servings;
    state.targetServings = clamp(cur + parseInt(b.getAttribute("data-serv"), 10), 1, 24);
    renderStepPanel();
  });

  els.play.addEventListener("click", function () {
    if (state.finished) { restart(); return; }
    setPlaying(!state.playing);
  });
  $("#prevBtn").addEventListener("click", function () { goToStep(state.stepIdx - 1); });
  $("#nextBtn").addEventListener("click", function () {
    if (state.stepIdx >= state.recipe.steps.length - 1) finish(); else goToStep(state.stepIdx + 1);
  });
  $("#restartBtn").addEventListener("click", restart);
  $("#doneRestart").addEventListener("click", restart);
  $("#speedSel").addEventListener("change", function (e) { state.speed = parseFloat(e.target.value) || 1; });
  els.scrub.addEventListener("input", function () {
    var target = (parseInt(els.scrub.value, 10) / 1000) * totalSeconds();
    var acc = 0, idx = state.recipe.steps.length - 1, within = 0;
    for (var i = 0; i < state.recipe.steps.length; i++) {
      var s = state.recipe.steps[i];
      if (target <= acc + s.seconds || i === state.recipe.steps.length - 1) { idx = i; within = clamp(target - acc, 0, s.seconds); break; }
      acc += s.seconds;
    }
    state.stepIdx = idx; state.stepTime = within; state.finished = false;
    els.done.hidden = true;
    buildLayout(curStep());
    renderStepPanel();
  });
  els.scrub.addEventListener("pointerdown", function () { state.scrubbing = true; });
  window.addEventListener("pointerup", function () { state.scrubbing = false; });

  document.addEventListener("keydown", function (e) {
    if (!els.modal.hidden) return;
    var tag = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    if (e.code === "Space") { e.preventDefault(); if (state.finished) restart(); else setPlaying(!state.playing); }
    else if (e.key === "ArrowRight") goToStep(state.stepIdx + 1);
    else if (e.key === "ArrowLeft") goToStep(state.stepIdx - 1);
  });

  /* ---------------- export & focus ---------------- */
  function slugify(s) {
    var out = String(s || "recipe").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    return out || "recipe";
  }
  function fallbackCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    } catch (e) { /* clipboard unavailable */ }
  }
  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 500);
  }
  function heatText(h) { return ["no heat", "low heat", "medium heat", "high heat"][clamp(h || 0, 0, 3)]; }

  function recipeToText(r, markdown) {
    var L = [];
    function line(s) { L.push(s || ""); }
    if (markdown) {
      line("# " + r.name); line("");
      if (r.desc) { line(">" + r.desc); line(""); }
      line("**Serves:** " + r.servings + " · **Time:** " + r.minutes + " min · **Difficulty:** " + r.difficulty + " · **Animated steps:** " + r.steps.length);
      line(""); line("## Ingredients"); line("");
      r.ingredients.forEach(function (ing) { line("- [ ] " + ing.name + (ing.qty ? " — " + ing.qty : "")); });
      line(""); line("## Method"); line("");
      r.steps.forEach(function (s, i) {
        line((i + 1) + ". **" + s.title + "** _(" + s.minutes + " min · " + VESSELS[s.vessel].name + " · " + (ACTIONS[s.action] || "") + " · " + heatText(s.heat) + ")_");
        line("   " + s.text); line("");
      });
      line("---"); line("*Exported from CodeKitchen — every step animated live with code, no images.*");
    } else {
      line(r.name.toUpperCase());
      line("=".repeat(r.name.length)); line("");
      if (r.desc) { line(r.desc); line(""); }
      line("Serves: " + r.servings + " | Time: " + r.minutes + " min | Difficulty: " + r.difficulty + " | Animated steps: " + r.steps.length);
      line(""); line("INGREDIENTS"); line("-----------");
      r.ingredients.forEach(function (ing) { line("[ ] " + ing.name + (ing.qty ? " - " + ing.qty : "")); });
      line(""); line("METHOD"); line("------");
      r.steps.forEach(function (s, i) {
        line((i + 1) + ". " + s.title + "  (" + s.minutes + " min, " + VESSELS[s.vessel].name + ", " + (ACTIONS[s.action] || "") + ", " + heatText(s.heat) + ")");
        line("   " + s.text); line("");
      });
      line("Exported from CodeKitchen - every step animated live with code, no images.");
    }
    return L.join("\n");
  }

  function recipeCardHTML(r) {
    var ings = r.ingredients.map(function (ing) {
      return "<li>" + esc(ing.name) + (ing.qty ? " — " + esc(ing.qty) : "") + "</li>";
    }).join("");
    var steps = r.steps.map(function (s, i) {
      return '<div class="step"><div class="step-num">' + (i + 1) + "</div><div><h3>" + esc(s.title) + "</h3><p>" + esc(s.text) +
        '</p><p class="meta">' + esc(VESSELS[s.vessel].name) + " · " + esc(ACTIONS[s.action] || "") + " · " + s.minutes + " min · " + heatText(s.heat) + "</p></div></div>";
    }).join("");
    return "<h1>" + esc(r.name) + '</h1><p class="desc">' + esc(r.desc || "") + "</p>" +
      '<p class="meta-line">Serves ' + r.servings + " · " + r.minutes + " min · " + esc(r.difficulty) + " · " + r.steps.length + " steps</p>" +
      "<h2>Ingredients</h2><ul>" + ings + "</ul><h2>Method</h2>" + steps +
      '<p class="foot">Exported from CodeKitchen — animated live with code, no images.</p>';
  }

  function recipeToHTML(r) {
    var css = "body{font-family:Georgia,Times,serif;background:#FFF6E9;color:#2B2118;margin:0;padding:36px 18px}" +
      ".sheet{max-width:760px;margin:0 auto;background:#FFFDF8;border:1px solid #EADBC3;border-radius:18px;padding:36px 40px;box-shadow:0 18px 44px rgba(62,40,18,.16)}" +
      "h1{font-size:32px;margin:0 0 6px}.desc{color:#5a4a38;font-size:16px;margin:0 0 14px}" +
      ".meta-line{font-family:system-ui,sans-serif;font-weight:700;font-size:14px;border-top:2px solid #C7501F;border-bottom:1px solid #D8C9AE;padding:9px 0;margin:0 0 18px}" +
      "h2{font-size:22px;margin:20px 0 8px}ul{font-family:system-ui,sans-serif;font-size:15.5px;line-height:1.6;padding-left:22px;margin:0}" +
      ".step{display:flex;gap:14px;margin:0 0 18px}.step-num{flex:none;width:34px;height:34px;border-radius:50%;background:#C7501F;color:#FFF8EF;display:flex;align-items:center;justify-content:center;font-weight:800;font-family:system-ui,sans-serif}" +
      ".step h3{font-size:18px;margin:4px 0 3px}.step p{font-family:system-ui,sans-serif;font-size:15px;line-height:1.55;margin:0;color:#3d3125}" +
      ".step .meta{color:#7A6A58;font-size:12.5px;margin-top:3px}.foot{color:#A08B6F;font-size:12px;font-style:italic;margin-top:24px}";
    return "<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"UTF-8\">" +
      "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">" +
      "<title>" + esc(r.name) + " — CodeKitchen recipe</title><style>" + css + "</style></head>" +
      "<body><article class=\"sheet\">" + recipeCardHTML(r) + "</article></body></html>\n";
  }

  var exportBtn = $("#exportBtn"), exportMenu = $("#exportMenu");
  function setExportMenu(open) {
    exportMenu.hidden = !open;
    exportBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  exportBtn.addEventListener("click", function (e) { e.stopPropagation(); setExportMenu(exportMenu.hidden); });
  document.addEventListener("click", function (e) {
    if (!exportMenu.hidden && !exportMenu.contains(e.target)) setExportMenu(false);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setExportMenu(false); });

  var recording = false;
  function exportWebM() {
    if (recording) return;
    var mime = null;
    if (typeof MediaRecorder !== "undefined" && canvas.captureStream) {
      ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].forEach(function (m) {
        if (!mime && MediaRecorder.isTypeSupported(m)) mime = m;
      });
    }
    if (!mime) {
      exportBtn.textContent = "Video export not supported here";
      setTimeout(function () { exportBtn.textContent = "Export recipe ▾"; }, 2400);
      return;
    }
    var prevSpeed = state.speed, prevPlaying = state.playing, total = totalSeconds();
    var recSpeed = Math.max(2, total / 8);
    restart();
    state.speed = recSpeed;
    var rec, chunks = [];
    try {
      rec = new MediaRecorder(canvas.captureStream(30), { mimeType: mime, videoBitsPerSecond: 8000000 });
    } catch (err) {
      state.speed = prevSpeed; setPlaying(prevPlaying);
      exportBtn.textContent = "Video export not supported here";
      setTimeout(function () { exportBtn.textContent = "Export recipe ▾"; }, 2400);
      return;
    }
    recording = true;
    var recBadge = $("#recBadge"), recTime = $("#recTime");
    recBadge.hidden = false;
    exportBtn.textContent = "● Recording…";
    var startedAt = Date.now();
    var timer = setInterval(function () {
      var left = Math.max(0, total / recSpeed - (Date.now() - startedAt) / 1000);
      recTime.textContent = "- " + left.toFixed(0) + "s";
    }, 250);
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function () {
      clearInterval(timer);
      recBadge.hidden = true;
      recording = false;
      state.speed = prevSpeed;
      if (state.finished) setPlaying(false); else setPlaying(prevPlaying);
      exportBtn.textContent = "Export recipe ▾";
      downloadBlob(new Blob(chunks, { type: "video/webm" }), slugify(state.recipe.name) + "-animation.webm");
    };
    rec.start(200);
    setTimeout(function () { if (rec.state !== "inactive") rec.stop(); }, Math.ceil(total / recSpeed * 1000) + 700);
  }

  function doExport(kind) {
    var r = effectiveRecipe();
    setExportMenu(false);
    if (kind === "md") downloadBlob(new Blob([recipeToText(r, true)], { type: "text/markdown" }), slugify(r.name) + ".md");
    else if (kind === "txt") downloadBlob(new Blob([recipeToText(r, false)], { type: "text/plain" }), slugify(r.name) + ".txt");
    else if (kind === "html") downloadBlob(new Blob([recipeToHTML(r)], { type: "text/html" }), slugify(r.name) + ".html");
    else if (kind === "print") {
      $("#printSheet").innerHTML = recipeCardHTML(r);
      setTimeout(function () { window.print(); }, 80);
    } else if (kind === "copy") {
      var copiedText = recipeToText(r, true);
      function copyDone() {
        exportBtn.textContent = "Copied ✓";
        setTimeout(function () { exportBtn.textContent = "Export recipe ▾"; }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(copiedText).then(copyDone).catch(function () { fallbackCopy(copiedText); copyDone(); });
      } else { fallbackCopy(copiedText); copyDone(); }
    } else if (kind === "webm") exportWebM();
  }
  exportMenu.querySelectorAll("[data-export]").forEach(function (b) {
    b.addEventListener("click", function () { doExport(b.getAttribute("data-export")); });
  });

  var focusBtn = $("#focusBtn");
  function setFocus(on) {
    document.body.classList.toggle("focus-mode", on);
    focusBtn.textContent = on ? "✕ Exit focus" : "⛶ Focus";
    var wrap = document.querySelector(".canvas-wrap");
    if (on) {
      if (wrap.requestFullscreen) {
        var pr = wrap.requestFullscreen();
        if (pr && pr.catch) pr.catch(function () { /* stay in CSS focus mode */ });
      }
    } else if (document.fullscreenElement) {
      var ex = document.exitFullscreen();
      if (ex && ex.catch) ex.catch(function () {});
    }
  }
  focusBtn.addEventListener("click", function () { setFocus(!document.body.classList.contains("focus-mode")); });
  document.addEventListener("keydown", function (e) {
    var tag = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    if (e.key === "f" || e.key === "F") setFocus(!document.body.classList.contains("focus-mode"));
  });

  /* modal */
  function openModal() { els.modal.hidden = false; setTimeout(function () { $("#fTitle").focus(); }, 30); }
  function closeModal() { els.modal.hidden = true; }
  document.querySelectorAll(".open-custom").forEach(function (b) { b.addEventListener("click", openModal); });
  $("#closeModal").addEventListener("click", closeModal);
  $("#cancelBtn").addEventListener("click", closeModal);
  els.modal.addEventListener("click", function (e) { if (e.target === els.modal) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !els.modal.hidden) closeModal(); });
  $("#loadExample").addEventListener("click", function () {
    $("#fTitle").value = "Garlic Butter Noodles";
    $("#fServings").value = "2";
    $("#fIngredients").value = "Spaghetti\nGarlic\nButter\nChilli flakes\nParmesan cheese\nParsley";
    $("#fInstructions").value = "Boil the spaghetti in salted water until tender\nMelt the butter in a pan and fry the garlic gently\nToss the pasta through the garlic butter with a splash of pasta water\nPlate up and shower with parmesan and parsley";
  });
  function handleCustomSubmit(e) {
    if (e) e.preventDefault();
    var recipe = parseCustomRecipe($("#fTitle").value, $("#fServings").value, $("#fIngredients").value, $("#fInstructions").value);
    recipe.custom = true;
    recipes.unshift(recipe);
    saveCustoms();
    closeModal();
    selectRecipe(recipe.id, true);
  }
  $("#customForm").addEventListener("submit", handleCustomSubmit);
  /* Also handle the button click directly: some embedded browsers block native form submission (sandboxed previews drop the submit event). */
  $("#customForm").querySelector('button[type="submit"]').addEventListener("click", handleCustomSubmit);

  window.addEventListener("resize", fitCanvas);

  /* init */
  fitCanvas();
  selectRecipe(recipes[0].id, !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches));
  requestAnimationFrame(frame);
})();