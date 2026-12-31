(function () {
  'use strict';

  var SETTINGS_KEY = 'wc_settings';
  var DB_NAME = 'watchcollection';
  var STORE = 'watches';
  var MAX_PHOTOS = 6;
  var MAX_SEL = 4;
  var CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF', 'JPY', 'RSD', 'CZK', 'PLN'];
  // How many EUR one unit of the currency is worth (approximate, editable in Settings).
  var DEFAULT_RATES = { EUR: 1, USD: 0.95, GBP: 1.19, CHF: 1.07, JPY: 0.0061, RSD: 0.0085, CZK: 0.041, PLN: 0.235 };

  // Search links. {q} is replaced with the search text. g = group: sold / used / new.
  var SITES = [
    { id: 'ebayde-sold', name: 'eBay.de sold', g: 'sold', u: 'https://www.ebay.de/sch/i.html?_nkw={q}&LH_Sold=1&LH_Complete=1&_sop=13' },
    { id: 'ebaycom-sold', name: 'eBay.com sold', g: 'sold', u: 'https://www.ebay.com/sch/i.html?_nkw={q}&LH_Sold=1&LH_Complete=1&_sop=13' },
    { id: 'ebayuk-sold', name: 'eBay.co.uk sold', g: 'sold', u: 'https://www.ebay.co.uk/sch/i.html?_nkw={q}&LH_Sold=1&LH_Complete=1&_sop=13' },
    { id: 'ebayde', name: 'eBay.de', g: 'used', u: 'https://www.ebay.de/sch/i.html?_nkw={q}&_sop=15' },
    { id: 'ebaycom', name: 'eBay.com', g: 'used', u: 'https://www.ebay.com/sch/i.html?_nkw={q}&_sop=15' },
    { id: 'ebayuk', name: 'eBay.co.uk', g: 'used', u: 'https://www.ebay.co.uk/sch/i.html?_nkw={q}&_sop=15' },
    { id: 'chrono24', name: 'Chrono24', g: 'used', u: 'https://www.chrono24.com/search/index.htm?dosearch=true&query={q}&sortorder=1' },
    { id: 'catawiki', name: 'Catawiki', g: 'used', u: 'https://www.catawiki.com/en/s?q={q}' },
    { id: 'vinted', name: 'Vinted', g: 'used', u: 'https://www.vinted.de/catalog?search_text={q}&order=price_low_to_high' },
    { id: 'kleinanz', name: 'Kleinanzeigen', g: 'used', u: 'https://www.kleinanzeigen.de/s-suchanfrage.html?keywords={q}' },
    { id: 'yahoojp', name: 'Yahoo Auctions JP', g: 'used', u: 'https://auctions.yahoo.co.jp/search/search?p={q}' },
    { id: 'mercari', name: 'Mercari JP', g: 'used', u: 'https://jp.mercari.com/search?keyword={q}' },
    { id: 'rakuma', name: 'Rakuma JP', g: 'used', u: 'https://fril.jp/s?query={q}' },
    { id: 'bazos', name: 'Bazos SK', g: 'used', u: 'https://www.bazos.sk/search.php?hledat={q}' },
    { id: 'kp', name: 'KupujemProdajem', g: 'used', u: 'https://www.kupujemprodajem.com/pretraga?keywords={q}' },
    { id: 'amazonde', name: 'Amazon.de', g: 'new', u: 'https://www.amazon.de/s?k={q}' },
    { id: 'gshop', name: 'Google Shopping', g: 'new', u: 'https://www.google.com/search?tbm=shop&q={q}' },
    { id: 'google', name: 'Google', g: 'new', u: 'https://www.google.com/search?q={q}' }
  ];
  var GROUPS = ['sold', 'used', 'new'];

  // t = input type, l = which list shows it, o = options (select), u = unit, money = shown in main currency
  var FIELDS = [
    { k: 'brand', t: 'text', l: 'both' },
    { k: 'model', t: 'text', l: 'both' },
    { k: 'ref', t: 'text', l: 'both' },
    { k: 'caliber', t: 'text', l: 'both' },
    { k: 'movement', t: 'select', o: ['quartz', 'automatic', 'manual', 'other'], l: 'both' },
    { k: 'year', t: 'text', l: 'both' },
    { k: 'diameter', t: 'number', u: 'mm', l: 'both' },
    { k: 'thickness', t: 'number', u: 'mm', l: 'both' },
    { k: 'lug', t: 'number', u: 'mm', l: 'both' },
    { k: 'wr', t: 'number', u: 'm', l: 'both' },
    { k: 'material', t: 'text', l: 'both' },
    { k: 'condition', t: 'select', o: ['new', 'mint', 'good', 'fair', 'project'], l: 'both' },
    { k: 'service', t: 'text', l: 'own' },
    { k: 'bought', t: 'date', l: 'own' },
    { k: 'paid', t: 'number', money: 1, l: 'own' },
    { k: 'value', t: 'number', money: 1, l: 'own' },
    { k: 'target', t: 'number', money: 1, l: 'wish' }
  ];

  var TABS = [['own', 'own', 'tab_own'], ['wish', 'wish', 'tab_wish'], ['stats', 'stats', 'tab_stats'], ['settings', 'settings', 'tab_settings']];

  // Thin line icons (static, trusted markup).
  var ICONS = {"own":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"5.5\"/><path d=\"M9.5 6.5l.6-3.5h3.8l.6 3.5M9.5 17.5l.6 3.5h3.8l.6-3.5M12 9.5V12l1.8 1.2\"/></svg>","wish":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 4h12l3.5 5L12 20.5 2.5 9z\"/><path d=\"M2.5 9h19M9 4l3 5 3-5M12 9v11.5\"/></svg>","stats":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 20V11M12 20V4M19 20v-6\"/></svg>","settings":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 7h10M18 7h2M4 17h2M10 17h10\"/><circle cx=\"16\" cy=\"7\" r=\"2\"/><circle cx=\"8\" cy=\"17\" r=\"2\"/></svg>"};
  ICONS.rows = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
  ICONS.grid = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></svg>';
  function ico(name, cls) {
    var s = document.createElement('span');
    s.className = cls || 'ic';
    s.innerHTML = ICONS[name] || '';
    return s;
  }

  var S;
  var db = null;
  var watches = [];
  var state = { tab: 'own', q: '', sort: 'new', sel: [] };
  var cmpBtn = null;
  var deferredInstall = null;

  // ---------- helpers ----------
  function $(s) { return document.querySelector(s); }

  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') e.className = v;
        else if (k === 'text') e.textContent = v;
        else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, v === true ? '' : v);
      });
    }
    (Array.isArray(kids) ? kids : kids === null || kids === undefined ? [] : [kids]).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return e;
  }

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function num(v) { var n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; }
  function safeUrl(u) { u = (u || '').trim(); return /^https?:\/\//i.test(u) ? u : ''; }

  function fmt(n, cur) {
    if (n === null || n === undefined || isNaN(n)) return '-';
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: cur || S.cur, maximumFractionDigits: 0 }).format(n);
    } catch (e) { return Math.round(n) + ' ' + (cur || S.cur); }
  }

  function toBase(amount, cur) {
    var r = S.rates[cur] || 1;
    var b = S.rates[S.cur] || 1;
    return amount * r / b;
  }

  function titleOf(w) {
    var s = ((w.brand || '') + ' ' + (w.model || '')).trim();
    return s || w.ref || t('untitled');
  }
  function mainPhoto(w) {
    return w.photos && w.photos.length ? w.photos[Math.min(w.main || 0, w.photos.length - 1)] : null;
  }
  function defaultQuery(w) { return ((w.brand || '') + ' ' + (w.ref || w.model || '')).trim(); }
  function buildUrl(site, q) { return site.u.replace('{q}', encodeURIComponent(q)); }
  function enabledSites() { return SITES.filter(function (s) { return !S.off[s.id]; }); }
  function thumbOf(w) {
    var ph = w.photos || [];
    if (!ph.length) return null;
    var i = Math.min(w.main || 0, ph.length - 1);
    return (w.thumbs && w.thumbs[i]) || ph[i];
  }

  function byId(id) { for (var i = 0; i < watches.length; i++) if (watches[i].id === id) return watches[i]; return null; }

  var toastTimer;
  function toast(m) {
    var e = $('#toast');
    e.textContent = m;
    e.className = 'show';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { e.className = ''; }, 2800);
  }

  function showVal(f, v) {
    if (f.t === 'select') return t('o_' + v);
    if (f.money) return fmt(v);
    if (f.u) return v + ' ' + f.u;
    return String(v);
  }

  // ---------- settings ----------
  function loadSettings() {
    var s = {};
    try { s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') || {}; } catch (e) { s = {}; }
    s.lang = s.lang || 'auto';
    s.view = s.view === 'list' ? 'list' : 'cards';
    s.theme = s.theme || 'auto';
    s.cur = s.cur || 'EUR';
    s.rates = Object.assign({}, DEFAULT_RATES, s.rates || {});
    s.off = s.off || {};
    return s;
  }
  function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
  function applyTheme() {
    if (S.theme === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', S.theme);
  }

  // ---------- database (IndexedDB) ----------
  function openDB() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE, { keyPath: 'id' }); };
      r.onsuccess = function () { db = r.result; res(); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function store(mode) { return db.transaction(STORE, mode).objectStore(STORE); }
  function reqP(r) {
    return new Promise(function (res, rej) {
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function put(w) { w.updated = Date.now(); return reqP(store('readwrite').put(w)); }
  function del(id) { return reqP(store('readwrite').delete(id)); }
  function loadAll() { return reqP(store('readonly').getAll()).then(function (a) { watches = a; }); }

  // ---------- dialog ----------
  function showDlg(nodes) {
    var d = $('#dlg');
    d.textContent = '';
    d.appendChild(h('div', { class: 'dc' }, nodes));
    if (!d.open) d.showModal();
    d.scrollTop = 0;
  }
  function closeDlg() { var d = $('#dlg'); if (d.open) d.close(); }

  // ---------- small UI pieces ----------
  function box(label, value) { return h('div', { class: 'box' }, [h('small', { text: label }), h('b', { text: value })]); }

  function spark(v) {
    var W = 300, H = 50, ns = 'http://www.w3.org/2000/svg';
    var min = Math.min.apply(null, v), max = Math.max.apply(null, v), rng = max - min || 1;
    var pts = v.map(function (x, i) {
      return (i * W / (v.length - 1)).toFixed(1) + ',' + (H - 4 - (x - min) / rng * (H - 8)).toFixed(1);
    }).join(' ');
    var s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    s.setAttribute('class', 'spark');
    var p = document.createElementNS(ns, 'polyline');
    p.setAttribute('points', pts);
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', 'currentColor');
    p.setAttribute('stroke-width', '2');
    s.appendChild(p);
    return s;
  }

  function bars(title, pairs) {
    var wrap = h('div', { class: 'bars' }, [h('h3', { text: title })]);
    var max = pairs.length ? pairs[0][1] : 1;
    pairs.forEach(function (p) {
      wrap.appendChild(h('div', { class: 'r' }, [
        h('span', { text: p[0] }),
        h('div', { class: 't' }, h('i', { style: 'width:' + Math.round(p[1] / max * 100) + '%' })),
        h('b', { text: String(p[1]) })
      ]));
    });
    return wrap;
  }

  function countBy(list, fn) {
    var m = {};
    list.forEach(function (w) { var k = fn(w); m[k] = (m[k] || 0) + 1; });
    return Object.keys(m).map(function (k) { return [k, m[k]]; })
      .sort(function (a, b) { return b[1] - a[1]; }).slice(0, 8);
  }

  function priceInfo(w) {
    var ps = w.prices || [];
    if (!ps.length) return { count: 0 };
    var v = ps.map(function (p) { return toBase(p.amount, p.cur); });
    var sum = v.reduce(function (a, b) { return a + b; }, 0);
    return { count: v.length, low: Math.min.apply(null, v), high: Math.max.apply(null, v), avg: sum / v.length };
  }

  function matches(w, q) {
    var words = (q || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return true;
    var s = (FIELDS.map(function (f) { return w[f.k] === null || w[f.k] === undefined ? '' : w[f.k]; }).join(' ') + ' ' + (w.notes || '')).toLowerCase();
    return words.every(function (x) { return s.indexOf(x) >= 0; });
  }

  // Same price the card shows: own = value, then paid; wishlist = best found price, then target. null = no price.
  function priceOf(w) {
    var n = function (x) { return x !== null && x !== undefined && !isNaN(x) ? x : null; };
    if (w.list === 'own') return n(w.value) !== null ? w.value : n(w.paid);
    var pi = priceInfo(w);
    return pi.count ? pi.low : n(w.target);
  }

  function sorter(k) {
    return function (a, b) {
      if (k === 'brand') return titleOf(a).localeCompare(titleOf(b));
      if (k === 'year') return (parseInt(a.year, 10) || 9999) - (parseInt(b.year, 10) || 9999);
      if (k === 'price_desc' || k === 'price_asc') {
        var pa = priceOf(a), pb = priceOf(b);
        if (pa === null && pb === null) return 0;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return k === 'price_desc' ? pb - pa : pa - pb;
      }
      if (k === 'size') return (b.diameter || 0) - (a.diameter || 0);
      return (b.created || 0) - (a.created || 0);
    };
  }

  function newWatch(list) { return { id: uid(), list: list, created: Date.now(), photos: [], main: 0, prices: [] }; }

  // ---------- photo pipeline ----------
  // Any size in, small JPEGs out: a viewing copy (long edge PHOTO_MAX) and a small icon (long edge THUMB_MAX).
  // Huge JPEG/PNG files are shrunk while they are decoded, so even gigantic pictures do not exhaust memory.
  var PHOTO_MAX = 1600, THUMB_MAX = 480;
  var HUGE_PX = 24e6;          // above this the picture is shrunk during decoding
  var DECODE_MAX_PX = 100e6;   // above this a plain decode is never attempted
  var UNKNOWN_MAX_BYTES = 200e6; // unknown format: refuse files bigger than this

  function canvasOf(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  function fit(w, h, max) {
    var s = Math.min(1, max / Math.max(w, h));
    return [Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s))];
  }

  // Shrinks src (sw x sh) to tw x th and applies the EXIF orientation o (1-8). Halves first so big reductions stay sharp.
  function shrink(src, sw, sh, tw, th, o) {
    if (!sw || !sh) throw new Error('empty');
    var rw = o >= 5 ? th : tw, rh = o >= 5 ? tw : th; // target size in the source's own orientation
    var cur = src, cw = sw, ch = sh;
    while (cw / 2 >= rw && ch / 2 >= rh) {
      var nw = Math.floor(cw / 2), nh = Math.floor(ch / 2);
      var step = canvasOf(nw, nh);
      var sx = step.getContext('2d');
      sx.imageSmoothingQuality = 'high';
      sx.drawImage(cur, 0, 0, nw, nh);
      cur = step; cw = nw; ch = nh;
    }
    var out = canvasOf(tw, th);
    var x = out.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, tw, th);
    x.imageSmoothingQuality = 'high';
    var M = [null, [1, 0, 0, 1, 0, 0], [-1, 0, 0, 1, tw, 0], [-1, 0, 0, -1, tw, th], [1, 0, 0, -1, 0, th],
      [0, 1, 1, 0, 0, 0], [0, 1, -1, 0, tw, 0], [0, -1, -1, 0, tw, th], [0, -1, 1, 0, 0, th]][o] || [1, 0, 0, 1, 0, 0];
    x.setTransform(M[0], M[1], M[2], M[3], M[4], M[5]);
    x.drawImage(cur, 0, 0, rw, rh);
    return out;
  }

  function encodePhoto(src, sw, sh, o) {
    var dw = o >= 5 ? sh : sw, dh = o >= 5 ? sw : sh;
    var f = fit(dw, dh, PHOTO_MAX);
    var full = shrink(src, sw, sh, f[0], f[1], o);
    var t = fit(f[0], f[1], THUMB_MAX);
    var thumb = t[0] === f[0] && t[1] === f[1] ? full : shrink(full, f[0], f[1], t[0], t[1], 1);
    return { full: full.toDataURL('image/jpeg', 0.82), thumb: thumb.toDataURL('image/jpeg', 0.74) };
  }

  function exifOrientation(v, t, end) {
    var le = v.getUint16(t) === 0x4949;
    var g16 = function (p) { return v.getUint16(p, le); };
    if (g16(t + 2) !== 42) return 1;
    var p = t + v.getUint32(t + 4, le);
    var lim = Math.min(end, v.byteLength);
    if (p + 2 > lim) return 1;
    var n = g16(p);
    p += 2;
    for (var k = 0; k < n && p + 12 <= lim; k++, p += 12) if (g16(p) === 0x0112) return g16(p + 8) || 1;
    return 1;
  }

  // Reads size and EXIF orientation from the first bytes of a JPEG; null if this is not a JPEG.
  function jpegInfo(v) {
    var n = v.byteLength, i = 2, o = 1;
    if (n < 4 || v.getUint16(0) !== 0xFFD8) return null;
    while (i + 4 <= n) {
      if (v.getUint8(i) !== 0xFF) { i++; continue; }
      var m = v.getUint8(i + 1);
      if (m === 0xFF) { i++; continue; }
      if (m === 0xD8 || m === 0x01 || (m >= 0xD0 && m <= 0xD7)) { i += 2; continue; }
      var len = v.getUint16(i + 2);
      if (m === 0xE1 && i + 10 <= n && v.getUint32(i + 4) === 0x45786966) o = exifOrientation(v, i + 10, i + 2 + len);
      if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
        return i + 9 <= n ? { w: v.getUint16(i + 7), h: v.getUint16(i + 5), o: o } : null;
      }
      i += 2 + len;
    }
    return null;
  }

  function probe(blob) {
    return blob.slice(0, 1048576).arrayBuffer().then(function (buf) {
      var v = new DataView(buf);
      if (v.byteLength > 24 && v.getUint32(0) === 0x89504E47) return { w: v.getUint32(16), h: v.getUint32(20), o: 1 };
      return jpegInfo(v);
    }).catch(function () { return null; });
  }

  function plainDecode(blob) {
    return new Promise(function (res, rej) {
      var img = new Image();
      var url = URL.createObjectURL(blob);
      img.onload = function () {
        try { res(encodePhoto(img, img.naturalWidth, img.naturalHeight, 1)); } catch (e) { rej(e); } finally { URL.revokeObjectURL(url); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('decode')); };
      img.src = url;
    });
  }

  // blob (File or Blob, any size) -> { full, thumb } as small JPEG data URLs.
  function processImage(blob) {
    return probe(blob).then(function (info) {
      var px = info ? info.w * info.h : 0;
      if (info && px > HUGE_PX && window.createImageBitmap) {
        // the browser applies the EXIF rotation itself, so the target size is that of the rotated picture
        var f = info.o >= 5 ? fit(info.h, info.w, PHOTO_MAX) : fit(info.w, info.h, PHOTO_MAX);
        return createImageBitmap(blob, { imageOrientation: 'from-image', resizeWidth: f[0], resizeHeight: f[1], resizeQuality: 'high' }).then(function (bmp) {
          try { return encodePhoto(bmp, bmp.width, bmp.height, 1); } finally { if (bmp.close) bmp.close(); }
        }).catch(function () {
          if (px > DECODE_MAX_PX) throw new Error('too big');
          return plainDecode(blob);
        });
      }
      if (px > DECODE_MAX_PX || (!info && blob.size > UNKNOWN_MAX_BYTES)) throw new Error('too big');
      return plainDecode(blob);
    });
  }

  // Small icon from an already stored picture (used to rebuild icons after a restore).
  function thumbOnly(dataUrl) {
    return new Promise(function (res, rej) {
      var img = new Image();
      img.onload = function () {
        try {
          var t = fit(img.naturalWidth, img.naturalHeight, THUMB_MAX);
          res(shrink(img, img.naturalWidth, img.naturalHeight, t[0], t[1], 1).toDataURL('image/jpeg', 0.74));
        } catch (e) { rej(e); }
      };
      img.onerror = function () { rej(new Error('img')); };
      img.src = dataUrl;
    });
  }

  // Full-size picture: a second modal dialog, so it also works on top of the detail dialog.
  function openLightbox(src) {
    var d = h('dialog', { class: 'lb' });
    d.appendChild(h('img', { src: src, alt: '' }));
    d.appendChild(h('button', { type: 'button', class: 'lbx', 'aria-label': t('close'), text: '✕' }));
    d.addEventListener('click', function () { d.close(); });
    d.addEventListener('close', function () { d.remove(); });
    document.body.appendChild(d);
    d.showModal();
  }

  // Picture from the internet. Copied onto this device when the site allows it; otherwise kept as a link.
  function loadRemote(url) {
    return fetch(url, { mode: 'cors', referrerPolicy: 'no-referrer' })
      .then(function (r) { if (!r.ok) throw new Error('http'); return r.blob(); })
      .then(function (b) {
        if (b.type && b.type.indexOf('image/') !== 0) throw new Error('type');
        return processImage(b);
      })
      .catch(function () {
        return new Promise(function (res, rej) {
          var im = new Image();
          im.referrerPolicy = 'no-referrer';
          im.onload = function () { res({ full: url, thumb: '' }); };
          im.onerror = function () { rej(new Error('img')); };
          im.src = url;
        });
      });
  }

  // ---------- list view ----------
  function renderList(main) {
    var tab = state.tab;
    var q = h('input', { type: 'search', placeholder: t('search_ph'), value: state.q, class: 'grow' });
    var sort = h('select', {}, ['new', 'brand', 'year', 'price_desc', 'price_asc', 'size'].map(function (s) { return h('option', { value: s, text: t('sort_' + s) }); }));
    sort.value = state.sort;
    var add = h('button', { type: 'button', class: 'btn pri', text: '+ ' + t('add'), onclick: function () { openForm(newWatch(tab), true); } });
    cmpBtn = h('button', { type: 'button', class: 'btn', onclick: openCompare });
    var grid = h('div', { class: 'grid' });
    var viewBtn = h('button', { type: 'button', class: 'btn viewbtn' });
    function drawView() {
      var list = S.view === 'list';
      viewBtn.textContent = '';
      viewBtn.appendChild(ico(list ? 'grid' : 'rows'));
      var tt = t(list ? 'view_cards' : 'view_list');
      viewBtn.title = tt;
      viewBtn.setAttribute('aria-label', tt);
      grid.className = 'grid' + (list ? ' list' : '');
    }
    viewBtn.addEventListener('click', function () { S.view = S.view === 'list' ? 'cards' : 'list'; saveSettings(); drawView(); drawGrid(); });
    main.appendChild(h('div', { class: 'bar' }, [q, sort, add, viewBtn, cmpBtn]));
    main.appendChild(grid);

    function drawGrid() {
      grid.textContent = '';
      var items = watches.filter(function (w) { return w.list === tab && matches(w, state.q); });
      items.sort(sorter(state.sort));
      if (!items.length) grid.appendChild(h('p', { class: 'empty', text: state.q ? t('nothing_found') : t(tab === 'own' ? 'empty_own' : 'empty_wish') }));
      items.forEach(function (w) { grid.appendChild(card(w)); });
      updateCmp();
    }
    q.addEventListener('input', function () { state.q = q.value; drawGrid(); });
    sort.addEventListener('change', function () { state.sort = sort.value; drawGrid(); });
    drawView();
    drawGrid();
  }

  function updateCmp() {
    if (!cmpBtn) return;
    cmpBtn.textContent = t('compare') + ' (' + state.sel.length + ')';
    cmpBtn.hidden = state.sel.length < 2;
  }

  function toggleSel(id, input) {
    var i = state.sel.indexOf(id);
    if (input.checked && i < 0) {
      if (state.sel.length >= MAX_SEL) { input.checked = false; toast(t('max_compare')); return; }
      state.sel.push(id);
    } else if (!input.checked && i >= 0) {
      state.sel.splice(i, 1);
    }
    updateCmp();
  }

  function card(w) {
    var p = mainPhoto(w);
    var pi = priceInfo(w);
    var meta = [];
    if (w.ref) meta.push(w.ref);
    if (w.year) meta.push(w.year);
    if (w.diameter) meta.push(w.diameter + ' mm');
    if (w.movement) meta.push(t('o_' + w.movement));
    var foot = null;
    var good = false;
    if (w.list === 'own') {
      if (w.value !== null && w.value !== undefined) foot = fmt(w.value);
      else if (w.paid !== null && w.paid !== undefined) foot = fmt(w.paid);
    } else if (pi.count) {
      foot = t('best') + ' ' + fmt(pi.low) + (w.target !== null && w.target !== undefined ? ' / ' + fmt(w.target) : '');
      good = w.target !== null && w.target !== undefined && pi.low <= w.target;
    } else if (w.target !== null && w.target !== undefined) {
      foot = t('f_target') + ' ' + fmt(w.target);
    }
    var sel = h('input', { type: 'checkbox', title: t('compare') });
    sel.checked = state.sel.indexOf(w.id) >= 0;
    sel.addEventListener('change', function () { toggleSel(w.id, sel); });
    var lab = h('label', { class: 'sel' }, sel);
    lab.addEventListener('click', function (e) { e.stopPropagation(); });
    return h('article', { class: 'card', onclick: function () { openDetail(w.id); } }, [
      h('div', { class: 'ph', onclick: function (e) { if (S.view === 'list' && p) { e.stopPropagation(); openLightbox(p); } } }, p ? h('img', { src: thumbOf(w) || p, alt: '', loading: 'lazy' }) : ico('own', 'ph-ic')),
      lab,
      h('div', { class: 'ct' }, [
        h('strong', { text: titleOf(w) }),
        h('small', { text: meta.join(' \u00B7 ') }),
        foot ? h('div', { class: 'foot' + (good ? ' good' : ''), text: foot }) : null
      ])
    ]);
  }

  // ---------- detail ----------
  function openDetail(id) {
    var w = byId(id);
    if (!w) return;
    var photos = w.photos || [];
    var idx = Math.min(w.main || 0, Math.max(0, photos.length - 1));
    var big = h('div', { class: 'big' });
    var thumbs = h('div', { class: 'thumbs' });
    function drawPhotos() {
      big.textContent = '';
      big.appendChild(photos.length ? h('img', { src: photos[idx], alt: '', class: 'zoomable', onclick: function () { openLightbox(photos[idx]); } }) : ico('own', 'noph'));
      thumbs.textContent = '';
      if (photos.length > 1) {
        photos.forEach(function (src, i) {
          thumbs.appendChild(h('img', { src: (w.thumbs && w.thumbs[i]) || src, alt: '', class: i === idx ? 'on' : '', onclick: function () { idx = i; drawPhotos(); } }));
        });
      }
    }
    drawPhotos();

    var head = h('div', { class: 'dh' }, [
      h('h2', { text: titleOf(w) }),
      h('button', { type: 'button', class: 'x', 'aria-label': t('close'), onclick: closeDlg, text: '\u2715' })
    ]);
    var acts = h('div', { class: 'acts' }, [
      h('button', { type: 'button', class: 'btn', onclick: function () { openForm(w, false); }, text: t('edit') })
    ]);
    if (w.list === 'wish') acts.appendChild(h('button', { type: 'button', class: 'btn pri', onclick: function () { gotIt(w); }, text: t('got_it') }));
    acts.appendChild(h('button', {
      type: 'button', class: 'btn danger', text: t('delete'),
      onclick: function () {
        if (!confirm(t('confirm_delete'))) return;
        del(w.id).then(loadAll).then(function () { closeDlg(); toast(t('deleted')); });
      }
    }));

    var dl = h('dl', { class: 'specs' });
    FIELDS.forEach(function (f) {
      if (f.l !== 'both' && f.l !== w.list) return;
      var v = w[f.k];
      if (v === null || v === undefined || v === '') return;
      dl.appendChild(h('dt', { text: t('f_' + f.k) }));
      dl.appendChild(h('dd', { text: showVal(f, v) }));
    });

    var nodes = [head, big, thumbs, acts, dl];
    if (w.notes) nodes.push(h('p', { class: 'notes', text: w.notes }));
    nodes.push(priceSection(w));
    nodes.push(searchSection(w));
    showDlg(nodes);
  }

  function gotIt(w) {
    var s = prompt(t('paid_prompt'), w.target !== null && w.target !== undefined ? w.target : '');
    if (s === null) return;
    w.list = 'own';
    w.paid = num(s);
    w.bought = today();
    put(w).then(loadAll).then(function () {
      state.tab = 'own';
      render();
      openDetail(w.id);
    });
  }

  function priceSection(w) {
    var sec = h('section', { class: 'sec' });
    sec.appendChild(h('h3', { text: t('prices') }));
    var pi = priceInfo(w);
    var ps = (w.prices || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    if (!ps.length) {
      sec.appendChild(h('p', { class: 'mut', text: t('no_prices') }));
    } else {
      sec.appendChild(h('div', { class: 'stat3' }, [box(t('p_low'), fmt(pi.low)), box(t('p_avg'), fmt(pi.avg)), box(t('p_high'), fmt(pi.high))]));
      if (w.target !== null && w.target !== undefined) {
        var ok = pi.low <= w.target;
        sec.appendChild(h('p', { class: ok ? 'good' : 'mut', text: ok ? t('under_target') : t('over_target') + ' ' + fmt(pi.low - w.target) }));
      }
      if (ps.length > 1) {
        sec.appendChild(spark(ps.slice().reverse().map(function (p) { return toBase(p.amount, p.cur); })));
      }
      var ul = h('ul', { class: 'plist' });
      ps.forEach(function (p) {
        var base = toBase(p.amount, p.cur);
        var best = Math.abs(base - pi.low) < 0.0001;
        ul.appendChild(h('li', { class: best ? 'best' : '' }, [
          h('span', { class: 'd', text: p.date }),
          p.url ? h('a', { href: p.url, target: '_blank', rel: 'noopener noreferrer', text: p.site || t('link') }) : h('span', { text: p.site || '' }),
          h('b', { text: fmt(p.amount, p.cur) }),
          p.cur !== S.cur ? h('small', { text: '\u2248 ' + fmt(base) }) : null,
          h('button', {
            type: 'button', class: 'x', 'aria-label': t('delete'), text: '\u2715',
            onclick: function () {
              w.prices = (w.prices || []).filter(function (z) { return z.id !== p.id; });
              put(w).then(loadAll).then(function () { openDetail(w.id); });
            }
          })
        ]));
      });
      sec.appendChild(ul);
    }

    var siteSel = h('select', {}, SITES.map(function (s) { return h('option', { value: s.name, text: s.name }); }).concat([h('option', { value: '', text: t('other') })]));
    var amt = h('input', { type: 'text', inputmode: 'decimal', placeholder: t('price_amount'), class: 'amt' });
    var cur = h('select', {}, CURRENCIES.map(function (c) { return h('option', { value: c, text: c }); }));
    cur.value = S.cur;
    var url = h('input', { type: 'url', placeholder: t('price_url'), class: 'grow' });
    var date = h('input', { type: 'date', value: today() });
    var addb = h('button', {
      type: 'button', class: 'btn pri', text: t('add_price'),
      onclick: function () {
        var a = num(amt.value);
        if (a === null || a <= 0) { toast(t('need_amount')); return; }
        w.prices = w.prices || [];
        w.prices.push({ id: uid(), site: siteSel.value, amount: a, cur: cur.value, url: safeUrl(url.value), date: date.value || today() });
        put(w).then(loadAll).then(function () { openDetail(w.id); });
      }
    });
    sec.appendChild(h('div', { class: 'padd' }, [siteSel, amt, cur, url, date, addb]));
    return sec;
  }

  function searchSection(w) {
    var sec = h('section', { class: 'sec' });
    sec.appendChild(h('h3', { text: t('search_title') }));
    sec.appendChild(h('p', { class: 'mut', text: t('search_hint') }));
    var q = h('input', { type: 'search', value: defaultQuery(w), class: 'grow', 'aria-label': t('search_title') });
    sec.appendChild(h('div', { class: 'bar' }, q));
    var links = [];
    GROUPS.forEach(function (g) {
      var sites = enabledSites().filter(function (s) { return s.g === g; });
      if (!sites.length) return;
      sec.appendChild(h('h4', { text: t('g_' + g) }));
      var row = h('div', { class: 'chips' });
      sites.forEach(function (s) {
        var a = h('a', { class: 'chip', target: '_blank', rel: 'noopener noreferrer', text: s.name });
        links.push([a, s]);
        row.appendChild(a);
      });
      sec.appendChild(row);
    });
    function upd() { links.forEach(function (x) { x[0].href = buildUrl(x[1], q.value.trim()); }); }
    q.addEventListener('input', upd);
    upd();
    sec.appendChild(h('div', { class: 'srow' }, h('button', {
      type: 'button', class: 'btn', text: t('open_all'),
      onclick: function () {
        var n = 0;
        links.forEach(function (x) {
          var win = window.open(x[0].href, '_blank');
          if (win) { try { win.opener = null; } catch (e) { /* ignore */ } n++; }
        });
        if (n < links.length) toast(t('popup_hint'));
      }
    })));
    return sec;
  }

  // ---------- add / edit form ----------
  function openForm(w0, isNew) {
    var w = JSON.parse(JSON.stringify(w0));
    var photos = w.photos || [];
    var thumbs = (w.thumbs || []).slice();
    while (thumbs.length < photos.length) thumbs.push('');
    var main = w.main || 0;
    var inputs = {};
    var form = h('form', { class: 'form' });
    var grid = h('div', { class: 'fgrid' });
    FIELDS.forEach(function (f) {
      if (f.l !== 'both' && f.l !== w.list) return;
      var inp;
      if (f.t === 'select') {
        inp = h('select', {}, [h('option', { value: '', text: '-' })].concat(f.o.map(function (o) { return h('option', { value: o, text: t('o_' + o) }); })));
        inp.value = w[f.k] || '';
      } else {
        inp = h('input', {
          type: f.t === 'number' ? 'text' : f.t,
          inputmode: f.t === 'number' ? 'decimal' : null,
          value: w[f.k] === null || w[f.k] === undefined ? '' : String(w[f.k])
        });
      }
      inputs[f.k] = inp;
      var unit = f.money ? ' (' + S.cur + ')' : f.u ? ' (' + f.u + ')' : '';
      grid.appendChild(h('label', { class: 'fld' }, [h('span', { text: t('f_' + f.k) + unit }), inp]));
    });
    var notes = h('textarea', { rows: '3' });
    notes.value = w.notes || '';

    var pbox = h('div', { class: 'pedit' });
    var file = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true });
    var showLink = false;
    var urlIn = h('input', { type: 'url', placeholder: t('link_ph'), class: 'grow' });
    var go = h('button', { type: 'button', class: 'btn', text: t('link_go') });
    function addLink() {
      var u = safeUrl(urlIn.value);
      if (!u) { toast(t('link_bad')); return; }
      go.disabled = true;
      loadRemote(u).then(function (d) {
        photos.push(d.full);
        thumbs.push(d.thumb);
        urlIn.value = '';
        showLink = false;
        toast(d.full.indexOf('data:') === 0 ? t('link_saved') : t('link_kept'));
      }).catch(function () { toast(t('link_fail')); }).then(function () { go.disabled = false; drawP(); });
    }
    go.addEventListener('click', addLink);
    urlIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addLink(); } });
    function drawP() {
      pbox.textContent = '';
      photos.forEach(function (src, i) {
        pbox.appendChild(h('div', { class: 'pe' + (i === main ? ' main' : '') }, [
          h('img', { src: thumbs[i] || src, alt: '' }),
          h('button', { type: 'button', class: 'mini', title: t('main_photo'), text: '\u2605', onclick: function () { main = i; drawP(); } }),
          h('button', {
            type: 'button', class: 'mini del', title: t('remove'), text: '\u2715',
            onclick: function () { photos.splice(i, 1); thumbs.splice(i, 1); if (main >= photos.length) main = 0; else if (i < main) main--; drawP(); }
          })
        ]));
      });
      if (photos.length < MAX_PHOTOS) {
        pbox.appendChild(h('button', { type: 'button', class: 'addph', text: '+ ' + t('add_photos'), onclick: function () { file.click(); } }));
        pbox.appendChild(h('button', { type: 'button', class: 'addph', text: '+ ' + t('add_link'), onclick: function () { showLink = !showLink; drawP(); if (showLink) urlIn.focus(); } }));
        if (showLink) pbox.appendChild(h('div', { class: 'linkrow' }, [urlIn, go]));
      }
    }
    file.addEventListener('change', function () {
      var fs = Array.prototype.slice.call(file.files).slice(0, MAX_PHOTOS - photos.length);
      var bad = 0;
      var p = Promise.resolve();
      if (fs.length) toast(t('photo_busy'));
      fs.forEach(function (f) {
        p = p.then(function () { return processImage(f).then(function (d) { photos.push(d.full); thumbs.push(d.thumb); }); }).catch(function () { bad++; });
      });
      p.then(function () { file.value = ''; drawP(); if (bad) toast(t('photo_fail')); });
    });
    drawP();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      FIELDS.forEach(function (f) {
        if (!inputs[f.k]) return;
        var v = inputs[f.k].value.trim();
        w[f.k] = f.t === 'number' ? (v === '' ? null : num(v)) : v;
      });
      if (!w.brand && !w.model && !w.ref) { toast(t('need_name')); return; }
      w.notes = notes.value.trim();
      w.photos = photos;
      w.thumbs = thumbs;
      w.main = main;
      put(w).then(loadAll).then(function () { toast(t('saved')); render(); openDetail(w.id); });
    });

    form.appendChild(grid);
    form.appendChild(h('label', { class: 'fld' }, [h('span', { text: t('notes') }), notes]));
    form.appendChild(h('div', { class: 'fld' }, [h('span', { text: t('photos') + ' (' + MAX_PHOTOS + ')' }), pbox, file]));
    form.appendChild(h('div', { class: 'fbtns' }, [
      h('button', { type: 'submit', class: 'btn pri', text: t('save') }),
      h('button', { type: 'button', class: 'btn', text: t('close'), onclick: function () { if (isNew) closeDlg(); else openDetail(w.id); } })
    ]));
    showDlg([
      h('div', { class: 'dh' }, [h('h2', { text: isNew ? t('add') : t('edit') }), h('button', { type: 'button', class: 'x', 'aria-label': t('close'), onclick: closeDlg, text: '\u2715' })]),
      form
    ]);
  }

  // ---------- compare ----------
  function openCompare() {
    var ws = state.sel.map(byId).filter(Boolean);
    var tbl = h('table', { class: 'cmp' });
    tbl.appendChild(h('tr', {}, [h('th')].concat(ws.map(function (w) {
      var p = thumbOf(w);
      return h('th', {}, [p ? h('img', { src: p, alt: '' }) : ico('own', 'noph'), h('div', { text: titleOf(w) })]);
    }))));
    FIELDS.forEach(function (f) {
      var vals = ws.map(function (w) { var v = w[f.k]; return v === null || v === undefined || v === '' ? '-' : showVal(f, v); });
      if (vals.every(function (v) { return v === '-'; })) return;
      var diff = vals.some(function (v) { return v !== vals[0]; });
      tbl.appendChild(h('tr', { class: diff ? 'diff' : '' }, [h('th', { text: t('f_' + f.k) })].concat(vals.map(function (v) { return h('td', { text: v }); }))));
    });
    showDlg([
      h('div', { class: 'dh' }, [h('h2', { text: t('compare') }), h('button', { type: 'button', class: 'x', 'aria-label': t('close'), onclick: closeDlg, text: '\u2715' })]),
      h('div', { class: 'tw' }, tbl)
    ]);
  }

  // ---------- stats ----------
  function renderStats(main) {
    var own = watches.filter(function (w) { return w.list === 'own'; });
    var wish = watches.filter(function (w) { return w.list === 'wish'; });
    function sum(a, k) { return a.reduce(function (s, w) { return s + (w[k] || 0); }, 0); }
    var paid = sum(own, 'paid'), val = sum(own, 'value');
    var withD = own.filter(function (w) { return w.diameter; });
    var avgD = withD.length ? withD.reduce(function (s, w) { return s + w.diameter; }, 0) / withD.length : null;
    main.appendChild(h('div', { class: 'stat3 wrap' }, [
      box(t('st_count'), String(own.length)),
      box(t('st_wish'), String(wish.length)),
      box(t('st_paid'), fmt(paid)),
      box(t('st_value'), fmt(val)),
      box(t('st_gain'), val ? fmt(val - paid) : '-'),
      box(t('st_avg_d'), avgD ? avgD.toFixed(1) + ' mm' : '-'),
      box(t('st_targets'), fmt(sum(wish, 'target')))
    ]));
    if (own.length) {
      main.appendChild(bars(t('st_brands'), countBy(own, function (w) { return w.brand || '?'; })));
      main.appendChild(bars(t('st_movements'), countBy(own, function (w) { return w.movement ? t('o_' + w.movement) : '?'; })));
    }
  }

  // ---------- settings ----------
  function download(name, text, type) {
    var b = new Blob([text], { type: type });
    var a = h('a', { href: URL.createObjectURL(b), download: name });
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  // Icons are not stored in backups: rebuild any that are missing (older photos, restored backups).
  function ensureThumbs() {
    var todo = watches.filter(function (w) {
      return (w.photos || []).some(function (src, i) { return src.indexOf('data:') === 0 && !(w.thumbs && w.thumbs[i]); });
    });
    if (!todo.length) return Promise.resolve();
    var p = Promise.resolve();
    todo.forEach(function (w) {
      p = p.then(function () {
        var th = (w.thumbs || []).slice();
        var q = Promise.resolve();
        w.photos.forEach(function (src, i) {
          if (th[i] || src.indexOf('data:') !== 0) { th[i] = th[i] || ''; return; }
          q = q.then(function () { return thumbOnly(src); }).then(function (x) { th[i] = x; }).catch(function () { th[i] = ''; });
        });
        return q.then(function () { w.thumbs = th; return put(w); });
      });
    });
    return p.then(loadAll).then(render);
  }

  function exportJson() {
    var data = { app: 'watch-collection', version: 1, exported: new Date().toISOString(), watches: watches.map(function (w) { var c = {}; Object.keys(w).forEach(function (k) { if (k !== 'thumbs') c[k] = w[k]; }); return c; }) };
    download('watch-collection-' + today() + '.json', JSON.stringify(data), 'application/json');
  }

  function exportCsv() {
    var cols = FIELDS.map(function (f) { return f.k; });
    var rows = [['list'].concat(cols).concat(['notes', 'photos', 'price_log'])];
    watches.forEach(function (w) {
      rows.push([w.list].concat(cols.map(function (k) { return w[k] === null || w[k] === undefined ? '' : w[k]; })).concat([
        w.notes || '', (w.photos || []).length,
        (w.prices || []).map(function (p) { return p.date + ' ' + p.site + ' ' + p.amount + ' ' + p.cur; }).join(' | ')
      ]));
    });
    var txt = '\ufeff' + rows.map(function (r) {
      return r.map(function (c) {
        var s = String(c);
        return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(',');
    }).join('\r\n');
    download('watches-' + today() + '.csv', txt, 'text/csv;charset=utf-8');
  }

  function importJson(file) {
    var r = new FileReader();
    r.onload = function () {
      var arr;
      try {
        var d = JSON.parse(r.result);
        arr = Array.isArray(d) ? d : d.watches;
        if (!Array.isArray(arr)) throw new Error('bad');
      } catch (e) { toast(t('import_bad')); return; }
      if (!confirm(t('import_confirm').replace('{n}', arr.length))) return;
      var p = Promise.resolve();
      arr.forEach(function (w) {
        if (!w || typeof w !== 'object') return;
        w.id = w.id || uid();
        w.list = w.list === 'wish' ? 'wish' : 'own';
        w.photos = Array.isArray(w.photos) ? w.photos : [];
        w.prices = Array.isArray(w.prices) ? w.prices : [];
        p = p.then(function () { return put(w); });
      });
      p.then(loadAll).then(function () { render(); toast(t('imported')); return ensureThumbs(); });
    };
    r.readAsText(file);
  }

  function renderSettings(main) {
    var wrap = h('div', { class: 'settings' });
    function row(label, ctrl) { return h('label', { class: 'fld' }, [h('span', { text: label }), ctrl]); }
    function sel(opts, val, on, lbl) {
      var s = h('select', {}, opts.map(function (o) { return h('option', { value: o, text: lbl ? lbl(o) : o }); }));
      s.value = val;
      s.addEventListener('change', function () { on(s.value); });
      return s;
    }
    wrap.appendChild(h('h3', { text: t('s_general') }));
    wrap.appendChild(row(t('s_language'), sel(['auto', 'en', 'sr', 'sr-Cyrl'], S.lang, function (v) {
      S.lang = v; saveSettings(); setLang(v); buildShell(); render();
    }, function (o) { return o === 'auto' ? t('lang_auto') : o === 'en' ? 'English' : o === 'sr' ? 'Srpski' : 'Српски'; })));
    wrap.appendChild(row(t('s_theme'), sel(['auto', 'dark', 'light'], S.theme, function (v) {
      S.theme = v; saveSettings(); applyTheme(); render();
    }, function (o) { return t('theme_' + o); })));
    wrap.appendChild(row(t('s_currency'), sel(CURRENCIES, S.cur, function (v) { S.cur = v; saveSettings(); render(); })));

    wrap.appendChild(h('h3', { text: t('s_rates') }));
    wrap.appendChild(h('p', { class: 'mut', text: t('s_rates_hint') }));
    var rg = h('div', { class: 'rates' });
    CURRENCIES.forEach(function (c) {
      if (c === 'EUR') return;
      var i = h('input', { type: 'text', inputmode: 'decimal', value: String(S.rates[c]) });
      i.addEventListener('change', function () {
        var n = num(i.value);
        if (n && n > 0) { S.rates[c] = n; saveSettings(); } else i.value = String(S.rates[c]);
      });
      rg.appendChild(h('label', { class: 'fld' }, [h('span', { text: '1 ' + c + ' = EUR' }), i]));
    });
    wrap.appendChild(rg);

    wrap.appendChild(h('h3', { text: t('s_sites') }));
    var checks = h('div', { class: 'checks' });
    SITES.forEach(function (s) {
      var c = h('input', { type: 'checkbox' });
      c.checked = !S.off[s.id];
      c.addEventListener('change', function () { if (c.checked) delete S.off[s.id]; else S.off[s.id] = 1; saveSettings(); });
      checks.appendChild(h('label', {}, [c, h('span', { text: s.name })]));
    });
    wrap.appendChild(checks);

    wrap.appendChild(h('h3', { text: t('s_data') }));
    var imp = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
    imp.addEventListener('change', function () { if (imp.files[0]) importJson(imp.files[0]); imp.value = ''; });
    wrap.appendChild(h('div', { class: 'srow' }, [
      h('button', { type: 'button', class: 'btn', text: t('export_json'), onclick: exportJson }),
      h('button', { type: 'button', class: 'btn', text: t('export_csv'), onclick: exportCsv }),
      h('button', { type: 'button', class: 'btn', text: t('import_json'), onclick: function () { imp.click(); } }),
      imp
    ]));
    wrap.appendChild(h('p', { class: 'mut', text: t('s_privacy') }));
    wrap.appendChild(h('div', { class: 'srow' }, h('button', {
      type: 'button', class: 'btn danger', text: t('s_delete_all'),
      onclick: function () {
        if (!confirm(t('delete_all_confirm'))) return;
        reqP(store('readwrite').clear()).then(loadAll).then(function () { render(); toast(t('deleted')); });
      }
    })));

    wrap.appendChild(h('h3', { text: t('s_install') }));
    if (deferredInstall) {
      wrap.appendChild(h('div', { class: 'srow' }, h('button', {
        type: 'button', class: 'btn pri', text: t('s_install'),
        onclick: function () { deferredInstall.prompt(); deferredInstall = null; render(); }
      })));
    }
    wrap.appendChild(h('p', { class: 'mut', text: t('s_install_ios') }));
    main.appendChild(wrap);
  }

  // ---------- shell ----------
  function drawIcon(s) {
    var c = document.createElement('canvas');
    c.width = c.height = s;
    var x = c.getContext('2d');
    x.fillStyle = '#0b0c0e';
    x.fillRect(0, 0, s, s);
    var g = x.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, '#e8d3a0');
    g.addColorStop(1, '#b8924a');
    x.strokeStyle = g;
    x.fillStyle = g;
    x.lineCap = 'round';
    x.lineWidth = s * 0.022;
    x.beginPath(); x.arc(s / 2, s / 2, s * 0.40, 0, 7); x.stroke();
    x.lineWidth = s * 0.011;
    x.beginPath(); x.arc(s / 2, s / 2, s * 0.355, 0, 7); x.stroke();
    x.lineWidth = s * 0.02;
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (d) {
      x.beginPath();
      x.moveTo(s / 2 + d[0] * s * 0.355, s / 2 + d[1] * s * 0.355);
      x.lineTo(s / 2 + d[0] * s * 0.30, s / 2 + d[1] * s * 0.30);
      x.stroke();
    });
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    x.font = '600 ' + Math.round(s * 0.46) + 'px "Cormorant Garamond", Georgia, serif';
    x.fillText('W', s / 2, s * 0.645);
    return c;
  }
  function setIcons() {
    try {
      $('#fav').href = drawIcon(96).toDataURL('image/png');
      $('#touch').href = drawIcon(180).toDataURL('image/png');
    } catch (e) { /* ignore */ }
  }

  function buildShell() {
    $('#title').textContent = t('app_title');
    document.title = t('app_title');
    var nav = $('#nav');
    nav.textContent = '';
    TABS.forEach(function (x) {
      nav.appendChild(h('button', {
        type: 'button', 'data-tab': x[0],
        onclick: function () { state.tab = x[0]; state.sel = []; render(); window.scrollTo(0, 0); }
      }, [ico(x[1], 'ic'), h('span', { text: t(x[2]) })]));
    });
  }

  function render() {
    var main = $('#main');
    main.textContent = '';
    cmpBtn = null;
    Array.prototype.forEach.call(document.querySelectorAll('#nav button'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-tab') === state.tab);
    });
    if (state.tab === 'stats') renderStats(main);
    else if (state.tab === 'settings') renderSettings(main);
    else renderList(main);
  }

  function init() {
    S = loadSettings();
    applyTheme();
    setLang(S.lang);
    buildShell();
    setIcons();
    if (document.fonts && document.fonts.load) document.fonts.load('600 64px "Cormorant Garamond"', 'W').then(setIcons).catch(function () { /* ignore */ });
    $('#dlg').addEventListener('close', function () { render(); });
    $('#dlg').addEventListener('click', function (e) { if (e.target === $('#dlg')) closeDlg(); });
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredInstall = e; if (state.tab === 'settings') render(); });
    render();
    openDB().then(loadAll).then(render).then(ensureThumbs).catch(function (e) {
      $('#main').textContent = 'Storage error: ' + (e && e.message ? e.message : e);
    });
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline mode unavailable */ });
    }
  }

  init();
})();
