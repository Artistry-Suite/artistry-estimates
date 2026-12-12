/* Artistry Estimates — proposal engine (rules, math, PDF + JPEG assembly). */
(function (global) {
  "use strict";

  var PAGE_H = 792;
  var PCTS = [0.56, 0.15, 0.10, 0.075, 0.04, 0.05, 0.025];
  var REST = [
    "Demolition, Base Preparation, Grading and Compaction",
    "Cuts, Detail work, Sand Sweep and Wash",
    "Foreman / Crew Leader Labor Costs",
    "Fuel Costs",
    "Freight & Delivery Fees",
    "Dumping Fees & Full Job site Cleanup"
  ];
  var COST_TABS = {
    installPermit: {
      name: "INSTALLATION WITH PERMIT",
      labels: ["Material, Base Material, Installation and Labor, Permitting"].concat(REST)
    },
    installNoPermit: {
      name: "INSTALLATION WITHOUT PERMIT",
      labels: ["Material, Base Material, Installation and Labor"].concat(REST)
    },
    repair: {
      name: "REPAIR",
      labels: [
        "Lifting and Cleaning Material, Base Material and Labor",
        "Base Preparation, Reinstallation, Grading and Compaction",
        "Cuts, Detail work, Sand Sweep and Wash",
        "Foreman / Crew Leader Labor Costs",
        "Fuel Costs",
        "Freight & Delivery Fees",
        "Dumping Fees & Full Job site Cleanup"
      ]
    },
    powerwash: {
      name: "POWER WASHING AND SEALING",
      labels: [
        "Commercial Acrylic Two-part Water-Based Sealer Material, Application and Labor",
        "Pure Chlorine, Chemical Costs, Application and Labor",
        "Fine Mason Sand Sweep and Wash Application and Labor",
        "Foreman / Crew Leader Labor Costs / Job Site Clean Up",
        "Fuel Costs",
        "Freight & Delivery Fees",
        "Administrative Costs"
      ]
    }
  };
  var DEPOSIT_TEXT = {
    "403030-permit": [
      "First Deposit of 40% (Due after permit is issued to order material)",
      "Second deposit of 30% (Due on the day on-site work begins / demo)",
      "Final payment of 30% (Due at the completion of the project)"
    ],
    "403030-nopermit": [
      "First Deposit of 40% (Due after approvals to Order Material)",
      "Second deposit of 30% (Due on the day on-site work begins / demo / ground prep)",
      "Final payment of 30% (Due on the day at the completion of the project)"
    ],
    "5050-permit": [
      "First Deposit of 50% (Due after permit is issued to order material)",
      "Final payment of 50% (Due at the completion of the project)"
    ],
    "5050-nopermit": [
      "First Deposit of 50% (Due order material, get client on schedule)",
      "Final payment of 50% (Due at the completion of the project)"
    ]
  };
  // Master PDF page numbers (1-based).
  var PAGE_NAMES = {
    1: "Proposal", 2: "Cost Breakdown", 3: "Deposit Schedule",
    4: "Repair", 5: "Pressure Washing & Sealing", 6: "Patio / Walkway Installation",
    7: "Pool Deck Installation", 8: "Driveway Installation", 9: "Expansion",
    10: "Travertine / Marble", 11: "Paver Styles (Tremron)",
    12: "Why Seal", 13: "Our Work in the Area", 14: "Why Choose Us", 15: "Gallery",
    16: "Terms & Conditions (1)", 17: "Terms & Conditions (2)"
  };

  function toNumber(v) {
    if (typeof v === "number") return isFinite(v) ? v : 0;
    var n = parseFloat(String(v == null ? "" : v).replace(/[^0-9.\-]/g, ""));
    return isFinite(n) ? n : 0;
  }
  function cents(v) { return Math.round(toNumber(v) * 100); }
  function splitCents(totalCents, pcts) {
    var parts = pcts.map(function (p) { return Math.round(totalCents * p); });
    var sum = parts.reduce(function (a, b) { return a + b; }, 0);
    parts[0] += totalCents - sum; // leftover cent(s) on line 1
    return parts;
  }
  function money(c) {
    var n = c / 100;
    return "$ " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /* -------- rules: which pages, which tables -------- */
  // Install: the master page for each project area. Patio and walkway share master page 6.
  var AREA_PAGES = { "driveway": 8, "pool deck": 7, "patio": 6, "walkway": 6 };
  // Accepts the new areas array, or the old single-string area from estimates saved before v1.8.
  function areasOf(est) {
    est = est || {};
    var raw = Array.isArray(est.areas) ? est.areas : (est.area ? [est.area] : []);
    var out = [];
    raw.forEach(function (a) {
      var k = String(a || "").trim().toLowerCase();
      if (AREA_PAGES[k] && out.indexOf(k) < 0) out.push(k);
    });
    return out;
  }
  /* -------- project images page (v1.12) -------- */
  var MAX_PHOTOS = 4;
  // Content area of the photos page, in the same "top" coordinates the tables use (PAGE_H - top). The template pages have a
  // MediaBox that starts 7.92 pt up, so these sit 7.92 pt lower on the printed page: the template title bar ends at
  // top = 102.6 and the tables start at top = 132. The images use the tables' left/right edges and top, and stop at
  // top = 744, which leaves a 40 pt bottom margin on the printed page.
  var PHOTO_AREA = { x: 40, top: 132, w: 532, h: 612 };
  var PHOTO_GAP = 16;
  // Accepts [{ w, h, blob | bytes | data }]; anything without a usable size or data is ignored.
  function photosOf(est) {
    var raw = est && Array.isArray(est.photos) ? est.photos : [];
    return raw.filter(function (ph) {
      return ph && ph.w > 0 && ph.h > 0 && (ph.blob || ph.bytes || (typeof ph.data === "string" && ph.data));
    }).slice(0, MAX_PHOTOS);
  }
  // dims: [{ w, h }] -> [{ x, top, w, h }] in points. Each image keeps its aspect ratio and fits inside its cell.
  // The AR export is a portrait image (3:4), so:
  //   1 image   one large cell: the whole content area, image centred.
  //   2 images  side by side, two equal cells.
  //   3 images  2 x 2 grid; the third image is centred on the second row.
  //   4 images  2 x 2 grid.
  // Odd shapes (an old wide image, a square) are simply fitted inside their cell. Rows are stacked with an even gap
  // and the whole block is centred vertically in the content area.
  function layoutPhotos(dims, area) {
    area = area || PHOTO_AREA;
    var n = dims.length; if (!n) return [];
    var rowsIdx = n === 1 ? [[0]] : n === 2 ? [[0, 1]] : n === 3 ? [[0, 1], [2]] : [[0, 1], [2, 3]];
    var R = rowsIdx.length, g = PHOTO_GAP;
    var cellW = n === 1 ? area.w : (area.w - g) / 2;
    var cellH = (area.h - (R - 1) * g) / R;
    var fit = dims.map(function (d) {
      var k = Math.min(cellW / d.w, cellH / d.h);
      return { w: d.w * k, h: d.h * k };
    });
    var rowH = rowsIdx.map(function (r) { return Math.max.apply(null, r.map(function (i) { return fit[i].h; })); });
    var total = rowH.reduce(function (a, h) { return a + h; }, 0) + (R - 1) * g;
    var y = area.top + Math.max((area.h - total) / 2, 0), out = new Array(n);
    rowsIdx.forEach(function (r, ri) {
      r.forEach(function (i, ci) {
        var f = fit[i], cx;
        if (n === 1 || r.length === 1) cx = area.x + area.w / 2;                       // alone on its row: centred on the page
        else cx = area.x + ci * (cellW + g) + cellW / 2;
        out[i] = { x: cx - f.w / 2, top: y + (rowH[ri] - f.h) / 2, w: f.w, h: f.h };
      });
      y += rowH[ri] + g;
    });
    return out;
  }
  async function photoBytes(ph) {
    if (ph.bytes) return ph.bytes instanceof Uint8Array ? ph.bytes : new Uint8Array(ph.bytes);
    if (ph.blob) return new Uint8Array(await ph.blob.arrayBuffer());
    var b64 = String(ph.data).replace(/^data:[^,]*,/, "");
    var bin = atob(b64), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }
  /* Title of the photos page. Same font, size, colour and centring as the template's bar titles:
     Montserrat Bold 9.4 pt, white, centred on the page, baseline 101.14 pt from the top of the page. */
  var PHOTOS_TITLE = "PROJECT PHOTOS & OVERLAYS";
  var TITLE_SIZE = 9.4, TITLE_BASELINE_TOP = 101.14;
  // Removes the template title text (and its trailing space) from the copied page, so the text layer no longer
  // holds "PROJECT COST BREAKDOWN". If the page's content is not the expected single stream, fall back to painting
  // over the old title with the bar colour. Returns true when the text was removed.
  function removeTemplateTitle(doc, page, PDFLib) {
    try {
      var contents = page.node.Contents();
      if (!contents || contents instanceof PDFLib.PDFArray) return false;
      var ref = page.node.get(PDFLib.PDFName.of("Contents"));
      var stream = doc.context.lookup(ref);
      var text = Buffer_latin1(PDFLib.decodePDFRawStream(stream).decode());
      var re = /BT\s*\/F5 [\d.]+ Tf[\s\S]*?ET/g;
      var found = text.match(re) || [];
      if (found.length !== 2 || (text.match(/\/F5/g) || []).length !== 2) return false;
      var out = text.replace(re, "");
      var bytes = new Uint8Array(out.length);
      for (var i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff;
      doc.context.assign(ref, doc.context.flateStream(bytes));
      return true;
    } catch (e) { return false; }
  }
  function Buffer_latin1(u8) {
    var s = "";
    for (var i = 0; i < u8.length; i += 0x4000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x4000));
    return s;
  }
  async function titlePhotosBar(doc, page, PDFLib) {
    if (!removeTemplateTitle(doc, page, PDFLib)) {
      page.drawRectangle({ x: 180, y: PAGE_H - 102, width: 252, height: 22, color: PDFLib.rgb(84 / 255, 84 / 255, 84 / 255) });
    }
    var font;
    try {
      font = await doc.embedFont(await fetchBytes(ASSET.montserratBold), { subset: true });
    } catch (e) {
      font = await doc.embedFont(await fetchBytes(ASSET.bold), { subset: true });   // Liberation Sans Bold if Montserrat cannot load
    }
    var w = font.widthOfTextAtSize(PHOTOS_TITLE, TITLE_SIZE);
    page.drawText(PHOTOS_TITLE, { x: (612 - w) / 2, y: page.getMediaBox().y + page.getMediaBox().height - TITLE_BASELINE_TOP, size: TITLE_SIZE, font: font, color: PDFLib.rgb(1, 1, 1) });
  }

  async function drawPhotosPage(doc, page, photos, PDFLib) {
    // Replace the duplicated page's "PROJECT COST BREAKDOWN" title with this page's own title.
    await titlePhotosBar(doc, page, PDFLib);
    var rects = layoutPhotos(photos.map(function (ph) { return { w: ph.w, h: ph.h }; }));
    for (var i = 0; i < photos.length; i++) {
      var bytes = await photoBytes(photos[i]);
      var isJpg = bytes[0] === 0xFF && bytes[1] === 0xD8;
      var img = isJpg ? await doc.embedJpg(bytes) : await doc.embedPng(bytes);
      var r = rects[i];
      page.drawImage(img, { x: r.x, y: PAGE_H - r.top - r.h, width: r.w, height: r.h });
      page.drawRectangle({ x: r.x, y: PAGE_H - r.top - r.h, width: r.w, height: r.h, borderColor: PDFLib.rgb(186 / 255, 186 / 255, 186 / 255), borderWidth: 0.6 });
    }
    return rects;
  }

  function plan(est) {
    var errors = [], warnings = [];
    var totalC = cents(est.total);
    var feeC = est.permit === "yes" ? cents(est.permitFee) : 0;
    if (feeC < 0) feeC = 0;
    var hasPermit = feeC > 0;
    var job = est.job || "", material = est.material || "", quoted = est.quoted || "";

    if (!(totalC > 0)) errors.push("total");
    if (!job) errors.push("job");
    var areas = areasOf(est);
    if ((job === "install") && !areas.length) errors.push("area");
    if (hasPermit && feeC >= totalC) errors.push("feeTooBig");
    if (est.permit === "yes" && !hasPermit) warnings.push("permitNoFee");

    // Page 2 cost tab
    var tabKey = job === "powerwash" ? "powerwash" : job === "repair" ? "repair" : (hasPermit ? "installPermit" : "installNoPermit");
    var tab = COST_TABS[tabKey];
    var amounts = splitCents(Math.max(totalC, 0), PCTS);
    var costRows = tab.labels.map(function (label, i) { return { label: label, cents: amounts[i] }; });

    // Page 3 deposit schedule
    var stone = material === "travertine" || material === "marble";
    var fifty = totalC <= 1000000 || stone;
    var depKey = (fifty ? "5050" : "403030") + "-" + (hasPermit ? "permit" : "nopermit");
    var base = hasPermit ? totalC - feeC : totalC;
    var depAmts = splitCents(Math.max(base, 0), fifty ? [0.5, 0.5] : [0.4, 0.3, 0.3]);
    var depositRows = [{ label: "Project Total", cents: totalC, kind: "shade" }];
    if (hasPermit) {
      depositRows.push({ label: "Permit Fee (Due to commence permit work)", cents: feeC });
      depositRows.push({ label: "Remaining Project Total", cents: base, kind: "shade" });
    }
    DEPOSIT_TEXT[depKey].forEach(function (label, i) { depositRows.push({ label: label, cents: depAmts[i] }); });

    // Page 4 variant
    // Page 4 slot: one master page, or several install material pages in the order the areas were checked.
    var p4s = [];
    if (job === "repair") p4s = [4];
    else if (job === "powerwash") p4s = [5];
    else if (job === "expand") p4s = [9];
    else if (job === "install") {
      areas.forEach(function (a) {
        var pg = AREA_PAGES[a];
        if (pg && p4s.indexOf(pg) < 0) p4s.push(pg);
      });
    }
    var p4 = p4s.length ? p4s[0] : null;
    // Page 4.5 (brand rule; never for repair or power wash)
    var p45 = null;
    if (job !== "repair" && job !== "powerwash") {
      if (quoted === "tremron") p45 = 11;
      else if (quoted === "atlantic") p45 = 10;
    }
    // v1.12: with project images, master page 2 (the blank template page) is used twice:
    // a new page 2 for the images, then the cost breakdown on page 3, the deposit schedule on page 4.
    var photoN = photosOf(est).length;
    var lead = photoN ? [1, 2, 2, 3] : [1, 2, 3];
    var full = lead.slice();
    p4s.forEach(function (n) { full.push(n); });
    if (p45) full.push(p45);
    full = full.concat([12, 13, 14, 15, 16, 17]);

    return {
      ok: errors.length === 0, errors: errors, warnings: warnings,
      totalCents: totalC, feeCents: feeC, hasPermit: hasPermit,
      costTab: tabKey, costTabName: tab.name, costRows: costRows,
      depositKey: depKey, fifty: fifty, stone: stone, depositRows: depositRows,
      page4: p4, page4s: p4s, areas: areas, page45: p45, fullPages: full, partialPages: lead.slice(),
      photoCount: photoN, hasPhotos: photoN > 0, costIndex: photoN ? 2 : 1
    };
  }

  function fileBase(est, partial) {
    var clean = function (s) { return String(s || "").replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim(); };
    var parts = ["Artistry Pavers Proposal"];
    if (clean(est.client)) parts.push(clean(est.client));
    if (clean(est.street)) parts.push(clean(est.street));
    return parts.join(" - ") + (partial ? " (Estimate)" : "");
  }

  /* -------- assets -------- */
  var cache = {};
  function fetchBytes(url) {
    if (!cache[url]) {
      cache[url] = fetch(url).then(function (r) {
        if (!r.ok) throw new Error("Could not load " + url);
        return r.arrayBuffer();
      }).catch(function (e) { delete cache[url]; throw e; });
    }
    return cache[url];
  }
  var ASSET = {
    master: "./assets/master.pdf",
    regular: "./assets/fonts/LiberationSans-Regular.ttf",
    bold: "./assets/fonts/LiberationSans-Bold.ttf",
    montserratBold: "./assets/fonts/Montserrat-Bold.ttf"
  };
  function preload() {
    return Promise.all([fetchBytes(ASSET.master), fetchBytes(ASSET.regular), fetchBytes(ASSET.bold)]);
  }

  /* -------- text helpers -------- */
  function sanitize(text, font) {
    var set = null;
    try { set = new Set(font.getCharacterSet()); } catch (e) {}
    var map = { "\u2018": "'", "\u2019": "'", "\u201C": '"', "\u201D": '"', "\u2013": "-", "\u2014": "-", "\u2022": "\u2022", "\u00A0": " ", "\t": "    " };
    var out = "";
    for (var ch of String(text || "").replace(/\r\n?/g, "\n")) {
      var cp = ch.codePointAt(0);
      if (ch === "\n") { out += ch; continue; }
      if (set && !set.has(cp)) {
        if (map[ch] != null && map[ch] !== ch) { out += map[ch]; continue; }
        if (cp >= 0xFE00 && cp <= 0xFE0F) continue;      // variation selectors
        if (cp > 0xFFFF || (cp >= 0x2600 && cp <= 0x27BF)) continue; // emoji / symbols
        out += "?";
        continue;
      }
      out += ch;
    }
    return out;
  }
  function wrapParagraph(par, font, size, width) {
    var words = par.split(/ +/), lines = [], line = "";
    function w(s) { return font.widthOfTextAtSize(s, size); }
    words.forEach(function (word) {
      if (word === "") return;
      var test = line ? line + " " + word : word;
      if (w(test) <= width) { line = test; return; }
      if (line) lines.push(line);
      // break very long words
      while (w(word) > width) {
        var i = word.length;
        while (i > 1 && w(word.slice(0, i)) > width) i--;
        lines.push(word.slice(0, i));
        word = word.slice(i);
      }
      line = word;
    });
    lines.push(line);
    return lines;
  }
  function layoutText(text, font, size, width, lineFactor) {
    var paras = text.split("\n");
    var items = []; // {type:'line', text} | {type:'gap'}
    var pendingGap = false;
    paras.forEach(function (p) {
      var trimmed = p.replace(/\s+$/, "");
      if (!trimmed.trim()) { if (items.length) pendingGap = true; return; }
      if (pendingGap) { items.push({ type: "gap" }); pendingGap = false; }
      wrapParagraph(trimmed, font, size, width).forEach(function (l) { items.push({ type: "line", text: l }); });
    });
    var lh = size * lineFactor, gap = size * 0.55, h = 0;
    items.forEach(function (it) { h += it.type === "gap" ? gap : lh; });
    return { items: items, height: h, lineHeight: lh, gap: gap };
  }

  /* -------- drawing -------- */
  var BOX1 = { x: 16, top: 136, right: 596, bottom: 646 };

  function drawDescription(page, font, text, PDFLib) {
    var clean = sanitize(text, font);
    var width = BOX1.right - BOX1.x, height = BOX1.bottom - BOX1.top;
    var size = 11, lay = null, fits = false;
    for (; size >= 6; size -= 0.25) {
      lay = layoutText(clean, font, size, width, 1.3);
      if (lay.height <= height) { fits = true; break; }
    }
    if (!fits) { size = 6; lay = layoutText(clean, font, size, width, 1.3); }
    var y = BOX1.top + size * 0.93; // first baseline
    var drawn = 0;
    var ink = PDFLib.rgb(0, 0, 0);
    for (var i = 0; i < lay.items.length; i++) {
      var it = lay.items[i];
      if (it.type === "gap") { y += lay.gap; continue; }
      if (y > BOX1.bottom) break;
      page.drawText(it.text, { x: BOX1.x, y: PAGE_H - y, size: size, font: font, color: ink });
      drawn++;
      y += lay.lineHeight;
    }
    var totalLines = lay.items.filter(function (x) { return x.type === "line"; }).length;
    return { size: size, fits: fits, lines: totalLines, drawnLines: drawn };
  }

  function drawTable(page, fonts, opts, PDFLib) {
    var rgb = PDFLib.rgb;
    var C = {
      ink: rgb(45 / 255, 45 / 255, 45 / 255), text: rgb(28 / 255, 28 / 255, 28 / 255),
      head: rgb(238 / 255, 238 / 255, 238 / 255), border: rgb(186 / 255, 186 / 255, 186 / 255),
      shade: rgb(245 / 255, 245 / 255, 245 / 255), white: rgb(1, 1, 1)
    };
    var x = 40, W = 532, descW = 404, priceW = W - descW, pad = 9;
    var top = opts.top;
    function rect(t, h, xx, ww, fill) {
      page.drawRectangle({ x: xx, y: PAGE_H - t - h, width: ww, height: h, color: fill, borderColor: C.border, borderWidth: 0.6 });
    }
    function text(s, t, h, size, font, color, alignRight, maxW, xx, ww) {
      var sz = size;
      while (sz > 6 && font.widthOfTextAtSize(s, sz) > maxW) sz -= 0.25;
      var tw = font.widthOfTextAtSize(s, sz);
      var tx = alignRight ? xx + ww - pad - tw : xx + pad;
      var baseline = t + h / 2 + sz * 0.35;
      page.drawText(s, { x: tx, y: PAGE_H - baseline, size: sz, font: font, color: color });
    }
    // title bar
    var th = 24;
    page.drawRectangle({ x: x, y: PAGE_H - top - th, width: W, height: th, color: C.ink });
    text(opts.title, top, th, 12, fonts.bold, C.white, false, W - 2 * pad, x, W);
    top += th;
    // header
    var hh = 22;
    rect(top, hh, x, descW, C.head); rect(top, hh, x + descW, priceW, C.head);
    text(opts.head[0], top, hh, 10, fonts.bold, C.text, false, descW - 2 * pad, x, descW);
    text(opts.head[1], top, hh, 10, fonts.bold, C.text, true, priceW - 2 * pad, x + descW, priceW);
    top += hh;
    var rh = 27;
    opts.rows.forEach(function (r) {
      if (r.kind === "spacer") { rect(top, 13, x, W, C.white); top += 13; return; }
      var shade = r.kind === "shade" || r.kind === "total";
      var fill = shade ? C.shade : C.white;
      var f = shade ? fonts.bold : fonts.regular;
      var size = r.kind === "total" ? 10.5 : 9.5;
      rect(top, rh, x, descW, fill); rect(top, rh, x + descW, priceW, fill);
      text(r.label, top, rh, size, f, C.text, false, descW - 2 * pad, x, descW);
      text(money(r.cents), top, rh, size, f, C.text, true, priceW - 2 * pad, x + descW, priceW);
      top += rh;
    });
    return top;
  }

  async function buildPdf(est, options) {
    var PDFLib = global.PDFLib, fontkit = global.fontkit;
    var partial = !!(options && options.partial);
    var p = plan(est);
    if (!p.ok) { var e = new Error("invalid"); e.plan = p; throw e; }
    var bytes = await Promise.all([fetchBytes(ASSET.master), fetchBytes(ASSET.regular), fetchBytes(ASSET.bold)]);
    var src = await PDFLib.PDFDocument.load(bytes[0]);
    var doc = await PDFLib.PDFDocument.create();
    doc.registerFontkit(fontkit);
    var fonts = {
      regular: await doc.embedFont(bytes[1], { subset: true }),
      bold: await doc.embedFont(bytes[2], { subset: true })
    };
    var order = partial ? p.partialPages : p.fullPages;
    var pages = await doc.copyPages(src, order.map(function (n) { return n - 1; }));
    pages.forEach(function (pg) { doc.addPage(pg); });

    var desc = drawDescription(pages[0], fonts.regular, est.desc || "", PDFLib);
    var costRows = p.costRows.map(function (r) { return { label: r.label, cents: r.cents }; });
    costRows.push({ kind: "spacer" });
    costRows.push({ label: "TOTAL PROJECT COST", cents: p.totalCents, kind: "total" });
    var ci = p.costIndex;
    var photos = photosOf(est);
    if (p.hasPhotos) await drawPhotosPage(doc, pages[1], photos, PDFLib);
    drawTable(pages[ci], fonts, { top: 132, title: "COST ESTIMATE", head: ["Description:", "Price:"], rows: costRows }, PDFLib);
    drawTable(pages[ci + 1], fonts, { top: 132, title: "DEPOSIT SCHEDULE", head: ["Description:", "Amount:"], rows: p.depositRows }, PDFLib);

    var title = fileBase(est, partial);
    doc.setTitle(title);
    doc.setAuthor("Artistry Pavers LLC");
    doc.setCreator("Artistry Estimates");
    doc.setProducer("Artistry Estimates");
    var out = await doc.save({ useObjectStreams: true });
    return { bytes: out, plan: p, pages: order, desc: desc, name: title };
  }

  /* -------- JPEG (pdf.js) -------- */
  var pdfjsPromise = null;
  function loadPdfjs() {
    if (!pdfjsPromise) {
      pdfjsPromise = import("./vendor/pdf.min.mjs").then(function (lib) {
        lib.GlobalWorkerOptions.workerSrc = new URL("./vendor/pdf.worker.min.mjs", document.baseURI).href;
        return lib;
      }).catch(function (e) { pdfjsPromise = null; throw e; });
    }
    return pdfjsPromise;
  }
  async function renderCanvases(pdfBytes, scale) {
    var lib = await loadPdfjs();
    var task = lib.getDocument({ data: pdfBytes.slice(0), isEvalSupported: false });
    var pdf = await task.promise;
    var canvases = [];
    for (var i = 1; i <= pdf.numPages; i++) {
      var page = await pdf.getPage(i);
      var vp = page.getViewport({ scale: scale || 2 });
      var c = document.createElement("canvas");
      c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      canvases.push(c);
      page.cleanup();
    }
    pdf.destroy();
    return canvases;
  }
  function canvasToBlob(c, q) {
    return new Promise(function (res, rej) {
      c.toBlob(function (b) { b ? res(b) : rej(new Error("toBlob failed")); }, "image/jpeg", q || 0.85);
    });
  }
  async function buildJpegs(est, options) {
    var partial = !!(options && options.partial);
    var built = await buildPdf(est, { partial: partial });
    var canvases = await renderCanvases(built.bytes, 2);
    var base = fileBase(est, partial);
    if (partial) {
      var W = canvases[0].width, H = canvases.reduce(function (a, c) { return a + c.height; }, 0);
      var tall = document.createElement("canvas");
      tall.width = W; tall.height = H;
      var ctx = tall.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
      var y = 0;
      canvases.forEach(function (c) { ctx.drawImage(c, 0, y); y += c.height; });
      var blob = await canvasToBlob(tall, 0.85);
      return { files: [{ name: base + ".jpg", blob: blob }], plan: built.plan, desc: built.desc };
    }
    var files = [];
    for (var i = 0; i < canvases.length; i++) {
      files.push({ name: base + " - Page " + (i + 1) + ".jpg", blob: await canvasToBlob(canvases[i], 0.85) });
    }
    return { files: files, plan: built.plan, desc: built.desc };
  }

  global.AEProposal = {
    plan: plan, areasOf: areasOf, buildPdf: buildPdf, buildJpegs: buildJpegs, renderCanvases: renderCanvases,
    fileBase: fileBase, money: money, cents: cents, toNumber: toNumber, preload: preload,
    PAGE_NAMES: PAGE_NAMES, COST_TABS: COST_TABS,
    supportsPhotos: true, MAX_PHOTOS: MAX_PHOTOS, photosOf: photosOf, layoutPhotos: layoutPhotos, PHOTO_AREA: PHOTO_AREA
  };
})(window);
