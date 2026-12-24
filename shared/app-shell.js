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
  var syncUrl = (scriptEl && scriptEl.getAttribute("data-sync")) || "";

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

    function writeCol(colPath, map, skipSync) {
      try {
        localStorage.setItem(DB_PREFIX + colPath, JSON.stringify(map));
      } catch (e) {
        console.warn("[app-shell] localStorage yazma hatası:", e);
      }
      if (!skipSync && syncApi) syncApi.markDirty(colPath);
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

    // ---- 1B. İSTEĞE BAĞLI BULUT EŞİTLEME (yalnız data-sync tanımlı ve sunuculu ortamlarda; GitHub Pages'te kapalı) ----
    var syncApi = null;
    var isStaticHost = /\.github\.io$/i.test(location.hostname || "");
    if (syncUrl && /^https?:/.test(location.protocol) && !isStaticHost) {
      var PIN_KEY = "claudedb-pin:" + appSlug;
      var SHARED_PIN_KEY = "claudedb-pin:shared";
      var DIRTY_KEY = "claudedb-dirty:" + appSlug;
      var LAST_KEY = "claudedb-sync:" + appSlug;
      var pushTimer = null;
      var syncing = false;
      var lastPullAt = 0;
      var syncBannerHost = null;

      function getPin() {
        try {
          return localStorage.getItem(PIN_KEY) || localStorage.getItem(SHARED_PIN_KEY) || localStorage.getItem("claudedb-pin:ev-sporu-defteri") || "";
        } catch (e) { return ""; }
      }
      function setPin(v) {
        try {
          if (v) {
            localStorage.setItem(PIN_KEY, v);
            localStorage.setItem(SHARED_PIN_KEY, v);
          } else {
            localStorage.removeItem(PIN_KEY);
          }
        } catch (e) {}
      }
      function getDirty() {
        try {
          var arr = JSON.parse(localStorage.getItem(DIRTY_KEY) || "[]");
          return Array.isArray(arr) ? arr : [];
        } catch (e) { return []; }
      }
      function setDirty(arr) { try { localStorage.setItem(DIRTY_KEY, JSON.stringify(arr)); } catch (e) {} }
      function getLast() { try { return localStorage.getItem(LAST_KEY) || ""; } catch (e) { return ""; } }
      function setLast(v) { try { localStorage.setItem(LAST_KEY, v || ""); } catch (e) {} }

      function notifyAllCol(colPath, colMap) {
        var cList = colListeners[colPath];
        if (cList && cList.length) {
          var cSnap = makeColSnap(colMap);
          cList.slice().forEach(function (fn) { try { fn(cSnap); } catch (e) {} });
        }
        Object.keys(docListeners).forEach(function (fullKey) {
          if (fullKey.indexOf(colPath + "/") === 0) {
            var docId = fullKey.slice(colPath.length + 1);
            var dSnap = makeDocSnap(docId, colMap[docId]);
            docListeners[fullKey].slice().forEach(function (fn) { try { fn(dSnap); } catch (e) {} });
          }
        });
      }

      function pushDirty(forceAll) {
        var pin = getPin();
        if (!pin) return Promise.resolve({ ok: false, reason: "no_pin" });
        var colsToSend = {};
        var list = forceAll ? null : getDirty();
        if (forceAll) {
          for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (k && k.indexOf(DB_PREFIX) === 0) {
              var col = k.slice(DB_PREFIX.length);
              colsToSend[col] = readCol(col);
            }
          }
        } else {
          if (!list.length) return Promise.resolve({ ok: true, skipped: true });
          list.forEach(function (col) { colsToSend[col] = readCol(col); });
        }
        if (!Object.keys(colsToSend).length) return Promise.resolve({ ok: true, skipped: true });
        return fetch(syncUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-sync-pin": pin },
          body: JSON.stringify({ cols: colsToSend })
        }).then(function (r) {
          if (r.status === 401) return { ok: false, auth: true };
          if (!r.ok) return { ok: false };
          return r.json().then(function (j) {
            setDirty([]);
            if (j && j.updatedAt) setLast(j.updatedAt);
            return { ok: true, count: j && j.count, updatedAt: j && j.updatedAt };
          });
        }).catch(function () { return { ok: false, offline: true }; });
      }

      function hasAnyLocalData() {
        try {
          for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (!k || k.indexOf(DB_PREFIX) !== 0) continue;
            var map = readCol(k.slice(DB_PREFIX.length));
            var ids = Object.keys(map);
            if (!ids.length) continue;
            if (ids.length === 1 && ids[0] === "kayit" && map.kayit && map.kayit.v && !Object.keys(map.kayit.v).length) continue;
            return true;
          }
        } catch (e) {}
        return false;
      }

      function pullCloud(explicitPin, reloadOnFirst) {
        var pin = explicitPin != null ? String(explicitPin).trim() : getPin();
        if (!pin || syncing) return Promise.resolve({ ok: false, reason: pin ? "busy" : "no_pin" });
        syncing = true;
        var hadLocal = hasAnyLocalData();
        var pre = (!explicitPin && getDirty().length) ? pushDirty(false) : Promise.resolve({ ok: true });
        return pre.then(function () {
          return fetch(syncUrl, {
            method: "GET",
            headers: { "x-sync-pin": pin },
            cache: "no-store"
          });
        }).then(function (r) {
          if (r.status === 401) return { ok: false, auth: true };
          if (!r.ok) return { ok: false };
          return r.json().then(function (j) {
            if (explicitPin) setPin(pin);
            var cols = (j && j.cols) || {};
            var colNames = Object.keys(cols);
            var count = 0;
            colNames.forEach(function (col) {
              var remoteMap = cols[col];
              if (!remoteMap || typeof remoteMap !== "object") return;
              var localMap = readCol(col);
              var merged = Object.assign({}, localMap, remoteMap);
              if (remoteMap.kayit && (!remoteMap.kayit.v || !Object.keys(remoteMap.kayit.v).length) && localMap.kayit && localMap.kayit.v && Object.keys(localMap.kayit.v).length) {
                merged.kayit = localMap.kayit;
              }
              writeCol(col, merged, true);
              if (merged.kayit && merged.kayit.v && typeof merged.kayit.v === "object") {
                count += Object.keys(merged.kayit.v).length;
              } else {
                count += Object.keys(merged).length;
              }
              notifyAllCol(col, merged);
            });
            lastPullAt = Date.now();
            if (j && j.updatedAt) setLast(j.updatedAt);
            removeBanner();
            try {
              window.dispatchEvent(new CustomEvent("claudedb-pulled", { detail: { app: appSlug, count: count, updatedAt: j && j.updatedAt } }));
            } catch (e) {}
            if (reloadOnFirst && !hadLocal && count > 0) {
              setTimeout(function () { location.reload(); }, 180);
            }
            return { ok: true, count: count, updatedAt: j && j.updatedAt };
          });
        }).catch(function () {
          return { ok: false, offline: true };
        }).finally(function () {
          syncing = false;
        });
      }

      function removeBanner() {
        if (syncBannerHost && syncBannerHost.parentNode) syncBannerHost.parentNode.removeChild(syncBannerHost);
        syncBannerHost = null;
      }

      function mountSyncBanner(forceShow) {
        if (!document.body || syncBannerHost) return;
        if (!forceShow && getPin()) return;
        try { if (!forceShow && sessionStorage.getItem("sync-banner-hide:" + appSlug)) return; } catch (e) {}

        var host = document.createElement("div");
        host.id = "uygulamalarim-sync-host";
        host.style.cssText = "position:fixed;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top,0px));z-index:2147483641;max-width:440px;margin:0 auto;";
        var sh = host.attachShadow({ mode: "open" });
        sh.innerHTML =
          '<style>' +
          '.box{background:rgba(20,27,45,.96);color:#E8ECF6;border:1.5px solid #4ADE80;border-radius:14px;padding:12px 14px;box-shadow:0 12px 30px rgba(0,0,0,.45);font:14px/1.4 -apple-system,BlinkMacSystemFont,sans-serif;display:grid;gap:8px;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);}' +
          '.top{display:flex;justify-content:space-between;align-items:center;gap:8px;}' +
          'b{font-size:14.5px;}' +
          '.x{background:transparent;border:0;color:#9AA4BF;font-size:18px;padding:2px 6px;cursor:pointer;}' +
          '.row{display:flex;gap:8px;}' +
          'input{flex:1;min-width:0;font:600 16px/1.2 -apple-system,sans-serif;padding:9px 11px;border-radius:10px;border:1px solid #354160;background:#0F1422;color:#fff;letter-spacing:2px;}' +
          '.go{background:#4ADE80;color:#0A1410;border:0;border-radius:10px;padding:9px 14px;font:700 14px/1 -apple-system,sans-serif;cursor:pointer;white-space:nowrap;}' +
          '.go:disabled{opacity:.6;}' +
          '.msg{font-size:12.5px;color:#9AA4BF;}' +
          '.msg.err{color:#FCA5A5;}' +
          '</style>' +
          '<div class="box">' +
          '<div class="top"><b>☁️ Kayıtlarını buluttan getir</b><button class="x" aria-label="Kapat">✕</button></div>' +
          '<div class="msg">' + (appSlug === "ev-sporu-defteri"
            ? '4 haneli şifreni 1 kez gir: bütün geçmişin, seviyen ve ağrı kayıtların anında gelir ve telefonla bilgisayar hep eşit kalır.'
            : '4 haneli şifreni 1 kez gir: bütün puanların, seviyelerin ve oyun geçmişin anında gelir; telefonla bilgisayar hep eşit kalır.') + '</div>' +
          '<form class="row"><input type="password" inputmode="numeric" maxlength="12" placeholder="Şifre" autocomplete="one-time-code"><button class="go" type="submit">Bağlan</button></form>' +
          '<div class="msg st" hidden></div>' +
          '</div>';

        var form = sh.querySelector("form");
        var inp = sh.querySelector("input");
        var btn = sh.querySelector(".go");
        var st = sh.querySelector(".st");
        sh.querySelector(".x").addEventListener("click", function () {
          try { sessionStorage.setItem("sync-banner-hide:" + appSlug, "1"); } catch (e) {}
          removeBanner();
        });
        form.addEventListener("submit", function (e) {
          e.preventDefault();
          var v = (inp.value || "").trim();
          if (!v) { inp.focus(); return; }
          btn.disabled = true; btn.textContent = "Bağlanıyor…";
          st.hidden = false; st.className = "msg st"; st.textContent = "Buluttan kayıtlar alınıyor…";
          pullCloud(v, true).then(function (res) {
            if (res && res.ok) {
              st.textContent = "✓ " + (res.count || 0) + " kayıt yüklendi! Yenileniyor…";
              setTimeout(function () { location.reload(); }, 250);
            } else if (res && res.auth) {
              btn.disabled = false; btn.textContent = "Bağlan";
              st.className = "msg st err"; st.textContent = "Şifre hatalı, tekrar dene.";
            } else {
              btn.disabled = false; btn.textContent = "Bağlan";
              st.className = "msg st err"; st.textContent = "Bağlantı kurulamadı; internetini kontrol et.";
            }
          });
        });

        document.body.appendChild(host);
        syncBannerHost = host;
      }

      syncApi = {
        markDirty: function (colPath) {
          var list = getDirty();
          if (list.indexOf(colPath) === -1) { list.push(colPath); setDirty(list); }
          if (!getPin()) return;
          clearTimeout(pushTimer);
          pushTimer = setTimeout(function () { pushDirty(false); }, 1200);
        },
        pull: function () { return pullCloud(null, false); },
        pushAll: function () { return pushDirty(true); },
        openPrompt: function () { mountSyncBanner(true); },
        status: function () {
          return { connected: !!getPin(), dirty: getDirty().length, last: getLast() };
        },
        disconnect: function () { setPin(""); setDirty([]); }
      };

      window.__CLOUD_SYNC = syncApi;

      if (getPin()) {
        setTimeout(function () { pullCloud(null, false); }, 250);
      } else {
        if (document.readyState === "loading") {
          document.addEventListener("DOMContentLoaded", function () { mountSyncBanner(false); });
        } else {
          mountSyncBanner(false);
        }
      }

      document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "visible" && getPin() && Date.now() - lastPullAt > 30000) {
          pullCloud(null, false);
        }
      });
    }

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

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountHomeButton);
  } else {
    mountHomeButton();
  }
})();
