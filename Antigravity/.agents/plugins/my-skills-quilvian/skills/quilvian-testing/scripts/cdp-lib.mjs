// Pustaka uji live Quilvian (Chrome headed lewat CDP). Templat dari skill quilvian-testing.
//
// PAKAI: salin ke QuilvianSystemFrontendDev/test-with-agy/scripts/<awalan>-lib.mjs, lalu dari skrip skenario:
//   import { connect, login, logout, mockJson, fieldIn, pickSelectOption, pickDate, pickTime, localDate } from "./<awalan>-lib.mjs";
//   const ctx = await connect("01-topik");                     // screenshot → test-with-agy/screenshots/<awalan>/01-topik/
//   await logout(ctx); await login(ctx, "hrB_penyetuju");
//   await ctx.check("A01", "P0", "Buka halaman", "Tampil tanpa galat", async () => ({ ok: true, actual: "..." }));
//   ctx.save(); process.exit(0);                               // jendela Chrome dibiarkan terbuka
//
// Lingkungan: AGY_BASE (bawaan http://localhost:3000), AGY_CDP_PORT (bawaan 9340),
// AGY_PREFIX (bawaan = nama berkas lib tanpa "-lib.mjs"), AGY_SLOWMO (bawaan 150 ms).
// Sandi akun TIDAK ditulis di sini; dibaca saat runtime dari berkas data uji lokal.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = dirname(HERE); // .../test-with-agy
export const BASE = process.env.AGY_BASE || "http://localhost:3000";
export const API = process.env.AGY_API || "https://localhost:7184/api";
const PORT = Number(process.env.AGY_CDP_PORT || 9340);
const PREFIX = process.env.AGY_PREFIX || basename(fileURLToPath(import.meta.url)).replace(/-lib\.mjs$/, "");

const readJson = (file) => JSON.parse(readFileSync(join(HERE, file), "utf8"));

/**
 * Akun uji:
 * - "superadmin" (semua izin, tanpa data pegawai) dan kunci lain di wfc-1103-data.json
 *   (mis. "hrB_penyetuju" = punya data pegawai + semua izin).
 * - Kunci UAT pkb ("atasan", "asesor", ...) dari pkb-1123-data.json; sandinya hanya ada di definisi
 *   ACCOUNTS pkb-1123-01-accounts.mjs, dibaca sebagai teks (berkas itu TIDAK diimpor karena
 *   menjalankan pembuatan akun saat dimuat).
 */
export const account = (key) => {
  const wfc = readJson("wfc-1103-data.json").accounts;
  if (key === "superadmin") return wfc.hrA_pembuat;
  if (wfc[key]) return wfc[key];
  const pkb = readJson("pkb-1123-data.json").accounts[key];
  if (!pkb) throw new Error(`Akun uji '${key}' tidak ditemukan`);
  const source = readFileSync(join(HERE, "pkb-1123-01-accounts.mjs"), "utf8");
  const block = source.split(/\n\s*\{\s*\n/).find((part) => part.includes(`email: "${pkb.email}"`)) || "";
  const password = (block.match(/password:\s*"([^"]+)"/) || [])[1];
  if (!password) throw new Error(`Sandi akun uji '${key}' tidak ditemukan`);
  return { ...pkb, password };
};

export async function connect(topic) {
  const dir = join(ROOT, "screenshots", PREFIX, topic);
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`, { slowMo: Number(process.env.AGY_SLOWMO || 150) });
  const context = browser.contexts()[0];
  const page = context.pages().find((p) => p.url().startsWith(BASE)) || context.pages()[0] || (await context.newPage());
  await page.bringToFront();
  // PENGAMAN: setiap POST/PUT/PATCH/DELETE ke API yang tidak ditangani tiruan halaman DIBLOKIR (418) di tingkat
  // context, supaya uji tidak pernah menulis DB walau kasus pemasang tiruan dilewati (ONLY). Rute context tidak
  // terhapus oleh page.unrouteAll(); tiruan halaman memakai route.fallback() sehingga jatuh ke sini. /auth/* lolos.
  const blockedWrites = [];
  await context.unrouteAll({ behavior: "ignoreErrors" });
  await context.route(/\/api\/v1\//, async (route) => {
    const req = route.request();
    const method = req.method();
    if (method === "GET" || method === "OPTIONS" || method === "HEAD" || /\/auth\//.test(req.url())) return route.fallback();
    blockedWrites.push(`${method} ${req.url().replace(/^https?:\/\/[^/]+/, "")}`);
    return route.fulfill({ status: 418, contentType: "application/json", body: JSON.stringify({ success: false, statusCode: 418, message: "DIBLOKIR oleh uji (tidak menulis DB)", data: null }) });
  });
  const net = [];
  const errors = [];
  page.on("response", (res) => {
    const url = res.url();
    if (!url.startsWith(API)) return;
    if (/\/auth\/|notifications|profile-photo|version/.test(url)) return;
    net.push({ method: res.request().method(), status: res.status(), path: url.replace(API, "").split("?")[0] });
  });
  page.on("pageerror", (error) => errors.push(error.message.slice(0, 300)));
  const results = [];

  const waitIdle = async (ms = 1200) => {
    await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(ms);
  };
  const shot = async (name) => {
    const path = join(dir, `${name}.png`);
    await page.screenshot({ path, animations: "disabled", timeout: 30000 }).catch(async () => {
      const cdp = await context.newCDPSession(page);
      const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
      writeFileSync(path, Buffer.from(data, "base64"));
    });
    return `test-with-agy/screenshots/${PREFIX}/${topic}/${name}.png`;
  };
  const mainText = async () =>
    ((await page.evaluate(() => (document.querySelector("main") || document.body).innerText || "")) || "").replace(/\n{2,}/g, "\n");

  /** Satu kasus: fn → { ok, actual, extra }. 5xx, galat halaman, atau pesan Axios di layar = FAIL. */
  const check = async (id, priority, scenario, expected, fn) => {
    net.length = 0;
    errors.length = 0;
    let status = "PASS";
    let actual = "";
    let extra = {};
    try {
      const out = (await fn()) || {};
      actual = out.actual || "Sesuai harapan";
      extra = out.extra || {};
      if (out.ok === false) status = "FAIL";
    } catch (error) {
      status = "FAIL";
      actual = `Galat skrip: ${String(error.message || error).split("\n")[0].slice(0, 240)}`;
    }
    const text = await mainText().catch(() => "");
    const http5xx = net.filter((n) => n.status >= 500).map((n) => `${n.status} ${n.method} ${n.path}`);
    const http4xx = net.filter((n) => n.status >= 400 && n.status < 500).map((n) => `${n.status} ${n.method} ${n.path}`);
    const axiosLeak = /Request failed with status code|Network Error|AxiosError/i.test(text);
    if (http5xx.length || errors.length || axiosLeak) status = "FAIL";
    const screenshot = await shot(id);
    const entry = { id, priority, scenario, expected, actual, status, screenshot, http5xx, http4xx, pageErrors: [...errors], axiosLeak, ...extra };
    results.push(entry);
    appendFileSync(join(dir, "hasil.jsonl"), JSON.stringify(entry) + "\n");
    console.log(`${status} ${id} ${scenario}${status === "PASS" ? "" : ` -> ${actual} ${http5xx.join(",")} ${errors.join(" | ")}`}`);
    return entry;
  };

  const save = () => {
    writeFileSync(join(dir, "hasil.json"), JSON.stringify(results, null, 2));
    const fails = results.filter((r) => r.status !== "PASS").length;
    console.log(`\nSELESAI: ${results.length} kasus, ${results.length - fails} PASS, ${fails} FAIL`);
  };

  return { browser, context, page, dir, net, errors, waitIdle, shot, mainText, check, results, save, blockedWrites };
}

export async function logout(ctx) {
  const { context, page } = ctx;
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" }).catch(() => {});
  await page.evaluate(() => {
    try { localStorage.clear(); sessionStorage.clear(); } catch {}
  }).catch(() => {});
  await context.clearCookies();
}

/** Login lewat form aplikasi. Halaman login butuh izin geolokasi. */
export async function login(ctx, accountKey) {
  const { context, page, waitIdle } = ctx;
  const acc = account(accountKey);
  await context.grantPermissions(["geolocation"], { origin: BASE });
  await context.setGeolocation({ latitude: -6.2216, longitude: 106.8317, accuracy: 30 });
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForTimeout(2500);
  if (page.url().includes("/login")) {
    await page.fill('input[name="email"]', acc.email);
    await page.fill('input[name="password"]', acc.password);
    await page.click('button[type="submit"]');
    await page.waitForURL((url) => !url.pathname.includes("/login"), { timeout: 90000 });
  }
  await waitIdle(2500);
  return acc.email;
}

/**
 * Cegat permintaan dan balas dengan ApiResponse tiruan — dipakai supaya uji tidak menulis database
 * (POST/PUT/DELETE) atau untuk menyuntik data yang belum ada (GET). `captured` menerima { url, body }
 * untuk permintaan non-GET. Lepas dengan `page.unrouteAll({ behavior: "ignoreErrors" })`.
 *   await mockJson(page, /\/leave\/cancellations$/, "POST", () => ({ id: "..." }), captured);
 *   await mockJson(page, /\/leave\/return-to-work\?/, "GET", () => ({ items: [...], totalData: 1, totalPage: 1 }));
 */
export async function mockJson(page, regex, method, responder, captured = []) {
  await page.route(regex, async (route) => {
    const req = route.request();
    if (req.method() !== method) return route.fallback();
    if (method !== "GET") captured.push({ url: req.url().replace(/^https?:\/\/[^/]+/, ""), body: req.postDataJSON() });
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: true, statusCode: 200, message: "MOCK", data: responder(req) }),
    });
  });
}

/** Wadah satu field BaseFormControl di dalam modal yang terbuka, berdasarkan teks label. */
export const fieldIn = (page, label) => page.locator(".modal.show label", { hasText: label }).first().locator("xpath=..");

export async function pickSelectOption(page, label, optionIndex = 0) {
  await fieldIn(page, label).locator('button[aria-haspopup="listbox"]').click();
  const options = page.locator('[role="listbox"] [role="option"]');
  await options.first().waitFor({ timeout: 15000 });
  const count = await options.count();
  await options.nth(Math.min(optionIndex, count - 1)).click();
  return count;
}

const MONTH_NAMES_ID = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

/**
 * Pilih tanggal `isoDate` (YYYY-MM-DD) di FilterDatePicker. Kalender terbuka pada bulan nilai yang sudah
 * terisi (atau bulan ini bila kosong), jadi navigasi dihitung dari bulan yang SEDANG tampil.
 * Tanggal di luar min/max tidak dapat diklik (disabled). Kalender tertutup sendiri setelah memilih;
 * jangan menutupnya dengan Escape karena Escape juga menutup modal induk.
 */
export async function pickDate(page, label, isoDate) {
  const [year, month, day] = String(isoDate).split("-").map(Number);
  await fieldIn(page, label).locator('button[aria-haspopup="dialog"]').click();
  const dialog = page.locator('[role="dialog"][aria-label="Pilih tanggal"]');
  await dialog.waitFor({ timeout: 10000 });
  for (let step = 0; step < 60; step += 1) {
    const monthText = (await dialog.getByLabel("Pilih bulan").first().innerText()).trim();
    const yearText = (await dialog.getByLabel("Pilih tahun").first().innerText()).trim();
    const shownMonth = MONTH_NAMES_ID.findIndex((name) => monthText.startsWith(name)) + 1;
    const diff = (year - Number.parseInt(yearText, 10)) * 12 + (month - shownMonth);
    if (diff === 0) break;
    await dialog.getByLabel(diff > 0 ? "Bulan berikutnya" : "Bulan sebelumnya").click();
  }
  await dialog.locator("button:not([disabled])", { hasText: new RegExp(`^${day}$`) }).first().click();
}

/** Tanggal lokal (YYYY-MM-DD) hari ini + `offsetDays`. */
export const localDate = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const pad = (v) => String(v).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export async function pickTime(page, label, hour, minute = "00") {
  await fieldIn(page, label).locator("button").first().click();
  const dialog = page.locator('[role="dialog"]').filter({ has: page.locator("button", { hasText: "Terapkan" }) }).last();
  await dialog.waitFor({ timeout: 10000 });
  await dialog.getByLabel("Pilih jam").click();
  await page.locator('[role="listbox"][aria-label="Pilih jam"] [role="option"]', { hasText: new RegExp(`^0?${Number(hour)}$`) }).first().click();
  await dialog.getByLabel("Pilih menit").click();
  await page.locator('[role="listbox"][aria-label="Pilih menit"] [role="option"]', { hasText: new RegExp(`^${minute}$`) }).first().click();
  await dialog.locator("button", { hasText: "Terapkan" }).click();
}
