// Diagnosis lebar ponsel: mencari elemen yang melewati lebar viewport dan TIDAK berada di dalam wadah
// gulir (overflow auto/scroll/hidden) — itulah yang membuat halaman bisa digeser ke samping.
// Templat skill quilvian-testing; salin ke test-with-agy/scripts/ di samping <awalan>-lib.mjs.
//
//   MSYS_NO_PATHCONV=1 node test-with-agy/scripts/<awalan>-diag-mobile.mjs "/self-services" '[data-testid="self-service-workspace"]'
//
// Argumen: 1) path halaman (wajib diawali /), 2) selector akar (bawaan "main"), 3) lebar (bawaan 390).
// Keluaran: JSON { vw, rootScroll, rootClient, offenders[] } + screenshot diag.png. Lulus bila offenders kosong.
import { existsSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Lib dicari dari awalan nama berkas ini sendiri: <awalan>-diag-mobile.mjs → <awalan>-lib.mjs.
// (Folder test-with-agy/scripts berisi lib tugas lain, jadi jangan memilih *-lib.mjs sembarang.)
const selfFile = fileURLToPath(import.meta.url);
const prefix = basename(selfFile).replace(/-diag-mobile\.mjs$/, "");
const libPath = join(dirname(selfFile), `${prefix}-lib.mjs`);
if (!existsSync(libPath)) throw new Error(`Salin cdp-lib.mjs sebagai ${prefix}-lib.mjs di folder yang sama lebih dulu.`);
const { BASE, connect } = await import(pathToFileURL(libPath).href);

const path = process.argv[2] || "/";
const rootSelector = process.argv[3] || "main";
const width = Number(process.argv[4] || 390);

const ctx = await connect("diag-mobile");
const { page, waitIdle } = ctx;
await page.setViewportSize({ width, height: 844 });
await page.goto(`${BASE}${path}`, { waitUntil: "domcontentloaded", timeout: 90000 });
await page.locator(rootSelector).first().waitFor({ timeout: 60000 });
await waitIdle(2500);

const report = await page.evaluate((selector) => {
  const root = document.querySelector(selector);
  const vw = document.documentElement.clientWidth;
  const clippedByAncestor = (el) => {
    for (let p = el.parentElement; p && p !== root.parentElement; p = p.parentElement) {
      const ox = getComputedStyle(p).overflowX;
      if (["auto", "scroll", "hidden", "clip"].includes(ox) && p.getBoundingClientRect().right <= vw + 2) return true;
    }
    return false;
  };
  const offenders = [];
  root.querySelectorAll("*").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.right <= vw + 2 || clippedByAncestor(el)) return;
    const cs = getComputedStyle(el);
    offenders.push({
      tag: el.tagName.toLowerCase(),
      cls: String(el.className || "").slice(0, 80),
      testid: el.getAttribute("data-testid") || "",
      width: Math.round(r.width),
      right: Math.round(r.right),
      display: cs.display,
      alignSelf: cs.alignSelf,
    });
  });
  return { vw, rootScroll: root.scrollWidth, rootClient: root.clientWidth, offenders: offenders.slice(0, 25) };
}, rootSelector);

console.log(JSON.stringify(report, null, 2));
console.log(report.offenders.length === 0 ? "LULUS: tidak ada elemen yang melebarkan halaman." : `GAGAL: ${report.offenders.length} elemen melebar (lihat daftar).`);
await ctx.shot("diag");
await page.setViewportSize({ width: 1440, height: 900 });
process.exit(0);
