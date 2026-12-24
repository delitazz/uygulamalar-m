import crypto from "node:crypto";
import { get, put } from "@vercel/blob";
import { metric } from "@vercel/functions";

const BLOB_PATH = "ev-sporu/db.json";
const ALLOWED_COLS = new Set([
  "gunler",
  "salon",
  "salonagri",
  "kilo",
  "aktivite",
  "agri",
  "ayz",
  "test",
  "haftalik",
  "nefes",
  "trekking",
  "degerlendirme",
  "ayarlar",
  "plan",
  "menu",
  "hata"
]);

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

export async function GET(request) {
  const t0 = performance.now();
  let outcome = "error";
  try {
    if (!checkPin(request)) {
      outcome = "unauthorized";
      return jsonRes({ error: "Geçersiz şifre" }, 401);
    }
    const data = await readCloud();
    let count = 0;
    for (const map of Object.values(data.cols || {})) {
      if (map && typeof map === "object") count += Object.keys(map).length;
    }
    outcome = "success";
    return jsonRes({ ok: true, updatedAt: data.updatedAt || null, count, cols: data.cols || {} });
  } catch (err) {
    console.error("[ev-sync] GET error:", err);
    return jsonRes({ error: "Bulut okunamadı" }, 500);
  } finally {
    metric("ev_sync.requests", 1, { method: "GET", outcome });
    metric("ev_sync.duration_ms", Math.round(performance.now() - t0), { method: "GET", outcome });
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
          if (val === null) delete dest[docId];
          else dest[docId] = val;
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

    let count = 0;
    for (const map of Object.values(cols)) {
      if (map && typeof map === "object") count += Object.keys(map).length;
    }
    outcome = "success";
    return jsonRes({ ok: true, updatedAt, mergedCols, count });
  } catch (err) {
    console.error("[ev-sync] POST error:", err);
    return jsonRes({ error: "Buluta yazılamadı" }, 500);
  } finally {
    metric("ev_sync.requests", 1, { method: "POST", outcome });
    metric("ev_sync.duration_ms", Math.round(performance.now() - t0), { method: "POST", outcome });
  }
}
