/* Uygulamalarım - Ortak Yerel Veritabanı Köprüsü & iPhone Gezinme Çubuğu
 * - Claude dışında çalışan uygulamalar için Firestore-uyumlu localStorage veritabanı sağlar.
 * - iPhone Ana Ekran (PWA) modunda ana başlatıcıya tek dokunuşla dönüş düğmesi ekler.
 */
(function () {
  "use strict";

  var scriptEl = document.currentScript;
  var appSlug = (scriptEl && scriptEl.getAttribute("data-app")) || "";
  var enableDb = scriptEl && scriptEl.getAttribute("data-db") === "true";
  var homeHref = (scriptEl && scriptEl.getAttribute("data-home")) || "../../index.html";

  // Arama motoru indekslemesini engelle
  if (document.head && !document.querySelector('meta[name="robots"]')) {
    var m = document.createElement("meta");
    m.name = "robots";
    m.content = "noindex, nofollow";
    document.head.appendChild(m);
  }

  // ---- 1. YEREL CLAUDE DB KÖPRÜSÜ (sadece Claude ortamı yoksa) ----
  if (enableDb && appSlug && !(window.claude && typeof window.claude.use === "function")) {
    var DB_PREFIX = "claudedb:" + appSlug + ":";
    var docListeners = Object.create(null);
    var colListeners = Object.create(null);

    function clone(val) {
      if (val === undefined) return undefined;
      try {
        return JSON.parse(JSON.stringify(val));
      } catch (e) {
        return val;
      }
    }

    function readCol(colPath) {
      try {
        var raw = localStorage.getItem(DB_PREFIX + colPath);
        if (!raw) return {};
        var parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
      } catch (e) {
        return {};
      }
    }

    function writeCol(colPath, map) {
      try {
        localStorage.setItem(DB_PREFIX + colPath, JSON.stringify(map));
      } catch (e) {
        console.warn("[app-shell] localStorage yazma hatası:", e);
      }
    }

    function normalizePath(p) {
      return String(p || "").replace(/^\/+|\/+$/g, "").replace(/\/+/g, "/");
    }

    function splitDocPath(fullPath) {
      var clean = normalizePath(fullPath);
      var idx = clean.lastIndexOf("/");
      if (idx === -1) return { col: "_root", id: clean };
      return { col: clean.slice(0, idx), id: clean.slice(idx + 1) };
    }

    function makeDocSnap(id, val) {
      var exists = val !== undefined;
      return {
        id: id,
        exists: exists,
        metadata: { fromCache: false },
        data: function () {
          return exists ? clone(val) : undefined;
        }
      };
    }

    function makeColSnap(colMap) {
      var keys = Object.keys(colMap);
      var docs = keys.map(function (id) {
        return makeDocSnap(id, colMap[id]);
      });
      return {
        docs: docs,
        empty: docs.length === 0,
        size: docs.length,
        metadata: { fromCache: false },
        forEach: function (fn) {
          docs.forEach(fn);
        }
      };
    }

    function notify(colPath, docId) {
      var colMap = readCol(colPath);
      var fullKey = colPath + "/" + docId;
      var dList = docListeners[fullKey];
      if (dList && dList.length) {
        var dSnap = makeDocSnap(docId, colMap[docId]);
        dList.slice().forEach(function (fn) {
          try { fn(dSnap); } catch (e) { console.error(e); }
        });
      }
      var cList = colListeners[colPath];
      if (cList && cList.length) {
        var cSnap = makeColSnap(colMap);
        cList.slice().forEach(function (fn) {
          try { fn(cSnap); } catch (e) { console.error(e); }
        });
      }
    }

    function makeDocRef(colPath, docId) {
      var fullKey = colPath + "/" + docId;
      return {
        id: docId,
        path: fullKey,
        get: function () {
          var colMap = readCol(colPath);
          return Promise.resolve(makeDocSnap(docId, colMap[docId]));
        },
        set: function (data, opts) {
          var colMap = readCol(colPath);
          var incoming = clone(data);
          if (opts && opts.merge && colMap[docId] && typeof colMap[docId] === "object") {
            colMap[docId] = Object.assign({}, colMap[docId], incoming);
          } else {
            colMap[docId] = incoming;
          }
          writeCol(colPath, colMap);
          notify(colPath, docId);
          return Promise.resolve();
        },
        update: function (data) {
          var colMap = readCol(colPath);
          colMap[docId] = Object.assign({}, colMap[docId] || {}, clone(data));
          writeCol(colPath, colMap);
          notify(colPath, docId);
          return Promise.resolve();
        },
        delete: function () {
          var colMap = readCol(colPath);
          delete colMap[docId];
          writeCol(colPath, colMap);
          notify(colPath, docId);
          return Promise.resolve();
        },
        onSnapshot: function (cb) {
          if (!docListeners[fullKey]) docListeners[fullKey] = [];
          docListeners[fullKey].push(cb);
          Promise.resolve().then(function () {
            var colMap = readCol(colPath);
            try { cb(makeDocSnap(docId, colMap[docId])); } catch (e) { console.error(e); }
          });
          return function () {
            var arr = docListeners[fullKey];
            if (!arr) return;
            var i = arr.indexOf(cb);
            if (i >= 0) arr.splice(i, 1);
          };
        }
      };
    }

    function makeColRef(colPath) {
      var cleanCol = normalizePath(colPath);
      return {
        path: cleanCol,
        doc: function (docId) {
          var id = docId != null ? String(docId) : ("id_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8));
          return makeDocRef(cleanCol, id);
        },
        get: function () {
          return Promise.resolve(makeColSnap(readCol(cleanCol)));
        },
        add: function (data) {
          var id = "id_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
          var ref = makeDocRef(cleanCol, id);
          return ref.set(data).then(function () { return ref; });
        },
        onSnapshot: function (cb) {
          if (!colListeners[cleanCol]) colListeners[cleanCol] = [];
          colListeners[cleanCol].push(cb);
          Promise.resolve().then(function () {
            try { cb(makeColSnap(readCol(cleanCol))); } catch (e) { console.error(e); }
          });
          return function () {
            var arr = colListeners[cleanCol];
            if (!arr) return;
            var i = arr.indexOf(cb);
            if (i >= 0) arr.splice(i, 1);
          };
        }
      };
    }

    var localDb = {
      collection: function (colPath) {
        return makeColRef(colPath);
      },
      doc: function (fullPath) {
        var parts = splitDocPath(fullPath);
        return makeDocRef(parts.col, parts.id);
      }
    };

    var localUser = {
      id: function () {
        return Promise.resolve("kullanici");
      }
    };

    window.addEventListener("storage", function (ev) {
      if (!ev.key || ev.key.indexOf(DB_PREFIX) !== 0) return;
      var colPath = ev.key.slice(DB_PREFIX.length);
      var colMap = readCol(colPath);
      var cList = colListeners[colPath];
      if (cList && cList.length) {
        var cSnap = makeColSnap(colMap);
        cList.slice().forEach(function (fn) {
          try { fn(cSnap); } catch (e) {}
        });
      }
      Object.keys(docListeners).forEach(function (fullKey) {
        if (fullKey.indexOf(colPath + "/") === 0) {
          var docId = fullKey.slice(colPath.length + 1);
          var dSnap = makeDocSnap(docId, colMap[docId]);
          docListeners[fullKey].slice().forEach(function (fn) {
            try { fn(dSnap); } catch (e) {}
          });
        }
      });
    });

    window.claude = {
      use: function (cap) {
        if (cap === "db") return Promise.resolve(localDb);
        if (cap === "user") return Promise.resolve(localUser);
        return Promise.resolve(null);
      }
    };
  }

  // ---- 2. UYGULAMALARIM'A DÖNÜŞ DÜĞMESİ (yüzmeyen, sayfanın/menünün en altında küçük düğme) ----
  function makeHomeHost(compact) {
    var host = document.createElement("div");
    host.id = "uygulamalarim-home-host";
    host.style.cssText = compact
      ? "display:flex;justify-content:center;width:100%;box-sizing:border-box;flex:0 0 auto;padding:8px 12px calc(8px + env(safe-area-inset-bottom,0px));"
      : "display:flex;justify-content:center;width:100%;box-sizing:border-box;padding:14px 16px calc(18px + env(safe-area-inset-bottom,0px));";

    var shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML =
      '<style>' +
      ':host{all:initial;font-family:-apple-system,BlinkMacSystemFont,sans-serif;}' +
      '.go{display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:999px;' +
      'background:rgba(16,22,34,.78);color:#E8ECF6;text-decoration:none;' +
      'border:1px solid rgba(255,255,255,.16);font:600 12.5px/1 -apple-system,BlinkMacSystemFont,sans-serif;' +
      'opacity:.86;transition:opacity .15s,background .15s;-webkit-tap-highlight-color:transparent;white-space:nowrap;}' +
      '.go:active{opacity:1;background:rgba(16,22,34,.96);}' +
      '.go svg{width:14px;height:14px;display:block;flex:none;}' +
      '</style>' +
      '<a class="go" href="' + homeHref + '" aria-label="Uygulamalarım ana ekranına dön">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="#4ADE80" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/>' +
      '<rect x="13.5" y="3.5" width="7" height="7" rx="2"/>' +
      '<rect x="3.5" y="13.5" width="7" height="7" rx="2"/>' +
      '<rect x="13.5" y="13.5" width="7" height="7" rx="2"/>' +
      '</svg><span>Uygulamalarım</span></a>';
    return host;
  }

  function mountHomeButton() {
    if (!document.body || window.top !== window.self) return;

    // 1) Sabit tam ekran oyun/akış uygulamaları: yalnızca ana menüde / en altta (oyun/antrenman sırasında yok)
    if (appSlug === "sis-kesen") {
      var st = document.getElementById("sTitle");
      if (st && !document.getElementById("uygulamalarim-home-host")) {
        var h1 = makeHomeHost(true);
        h1.style.padding = "6px 0 0";
        st.appendChild(h1);
      }
      return;
    }
    if (appSlug === "agri-tirmanisi") {
      var mn = document.getElementById("menu");
      if (mn && !document.getElementById("uygulamalarim-home-host")) {
        var h2 = makeHomeHost(true);
        h2.style.padding = "8px 0 0";
        mn.appendChild(h2);
      }
      return;
    }
    if (appSlug === "tekno-finans-akisi") {
      var tf = document.getElementById("app");
      if (tf && !document.getElementById("uygulamalarim-home-host")) {
        tf.appendChild(makeHomeHost(true));
      }
      return;
    }
    if (appSlug === "son-alev") {
      var scr = document.getElementById("screen");
      if (!scr) return;
      var placeSonAlev = function () {
        var home = scr.querySelector(".scr-home");
        if (!home || home.querySelector("#uygulamalarim-home-host")) return;
        var h4 = makeHomeHost(true);
        h4.style.padding = "10px 0 4px";
        home.appendChild(h4);
      };
      placeSonAlev();
      try {
        new MutationObserver(placeSonAlev).observe(scr, { childList: true, subtree: false });
      } catch (e) {}
      return;
    }

    // 2) Normal kaydırılan uygulamalar ve raporlar: sayfanın en altında sabit olmayan küçük düğme
    if (document.getElementById("uygulamalarim-home-host")) return;
    var target = document.getElementById("notes") || document.body;
    target.appendChild(makeHomeHost(false));
  }

  // ---- 3. SAĞ ALTTA EN ÜSTE / EN AŞAĞI GİT DÜĞMELERİ (tüm kaydırılan uygulamalarda) ----
  function mountScrollNav() {
    if (!document.body || window.top !== window.self) return;
    if (document.getElementById("uygulamalarim-scroll-host")) return;
    // Tam ekran sabit oyunlarda ve kendi .scrollNav çubuğu olan Ev Sporu'nda ekleme
    if (appSlug === "ev-sporu-defteri" || appSlug === "sis-kesen" || appSlug === "agri-tirmanisi" || appSlug === "son-alev") return;
    if (document.getElementById("scrollNav") || document.querySelector(".scrollNav")) return;

    var host = document.createElement("div");
    host.id = "uygulamalarim-scroll-host";
    host.hidden = true;
    host.style.cssText =
      "position:fixed;right:calc(10px + env(safe-area-inset-right,0px));" +
      "bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:45;pointer-events:none;";

    var sh = host.attachShadow({ mode: "open" });
    sh.innerHTML =
      '<style>' +
      ':host{all:initial;font-family:-apple-system,BlinkMacSystemFont,sans-serif;}' +
      '.wrap{display:flex;flex-direction:column;gap:8px;pointer-events:none;}' +
      'button{pointer-events:auto;width:42px;height:42px;border-radius:50%;' +
      'border:1px solid rgba(255,255,255,.18);background:rgba(16,22,34,.82);color:#E8ECF6;' +
      'backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);' +
      'box-shadow:0 4px 14px rgba(0,0,0,.28);display:grid;place-items:center;padding:0;' +
      'cursor:pointer;opacity:.92;transition:transform .12s,opacity .15s,background .15s;' +
      '-webkit-tap-highlight-color:transparent;}' +
      'button:active{transform:scale(.92);opacity:1;background:rgba(16,22,34,.96);}' +
      'button:focus-visible{outline:3px solid #4ADE80;outline-offset:2px;}' +
      'button[hidden]{display:none;}' +
      'svg{width:19px;height:19px;display:block;}' +
      '</style>' +
      '<div class="wrap">' +
      '<button type="button" class="up" aria-label="En üste çık" title="En üste çık" hidden>' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>' +
      '</button>' +
      '<button type="button" class="dn" aria-label="En aşağı in" title="En aşağı in" hidden>' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M19 12l-7 7-7-7"/></svg>' +
      '</button>' +
      '</div>';

    var btnUp = sh.querySelector(".up");
    var btnDn = sh.querySelector(".dn");
    document.body.appendChild(host);

    function reduceMotion() {
      try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
    }

    function activeScroller() {
      // Açık tam ekran kaydırılabilir pencere varsa (örn. Akşam Ne Yapcam tarif sayfası #sheet) onu kaydır
      var sheet = document.getElementById("sheet");
      if (sheet && !sheet.hidden && sheet.offsetHeight > 0 && sheet.scrollHeight > sheet.clientHeight + 80) {
        return { el: sheet, isWin: false };
      }
      return { el: document.scrollingElement || document.documentElement, isWin: true };
    }

    function go(toBottom) {
      var t = activeScroller();
      var top = toBottom ? t.el.scrollHeight : 0;
      var beh = reduceMotion() ? "auto" : "smooth";
      try {
        if (t.isWin) window.scrollTo({ top: top, behavior: beh });
        else t.el.scrollTo({ top: top, behavior: beh });
      } catch (e) {
        if (t.isWin) window.scrollTo(0, top);
        else t.el.scrollTop = top;
      }
    }

    btnUp.addEventListener("click", function () { go(false); });
    btnDn.addEventListener("click", function () { go(true); });

    var raf = 0;
    function update() {
      raf = 0;
      var t = activeScroller();
      var h = t.el.scrollHeight;
      var vh = t.isWin ? (window.innerHeight || t.el.clientHeight) : t.el.clientHeight;
      var y = t.isWin ? (window.scrollY || t.el.scrollTop || 0) : t.el.scrollTop;

      // Alt sabit çubuk olan uygulamalarda (örn. Akşam Ne Yapcam ana ekranı) düğmeleri çubuğun üstünde tut
      var needLift = t.isWin && appSlug === "aksam-ne-yapcam";
      host.style.bottom = needLift
        ? "calc(84px + env(safe-area-inset-bottom,0px))"
        : "calc(14px + env(safe-area-inset-bottom,0px))";

      var show = h > vh * 1.25;
      if (host.hidden === show) host.hidden = !show;
      if (!show) return;

      var hideUp = y < 180;
      var hideDn = y + vh > h - 180;
      if (btnUp.hidden !== hideUp) btnUp.hidden = hideUp;
      if (btnDn.hidden !== hideDn) btnDn.hidden = hideDn;
    }

    function queue() {
      if (!raf) raf = requestAnimationFrame(update);
    }

    window.addEventListener("scroll", queue, { passive: true });
    document.addEventListener("scroll", queue, { passive: true, capture: true });
    window.addEventListener("resize", queue);
    document.addEventListener("click", function () { setTimeout(queue, 120); }, { passive: true });
    setInterval(queue, 1000);
    queue();
  }

  function initShellUI() {
    mountHomeButton();
    mountScrollNav();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initShellUI);
  } else {
    initShellUI();
  }
})();
