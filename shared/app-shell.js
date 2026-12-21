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

  // ---- 2. UYGULAMALARIM'A DÖNÜŞ DÜĞMESİ (Shadow DOM ile tam izole) ----
  function mountHomeButton() {
    if (!document.body || document.getElementById("uygulamalarim-home-host")) return;
    if (window.top !== window.self) return;

    var host = document.createElement("div");
    host.id = "uygulamalarim-home-host";
    host.style.cssText = "position:fixed;left:12px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:2147483640;touch-action:none;";

    var shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML =
      '<style>' +
      'a{display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:12px;' +
      'background:rgba(18,24,38,.78);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);' +
      'border:1px solid rgba(255,255,255,.16);box-shadow:0 6px 18px rgba(0,0,0,.32);' +
      'text-decoration:none;opacity:.82;transition:transform .15s,opacity .15s;-webkit-tap-highlight-color:transparent;}' +
      'a:hover,a:active{opacity:1;transform:scale(1.06);}' +
      'svg{width:20px;height:20px;display:block;}' +
      '</style>' +
      '<a href="' + homeHref + '" aria-label="Uygulamalarım ana ekranına dön" title="Uygulamalarım">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="#4ADE80" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/>' +
      '<rect x="13.5" y="3.5" width="7" height="7" rx="2"/>' +
      '<rect x="3.5" y="13.5" width="7" height="7" rx="2"/>' +
      '<rect x="13.5" y="13.5" width="7" height="7" rx="2"/>' +
      '</svg></a>';

    // İstenirse parmakla ekranın sol/sağ kenarına sürüklenebilir
    var startY = 0, startX = 0, startBottom = 14, startLeft = 12, dragging = false, moved = false;
    var link = shadow.querySelector("a");

    function onStart(x, y) {
      dragging = true;
      moved = false;
      startX = x;
      startY = y;
      var rect = host.getBoundingClientRect();
      startLeft = rect.left;
      startBottom = window.innerHeight - rect.bottom;
    }

    function onMove(x, y) {
      if (!dragging) return;
      var dx = x - startX;
      var dy = y - startY;
      if (!moved && Math.hypot(dx, dy) < 10) return;
      moved = true;
      var newLeft = Math.max(8, Math.min(window.innerWidth - 48, startLeft + dx));
      var newBottom = Math.max(10, Math.min(window.innerHeight - 60, startBottom - dy));
      host.style.left = newLeft + "px";
      host.style.right = "auto";
      host.style.bottom = newBottom + "px";
    }

    function onEnd() {
      if (!dragging) return;
      dragging = false;
      if (moved) {
        var rect = host.getBoundingClientRect();
        if (rect.left + rect.width / 2 > window.innerWidth / 2) {
          host.style.left = "auto";
          host.style.right = "12px";
        } else {
          host.style.left = "12px";
          host.style.right = "auto";
        }
      }
    }

    host.addEventListener("touchstart", function (e) {
      if (e.touches.length === 1) onStart(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    window.addEventListener("touchmove", function (e) {
      if (dragging && e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    window.addEventListener("touchend", onEnd);

    link.addEventListener("click", function (e) {
      if (moved) {
        e.preventDefault();
        moved = false;
      }
    });

    document.body.appendChild(host);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountHomeButton);
  } else {
    mountHomeButton();
  }
})();
