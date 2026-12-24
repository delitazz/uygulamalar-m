import crypto from "node:crypto";
import { get, put } from "@vercel/blob";
import { metric } from "@vercel/functions";

const BLOB_PATH = "beyin-oyunlari/db.json";
const ALLOWED_COLS = new Set(["data/users/kullanici"]);

function jsonRes(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, max-age=0"
    }
  });
}

function checkPin(request) {
  const expected = String(process.env.EV_SYNC_PIN || "").trim();
  const provided = String(request.headers.get("x-sync-pin") || "").trim();
  if (!expected || !provided) return false;
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(provided, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function mergeBeyinV(a, b, aTime = 0, bTime = 0) {
  const out = { ...(a && typeof a === "object" ? a : {}) };
  const inc = b && typeof b === "object" ? b : {};
  const newer = bTime >= aTime;

  for (const [k, bv] of Object.entries(inc)) {
    const av = out[k];
    if (av === undefined || av === null) {
      out[k] = bv;
      continue;
    }
    if (/^(rekor-|seviye-)/.test(k)) {
      out[k] = Math.max(+av || 0, +bv || 0);
    } else if (/^gordu-deste-/.test(k)) {
      if (Array.isArray(bv) && Array.isArray(av)) {
        if (bv.length > av.length) out[k] = bv;
        else if (bv.length === av.length && (newer || (+bv[0] || 0) > (+av[0] || 0))) out[k] = bv;
      } else if (Array.isArray(bv)) {
        out[k] = bv;
      }
    } else if (/^(gecmis-|bpg-|gordu-)/.test(k)) {
      if (Array.isArray(bv)) {
        if (!Array.isArray(av) || bv.length > av.length || (bv.length === av.length && newer)) {
          out[k] = bv;
        }
      }
    } else if (k === "gunluk") {
      const days = { ...(av && typeof av === "object" ? av : {}) };
      for (const [d, bd] of Object.entries(bv || {})) {
        const ad = days[d];
        if (!ad) {
          days[d] = bd;
          continue;
        }
        const pick = (bd.n || 0) > (ad.n || 0) ? { ...ad, ...bd } : { ...bd, ...ad };
        pick.n = Math.max(ad.n || 0, bd.n || 0);
        pick.ms = Math.max(ad.ms || 0, bd.ms || 0);
        if (ad.total != null || bd.total != null) {
          pick.total = Math.max(ad.total || 0, bd.total || 0);
        }
        days[d] = pick;
      }
      out[k] = days;
    } else if (k === "sesSeviye" || k === "sessiz" || k === "karisikSayi2") {
      if (newer) out[k] = bv;
    }
  }

  const ag = Array.isArray(a?.beyinGecmis) ? a.beyinGecmis : [];
  const bg = Array.isArray(inc.beyinGecmis) ? inc.beyinGecmis : [];
  if (bg.length > ag.length || (bg.length === ag.length && bg.length > 0 && newer)) {
    out.beyinGecmis = bg;
    if (inc.beyinPuani != null) out.beyinPuani = inc.beyinPuani;
  } else if (out.beyinPuani == null && inc.beyinPuani != null) {
    out.beyinPuani = inc.beyinPuani;
  }

  return out;
}

function mergeKayitDoc(existingDoc, incomingDoc) {
  if (!existingDoc || typeof existingDoc !== "object") return incomingDoc;
  if (!incomingDoc || typeof incomingDoc !== "object") return existingDoc;
  const av = existingDoc.v && typeof existingDoc.v === "object" ? existingDoc.v : {};
  const bv = incomingDoc.v && typeof incomingDoc.v === "object" ? incomingDoc.v : {};
  if (!Object.keys(bv).length && Object.keys(av).length) return existingDoc;
  const aTime = Number(existingDoc.t) || 0;
  const bTime = Number(incomingDoc.t) || 0;
  return {
    ...existingDoc,
    ...incomingDoc,
    t: Math.max(aTime, bTime, Date.now()),
    v: mergeBeyinV(av, bv, aTime, bTime)
  };
}

async function readCloud() {
  try {
    const res = await get(BLOB_PATH, { access: "private", useCache: false });
    if (!res || res.statusCode !== 200 || !res.stream) {
      return { version: 1, updatedAt: null, cols: {} };
    }
    const text = await new Response(res.stream).text();
    const parsed = JSON.parse(text);
    if (parsed && typeof parsed === "object" && parsed.cols && typeof parsed.cols === "object") {
      return parsed;
    }
    return { version: 1, updatedAt: null, cols: {} };
  } catch (err) {
    if (err && (err.status === 404 || /not found/i.test(String(err.message || "")))) {
      return { version: 1, updatedAt: null, cols: {} };
    }
    throw err;
  }
}

function countKayitKeys(cols) {
  const kayit = cols?.["data/users/kullanici"]?.kayit;
  if (kayit && kayit.v && typeof kayit.v === "object") {
    return Object.keys(kayit.v).length;
  }
  let count = 0;
  for (const map of Object.values(cols || {})) {
    if (map && typeof map === "object") count += Object.keys(map).length;
  }
  return count;
}

export async function GET(request) {
  const t0 = performance.now();
  let outcome = "error";
  try {
    if (!checkPin(request)) {
      outcome = "unauthorized";
      return jsonRes({ error: "Geçersiz şifre" }, 401);
    }
    const data = await readCloud();
    const count = countKayitKeys(data.cols);
    outcome = "success";
    return jsonRes({ ok: true, updatedAt: data.updatedAt || null, count, cols: data.cols || {} });
  } catch (err) {
    console.error("[beyin-sync] GET error:", err);
    return jsonRes({ error: "Bulut okunamadı" }, 500);
  } finally {
    metric("beyin_sync.requests", 1, { method: "GET", outcome });
    metric("beyin_sync.duration_ms", Math.round(performance.now() - t0), { method: "GET", outcome });
  }
}

export async function POST(request) {
  const t0 = performance.now();
  let outcome = "error";
  try {
    if (!checkPin(request)) {
      outcome = "unauthorized";
      return jsonRes({ error: "Geçersiz şifre" }, 401);
    }
    let body;
    try {
      body = await request.json();
    } catch {
      outcome = "bad_request";
      return jsonRes({ error: "Geçersiz JSON" }, 400);
    }
    if (!body || typeof body !== "object" || !body.cols || typeof body.cols !== "object") {
      outcome = "bad_request";
      return jsonRes({ error: "cols alanı gerekli" }, 400);
    }

    const current = body.replace === true ? { version: 1, updatedAt: null, cols: {} } : await readCloud();
    const cols = current.cols && typeof current.cols === "object" ? current.cols : {};

    let mergedCols = 0;
    for (const [col, map] of Object.entries(body.cols)) {
      if (!ALLOWED_COLS.has(col) || !map || typeof map !== "object" || Array.isArray(map)) continue;
      if (body.replace === true) {
        cols[col] = map;
      } else {
        const dest = cols[col] && typeof cols[col] === "object" ? cols[col] : {};
        for (const [docId, val] of Object.entries(map)) {
          if (val === null) continue;
          if (docId === "kayit") {
            dest[docId] = mergeKayitDoc(dest[docId], val);
          } else {
            dest[docId] = val;
          }
        }
        cols[col] = dest;
      }
      mergedCols++;
    }

    const updatedAt = new Date().toISOString();
    const nextDoc = { version: 1, updatedAt, cols };
    await put(BLOB_PATH, JSON.stringify(nextDoc), {
      access: "private",
      allowOverwrite: true,
      contentType: "application/json; charset=utf-8"
    });

    const count = countKayitKeys(cols);
    outcome = "success";
    return jsonRes({ ok: true, updatedAt, mergedCols, count });
  } catch (err) {
    console.error("[beyin-sync] POST error:", err);
    return jsonRes({ error: "Buluta yazılamadı" }, 500);
  } finally {
    metric("beyin_sync.requests", 1, { method: "POST", outcome });
    metric("beyin_sync.duration_ms", Math.round(performance.now() - t0), { method: "POST", outcome });
  }
}
