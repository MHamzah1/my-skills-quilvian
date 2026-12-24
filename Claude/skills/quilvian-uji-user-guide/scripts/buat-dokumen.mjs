#!/usr/bin/env node
/**
 * Membuat dokumen uji dari satu berkas JSON: Excel test case, PDF laporan masalah, PDF User Guide, dan video MP4.
 *
 *   node buat-dokumen.mjs <semua|testcase|laporan|guide|video> <data.json> <folder-induk>
 *
 * Mode `semua` memilih sendiri. Masih ada masalah: laporan masalah. Aman: User Guide dan video.
 * Hasilnya masuk ke <folder-induk>/Laporan-Error-<Judul>/ atau <folder-induk>/User-Guide-<Judul>/.
 *
 * Tanpa pustaka npm. PDF dan video memakai Google Chrome (variabel CHROME bila letaknya khusus);
 * video juga memakai ffmpeg (variabel FFMPEG bila tidak ada di PATH).
 * Bentuk data.json ada di references/format-data.md.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, extname, isAbsolute, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import zlib from "node:zlib";

const [mode, dataArg, outArg] = process.argv.slice(2);
const MODE = ["semua", "testcase", "laporan", "guide", "video"];
if (!MODE.includes(mode) || !dataArg || !outArg) {
  console.error(`Pakai: node buat-dokumen.mjs <${MODE.join("|")}> <data.json> <folder-induk>`);
  process.exit(2);
}
const dataPath = resolve(dataArg);
const teks = readFileSync(dataPath, "utf8").replace(/^\uFEFF/, "");
const D = JSON.parse(teks);
if (/(password|kata sandi|sandi)\s*[:=]\s*\S/i.test(teks)) {
  console.error("BERHENTI: data.json tampaknya memuat sandi. Hapus dulu; dokumen tidak boleh memuat sandi.");
  process.exit(1);
}
if (!D.judul) throw new Error("Kolom 'judul' wajib diisi di data.json");
const slugkan = (s) => String(s).replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_|_$/g, "");
const slug = slugkan(D.judul);
let out; // diisi di akhir berkas: satu folder per laporan
const imgDir = resolve(dirname(dataPath), D.folderGambar || ".");
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");

/* ---------- Gambar ---------- */
function gambar(berkas) {
  const path = isAbsolute(berkas) ? berkas : join(imgDir, berkas);
  if (!existsSync(path)) throw new Error(`Gambar tidak ditemukan: ${path}`);
  const b = readFileSync(path);
  if (b.readUInt32BE(0) === 0x89504e47) return { path, w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  for (let i = 2; i < b.length - 9; ) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    if (m === 0xff) { i++; continue; }
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { path, h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error(`Bukan PNG atau JPG yang dikenali: ${path}`);
}
let nomorKlip = 0; // area di luar potongan tidak boleh ikut tampil, karena bisa memuat nama pegawai
// lebar: porsi lebar halaman (0-1), supaya nomor dan garis tetap terbaca pada gambar kecil.
function svg(g, lebar = 1) {
  const { path, w, h } = gambar(g.berkas);
  const [x0, y0, x1, y1] = g.potong || [0, 0, w, h];
  if (x0 < 0 || y0 < 0 || x1 > w || y1 > h || x1 <= x0 || y1 <= y0) throw new Error(`Area potong ${g.berkas} di luar gambar ${w}x${h}`);
  const kotak = g.kotak || [];
  const s = (x1 - x0) / 1356 / lebar;
  const marks = kotak.map(([a, b, c, d], i) => {
    const r = 17 * s, cx = Math.max(a, x0 + r), cy = Math.max(b, y0 + r);
    const no = kotak.length > 1
      ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#e03131"/><text x="${cx}" y="${cy}" font-size="${22 * s}" font-weight="700" fill="#fff" text-anchor="middle" dominant-baseline="central">${i + 1}</text>` : "";
    return `<rect x="${a - 3}" y="${b - 3}" width="${c - a + 6}" height="${d - b + 6}" rx="${8 * s}" fill="none" stroke="#e03131" stroke-width="${4 * s}"/>${no}`;
  }).join("");
  return `<svg viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" style="aspect-ratio:${x1 - x0}/${y1 - y0}"><clipPath id="k${++nomorKlip}"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/></clipPath><image href="${pathToFileURL(path)}" width="${w}" height="${h}" clip-path="url(#k${nomorKlip})"/>${marks}</svg>`;
}

/* ---------- Chrome dan ffmpeg ---------- */
function chrome(args) {
  const env = process.env;
  const kandidat = [env.CHROME,
    ...[env.PROGRAMFILES, env["PROGRAMFILES(X86)"], env.LOCALAPPDATA].filter(Boolean).map((p) => join(p, "Google", "Chrome", "Application", "chrome.exe")),
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"];
  const exe = kandidat.find((p) => p && existsSync(p));
  if (!exe) throw new Error("Google Chrome tidak ditemukan. Isi variabel CHROME dengan letak chrome.exe.");
  // Profil sementara: tidak menyentuh Chrome pengguna yang sedang terbuka.
  const profil = mkdtempSync(join(tmpdir(), "uji-guide-"));
  try {
    execFileSync(exe, ["--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars", "--allow-file-access-from-files",
      ...(process.platform === "linux" ? ["--no-sandbox"] : []), `--user-data-dir=${profil}`, ...args], { stdio: "ignore", timeout: 180000 });
  } finally {
    try { rmSync(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* berkas profil masih dikunci Windows */ }
  }
}

/* ---------- Cetak PDF ---------- */
const FONT = `Poppins,"Segoe UI",Arial,sans-serif`;
const CSS = `@page{size:A4;margin:18mm 17mm;@bottom-left{content:"${D.judul.replace(/["\\]/g, "")}";font:9pt ${FONT};color:#667}@bottom-right{content:counter(page);font:9pt ${FONT};color:#667}}
@page :first{@bottom-left{content:""}@bottom-right{content:""}}
*{box-sizing:border-box}body{font:11pt/1.5 ${FONT};color:#17303a;margin:0;-webkit-print-color-adjust:exact}
h1{font-size:30pt;line-height:1.2;margin:0 0 6mm}h2{font-size:19pt;color:#0b7285;margin:0 0 4mm;break-before:page;break-after:avoid}h3{font-size:13pt;margin:6mm 0 2mm;break-after:avoid}
p{margin:0 0 3mm;white-space:pre-line}ol{margin:2mm 0;padding-left:8mm;break-after:avoid;break-inside:avoid}li{margin-bottom:1.5mm}.satu{break-inside:avoid}
figure{margin:2mm auto 5mm;break-inside:avoid;text-align:center}svg{width:100%;max-height:125mm;border:1px solid #cfdfe3;border-radius:2mm}figcaption{font-size:10pt;color:#52707a;margin-top:1mm}
table{border-collapse:collapse;width:100%;margin:2mm 0 4mm;font-size:10.5pt}th{background:#0b7285;color:#fff;text-align:left}td,th{border:1px solid #cfdfe3;padding:2mm 2.5mm;vertical-align:top}tr{break-inside:avoid}
.note{background:#e8f5f8;border-radius:2mm;padding:3mm 4mm;margin:3mm 0 5mm;break-inside:avoid}
.flow{display:flex;gap:1.5mm;margin:4mm 0;break-inside:avoid}.flow div{flex:1;border:1.5px solid #0b7285;border-radius:2mm;padding:2.5mm;font-size:10pt;line-height:1.35}.flow b{display:block;margin-bottom:1mm}.flow i{align-self:center;font-style:normal;color:#0b7285}
.two{display:flex;gap:5mm;align-items:flex-start;break-inside:avoid}.two figure{flex:1}.two svg{max-height:100mm}
.cover{height:250mm;display:flex;flex-direction:column;justify-content:center}.toc a{color:inherit;text-decoration:none;display:block;padding:1.8mm 0;border-bottom:1px solid #dfe9ec}.toc b{display:inline-block;width:10mm;color:#0b7285}`;
function cetak(nama, isi, judul) {
  const tmp = mkdtempSync(join(tmpdir(), "guide-")), pdf = join(out, nama);
  try {
    writeFileSync(join(tmp, "g.html"), `<!doctype html><html lang="id"><meta charset="utf-8"><title>${esc(judul)}</title>${isi}</html>`);
    rmSync(pdf, { force: true });
    chrome(["--no-pdf-header-footer", `--print-to-pdf=${pdf}`, String(pathToFileURL(join(tmp, "g.html")))]);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
  if (!existsSync(pdf)) throw new Error("Chrome tidak menghasilkan PDF");
  console.log(`PDF   : ${pdf}`);
}

/* ---------- Masalah dan syarat aman ---------- */
const STATUS = ["Lulus", "Lulus dengan catatan", "Gagal", "Belum diuji"];
const TINGKAT = ["Tinggi", "Sedang", "Rendah"];
const CEK = "Perlu pengecekan lanjutan";
const PEMILIK = {
  "Data belum siap": "Admin atau pemilik data",
  "Hak akses belum diatur": "Admin",
  "Aturan proses belum sesuai": "Developer",
  "Fungsi belum berjalan sesuai": "Developer",
  "Tampilan belum sesuai": "Developer",
  [CEK]: "Ditentukan setelah dicek",
  "Aplikasi lambat atau tidak merespons": "Developer dan tim server",
  "Koneksi ke sistem lain bermasalah": "Developer dan tim integrasi",
};
const temuan = (D.temuan || []).map((t, i) => ({ ...t, kode: t.kode || `E-${String(i + 1).padStart(2, "0")}` }));
const terbuka = temuan.filter((t) => !t.selesai);
// Aman: semua aksi utama lulus dan sudah diuji, serta tidak ada masalah Tinggi atau Sedang yang masih terbuka.
function penghalang() {
  const tc = D.testCase || [];
  if (!tc.length) return ["Belum ada test case, jadi belum ada bukti bahwa menu ini aman"];
  return [
    ...tc.filter((t) => t.utama !== false && ["Gagal", "Belum diuji"].includes(t.status)).map((t) => `${t.status}: ${t.skenario}`),
    ...terbuka.filter((t) => t.tingkat !== "Rendah").map((t) => `${t.kode} (${t.tingkat}): ${t.temuan}`),
  ];
}
function periksaStatus() {
  const salah = (D.testCase || []).filter((t) => !STATUS.includes(t.status));
  if (salah.length) throw new Error(`Status tidak dikenal pada: ${salah.map((t) => t.skenario).join("; ")}. Pakai: ${STATUS.join(", ")}`);
  const tingkat = temuan.filter((t) => !TINGKAT.includes(t.tingkat));
  if (tingkat.length) throw new Error(`Tingkat tidak dikenal pada: ${tingkat.map((t) => t.kode).join(", ")}. Pakai: ${TINGKAT.join(", ")}`);
}
// Jenis masalah harus punya bukti, supaya laporan tidak berisi tebakan.
function periksaAnalisis() {
  const kurang = [];
  for (const t of terbuka) {
    if (t.tingkat === "Rendah" && !t.jenis) continue;
    const wajib = ["jenis", ...(t.tingkat === "Rendah" ? [] : ["langkah", "hasil", "harapan", "saran"]),
      ...(t.jenis === CEK ? ["perluDicek"] : ["penyebab", "bukti"]), ...(PEMILIK[t.jenis] === "Developer" ? ["lokasi"] : [])];
    const kosong = wajib.filter((k) => !t[k] || !t[k].length);
    if (t.jenis && !PEMILIK[t.jenis]) kosong.push(`jenis harus salah satu dari: ${Object.keys(PEMILIK).join(", ")}`);
    if (kosong.length) kurang.push(`  - ${t.kode} ${t.temuan}: ${kosong.join(", ")}`);
  }
  if (kurang.length) throw new Error(`Analisis masalah belum lengkap:\n${kurang.join("\n")}`);
}
function laporan() {
  if (!temuan.length && !penghalang().length) throw new Error("Tidak ada masalah untuk dilaporkan");
  periksaAnalisis();
  if ((D.testCase || []).some((t) => t.status === "Gagal") && !terbuka.some((t) => t.tingkat !== "Rendah")) throw new Error("Ada test case Gagal, tetapi belum ada temuan Tinggi atau Sedang yang menganalisisnya");
  const tabel = (kepala, baris, lebar) => `<table>${lebar ? `<colgroup>${lebar.map((w) => `<col style="width:${w}%">`).join("")}</colgroup>` : ""}<tr>${kepala.map((x) => `<th>${esc(x)}</th>`).join("")}</tr>${baris.map((b) => `<tr>${b.map((c) => `<td>${rich(c ?? "-")}</td>`).join("")}</tr>`).join("")}</table>`;
  const utama = TINGKAT.slice(0, 2).flatMap((k) => terbuka.filter((t) => t.tingkat === k));
  const kecil = terbuka.filter((t) => t.tingkat === "Rendah"), beres = temuan.filter((t) => t.selesai);
  const belum = (D.testCase || []).filter((t) => t.status === "Belum diuji"), data = (D.masterData || []).filter((m) => m.status !== "Siap");
  const jumlah = Object.keys(PEMILIK).map((j) => [j, utama.filter((t) => t.jenis === j)]).filter(([, x]) => x.length);
  const butir = (label, v) => (v && v.length ? `<p${Array.isArray(v) && v.length > 1 ? ' class="l"' : ""}><b>${label}:</b> ${Array.isArray(v) && v.length > 1 ? `</p><ol>${v.map((x) => `<li>${rich(x)}</li>`).join("")}</ol>` : `${rich(v)}</p>`}` : "");
  const rinci = (t) => {
    const g = [].concat(t.gambar || []);
    g.forEach((b, i) => copyFileSync(gambar(b).path, join(out, `${t.kode}_${slugkan(t.temuan).slice(0, 60)}${g.length > 1 ? `_${i + 1}` : ""}${extname(b).toLowerCase()}`)));
    return `<section><h3>${esc(t.kode)} ${rich(t.temuan)}</h3><p class="tag"><span class="j${Object.keys(PEMILIK).indexOf(t.jenis)}">${esc(t.jenis)}</span> Prioritas ${esc(t.tingkat.toLowerCase())}. Diperbaiki oleh: ${esc(t.pemilik || PEMILIK[t.jenis])}</p>
${butir("Menu", t.menu)}${butir("Langkah", t.langkah)}${butir("Hasil", t.hasil)}${butir("Seharusnya", t.harapan)}${butir(t.jenis === CEK ? "Dugaan penyebab" : "Penyebab", t.penyebab)}${butir("Bukti", t.bukti)}${butir("Lokasi kode", t.lokasi)}${butir("Yang masih harus dicek", t.perluDicek)}${butir("Saran perbaikan", t.saran)}${butir("Rekaman", t.rekaman)}
${g.map((b) => `<figure>${svg({ berkas: b })}</figure>`).join("")}</section>`;
  };
  cetak(`Laporan_Error_${slug}.pdf`, `<style>${CSS}h2{break-before:auto;margin-top:9mm}section{margin-bottom:7mm}section svg{max-height:75mm}.tag,.l{break-after:avoid}.tag{color:#52707a}.tag span{color:#fff;border-radius:1mm;padding:.6mm 2mm;font-weight:700}.j0,.j1{background:#b35c00}.j2,.j3{background:#c92a2a}.j4{background:#1971c2}.j5{background:#5c6b70}.j6,.j7{background:#6741d9}ol{margin:0 0 3mm}</style><body>
<h1>Laporan Error<br>${esc(D.judul)}</h1><p>${esc([D.sistem, D.tanggal].filter(Boolean).join("\n"))}</p>
<p>${utama.length ? `Ada ${utama.length} masalah yang harus ditangani.` : "Tidak ada masalah prioritas tinggi atau sedang, tetapi pengujian belum tuntas."} User Guide belum dibuat sampai menu ini aman.</p>
${utama.length ? tabel(["Jenis error", "Jumlah", "Kode", "Yang menangani"], jumlah.map(([j, x]) => [j, x.length, x.map((t) => t.kode).join(", "), PEMILIK[j]]), [34, 10, 30, 26]) + tabel(["Kode", "Masalah", "Jenis", "Prioritas"], utama.map((t) => [t.kode, t.temuan, t.jenis, t.tingkat]), [10, 50, 25, 15]) + `<h2>Rincian masalah</h2>${utama.map(rinci).join("")}` : ""}
${data.length ? `<h2>Data yang belum siap</h2>${tabel(["Data", "Status", "Kondisi", "Tindakan"], data.map((m) => [m.data, m.status, m.kondisi, m.tindakan]))}` : ""}
${kecil.length ? `<h2>Perbaikan kecil</h2>${tabel(["Kode", "Masalah", "Menu", "Saran"], kecil.map((t) => [t.kode, t.temuan, t.menu, t.saran]))}` : ""}
${beres.length ? `<h2>Sudah diperbaiki</h2>${tabel(["Kode", "Masalah", "Hasil uji ulang"], beres.map((t) => [t.kode, t.temuan, t.selesai]))}` : ""}
${belum.length ? `<h2>Belum diuji</h2>${tabel(["Menu", "Skenario", "Alasan"], belum.map((t) => [t.menu, t.skenario, t.aktual]))}` : ""}
${D.dataTertinggal?.length ? `<h2>Data uji yang tertinggal</h2>${tabel(["Jenis", "Nomor", "Status"], D.dataTertinggal.map((t) => [t.jenis, t.nomor, t.status]))}` : ""}</body>`, `Laporan Error ${D.judul}`);
}

/* ---------- User Guide ---------- */
function blok(b) {
  if (b.teks) return `<p>${rich(b.teks)}</p>`;
  if (b.subjudul) return `<h3>${rich(b.subjudul)}</h3>`;
  if (b.langkah) return `<ol start="${b.mulai || 1}">${b.langkah.map((x) => `<li>${rich(x)}</li>`).join("")}</ol>`;
  if (b.catatan) return `<div class="note"><b>${esc(b.label || "Catatan")}.</b> ${rich(b.catatan)}</div>`;
  if (b.gambar) return `<figure style="width:${esc(b.gambar.lebar || "100%")}">${svg(b.gambar, (parseFloat(b.gambar.lebar) || 100) / 100)}<figcaption>${rich(b.gambar.keterangan)}</figcaption></figure>`;
  if (b.berdampingan) return `<div class="two">${b.berdampingan.map((g) => `<figure>${svg(g, 0.48)}<figcaption>${rich(g.keterangan)}</figcaption></figure>`).join("")}</div>`;
  if (b.tabel) return `<table><tr>${b.tabel.kepala.map((x) => `<th>${rich(x)}</th>`).join("")}</tr>${b.tabel.baris.map((r) => `<tr>${r.map((c) => `<td>${rich(c)}</td>`).join("")}</tr>`).join("")}</table>`;
  if (b.alur) return `<div class="flow">${b.alur.map(([a, c]) => `<div><b>${rich(a)}</b>${rich(c)}</div>`).join("<i>&#8594;</i>")}</div>`;
  throw new Error(`Jenis blok tidak dikenal: ${Object.keys(b).join(", ")}`);
}
// User Guide dibaca client (pengguna rumah sakit), jadi istilah dan catatan tim teknis ditolak.
// Teks **tebal** dilewati karena berisi nama tombol atau menu persis seperti di layar.
const TEKNIS = /\b(database|basis data|api|endpoint|back-?end|front-?end|server|localhost|staging|runtime|workflow|query|payload|null|bug|error|debug|deploy|skrip|script|super ?admin|data uji|testing|test case|tc-\d+|master data|validasi)\b/gi;
function periksaBahasa(bab) {
  const boleh = (D.guide.istilahDiizinkan || []).map((x) => x.toLowerCase()), temu = [];
  const telusur = (v, letak, kunci) => {
    if (typeof v === "string") {
      if (["berkas", "lebar"].includes(kunci)) return;
      const kata = (v.replace(/\*\*.+?\*\*/g, " ").match(TEKNIS) || []).filter((k) => !boleh.includes(k.toLowerCase()));
      if (kata.length) temu.push(`  - Bab "${letak}": ${[...new Set(kata)].join(", ")} -> "${v.slice(0, 90)}"`);
    } else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) telusur(x, letak, k);
  };
  bab.forEach((b) => telusur(b, b.judul));
  if (temu.length) throw new Error(`User Guide untuk client masih memuat istilah teknis. Ganti dengan bahasa sehari-hari:\n${temu.join("\n")}`);
}
// Subjudul, langkah, dan gambarnya disatukan supaya tidak terpisah halaman.
function susun(isi) {
  const hasil = [];
  for (let i = 0; i < isi.length; i++) {
    let j = i;
    if (isi[j].subjudul) j++;
    if ((isi[j]?.langkah || isi[j]?.teks) && (isi[j + 1]?.gambar || isi[j + 1]?.berdampingan)) {
      hasil.push(`<div class="satu">${isi.slice(i, j + 2).map(blok).join("")}</div>`);
      i = j + 1;
    } else hasil.push(blok(isi[i]));
  }
  return hasil.join("");
}
function guide() {
  const bab = D.guide?.bab;
  if (!bab?.length) throw new Error("guide.bab kosong di data.json");
  periksaBahasa(bab);
  cetak(`User_Guide_${slug}.pdf`, `<style>${CSS}</style><body>
<div class="cover"><h1>Panduan Pengguna<br>${esc(D.judul)}</h1><p>${esc([D.guide.untuk && `Disusun untuk ${D.guide.untuk}`, D.sistem, D.tanggal].filter(Boolean).join("\n"))}</p><div class="toc">${bab.map((b, i) => `<a href="#b${i}"><b>${i + 1}</b>${esc(b.judul)}</a>`).join("")}</div></div>
${bab.map((b, i) => `<h2 id="b${i}">${i + 1}. ${esc(b.judul)}</h2>${susun(b.isi)}`).join("")}</body>`, D.judul);
}

/* ---------- Excel test case ---------- */
const huruf = (i) => (i < 26 ? "" : String.fromCharCode(64 + Math.floor(i / 26))) + String.fromCharCode(65 + (i % 26));
function lembar(kepala, baris, lebar, { beku = 1, cf = "", extra = "", filter = true } = {}) {
  const sel = (v, r, c, s) => v && typeof v === "object"
    ? `<c r="${huruf(c)}${r}" s="${s}"><f>${esc(v.f)}</f><v>${v.v}</v></c>`
    : `<c r="${huruf(c)}${r}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${esc(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")}</t></is></c>`;
  const semua = [kepala, ...baris];
  const akhir = `${huruf(kepala.length - 1)}${semua.length}`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ${beku > 1 ? `xSplit="${beku}" ` : ""}ySplit="1" topLeftCell="${huruf(beku > 1 ? beku : 0)}2" activePane="${beku > 1 ? "bottomRight" : "bottomLeft"}" state="frozen"/></sheetView></sheetViews><cols>${lebar.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${semua.map((r, i) => `<row r="${i + 1}">${r.map((v, c) => sel(v, i + 1, c, i ? 2 : 1)).join("")}</row>`).join("")}</sheetData>${filter ? `<autoFilter ref="A1:${akhir}"/>` : ""}${cf}${extra}</worksheet>`;
}
const aturan = (rng, peta) => `<conditionalFormatting sqref="${rng}">${peta.map(([v, d], i) => `<cfRule type="cellIs" dxfId="${d}" priority="${i + 1}" operator="equal"><formula>"${v}"</formula></cfRule>`).join("")}</conditionalFormatting>`;
function zip(berkas) {
  const lokal = [], pusat = []; let pos = 0;
  for (const [nama, isi] of berkas) {
    const n = Buffer.from(nama), raw = Buffer.from(isi), z = zlib.deflateRawSync(raw), h = Buffer.alloc(30), c = Buffer.alloc(46);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(8, 8); h.writeUInt16LE(0x21, 12);
    h.writeUInt32LE(crc(raw), 14); h.writeUInt32LE(z.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); h.copy(c, 6, 4, 30); c.writeUInt32LE(pos, 42);
    lokal.push(h, n, z); pusat.push(c, n); pos += 30 + n.length + z.length;
  }
  const p = Buffer.concat(pusat), e = Buffer.alloc(22);
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(berkas.length, 8); e.writeUInt16LE(berkas.length, 10); e.writeUInt32LE(p.length, 12); e.writeUInt32LE(pos, 16);
  return Buffer.concat([...lokal, p, e]);
}
function crc(buf) {
  if (zlib.crc32) return zlib.crc32(buf) >>> 0; // Node 22.2 ke atas
  let c = ~0;
  for (const b of buf) { c ^= b; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); }
  return ~c >>> 0;
}
function testcase() {
  const tc = D.testCase || [];
  if (!tc.length) throw new Error("testCase kosong di data.json");
  const n = tc.length + 1;
  const langkah = (v) => (Array.isArray(v) ? v.map((x, i) => `${i + 1}. ${x}`).join("\n") : v || "-");
  const lb = [
    ["Test Case", lembar(["ID", "Skenario", "Status", "Hasil aktual", "Menu", "Jenis", "Akun", "Prasyarat", "Langkah", "Data uji", "Hasil yang diharapkan", "Bukti", "Bab User Guide"],
      tc.map((t, i) => [`TC-${String(i + 1).padStart(2, "0")}`, t.skenario, t.status, t.aktual || "-", t.menu, t.jenis, t.akun, t.prasyarat || "-", langkah(t.langkah), t.data || "-", t.harapan, t.bukti || "-", t.bab || "-"]),
      [8, 32, 18, 46, 22, 10, 18, 26, 38, 30, 32, 28, 12], { beku: 2, cf: aturan(`C2:C${n}`, STATUS.map((s, i) => [s, i])),
        extra: `<dataValidations count="1"><dataValidation type="list" allowBlank="1" sqref="C2:C${n}"><formula1>"${STATUS.join(",")}"</formula1></dataValidation></dataValidations>` })],
    ["Kesiapan Master Data", lembar(["Data", "Status", "Kondisi saat diperiksa", "Tindakan"], (D.masterData || []).map((m) => [m.data, m.status, m.kondisi, m.tindakan || "-"]), [30, 18, 52, 52],
      { cf: aturan("B2:B500", [["Siap", 0], ["Perlu dicek", 1], ["Perlu perbaikan", 2], ["Belum ada", 2], ["Belum diperiksa", 3]]) })],
    ["Temuan", lembar(["ID", "Temuan", "Jenis masalah", "Tingkat", "Menu", "Penyebab", "Bukti", "Lokasi kode", "Saran", "Status"], temuan.map((t) => [t.kode, t.temuan, t.jenis || "-", t.tingkat, t.menu, t.penyebab || t.perluDicek || "-", t.bukti || "-", [].concat(t.lokasi || "-").join("\n"), t.saran || "-", t.selesai || "Terbuka"]), [8, 46, 20, 12, 24, 44, 44, 40, 44, 24], { beku: 2 })],
    ["Ringkasan", lembar(["Status", "Jumlah"], [...STATUS.map((s, i) => [s, { f: `COUNTIF('Test Case'!$C$2:$C$${n},A${i + 2})`, v: tc.filter((t) => t.status === s).length }]), ["Total", { f: "SUM(B2:B5)", v: tc.length }]], [26, 12], { filter: false })],
  ];
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', O = "http://schemas.openxmlformats.org/", R = `${O}officeDocument/2006/relationships`, M = `${O}spreadsheetml/2006/main`;
  const isi = (rgb) => `<dxf><fill><patternFill patternType="solid"><fgColor rgb="FF${rgb}"/><bgColor rgb="FF${rgb}"/></patternFill></fill></dxf>`;
  const T = "application/vnd.openxmlformats-officedocument.spreadsheetml.";
  const file = join(out, `Test_Case_${slug}.xlsx`);
  writeFileSync(file, zip([
    ["[Content_Types].xml", `${X}<Types xmlns="${O}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${T}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${T}styles+xml"/>${lb.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${T}worksheet+xml"/>`).join("")}</Types>`],
    ["_rels/.rels", `${X}<Relationships xmlns="${O}package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `${X}<workbook xmlns="${M}" xmlns:r="${R}"><sheets>${lb.map(([nama], i) => `<sheet name="${nama}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`],
    ["xl/_rels/workbook.xml.rels", `${X}<Relationships xmlns="${O}package/2006/relationships">${lb.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId99" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml", `${X}<styleSheet xmlns="${M}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0B7285"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles><dxfs count="4">${["D3F9D8", "FFF3BF", "FFC9C9", "E9ECEF"].map(isi).join("")}</dxfs></styleSheet>`],
    ...lb.map(([, x], i) => [`xl/worksheets/sheet${i + 1}.xml`, x]),
  ]));
  console.log(`Excel : ${file}`);
  console.log(`        ${STATUS.map((s) => `${s} ${tc.filter((t) => t.status === s).length}`).join(", ")}, total ${tc.length}`);
}

/* ---------- Video ---------- */
function video() {
  const v = D.video || [];
  if (!v.length) throw new Error("video kosong di data.json");
  const ff = process.env.FFMPEG || "ffmpeg";
  if (spawnSync(ff, ["-version"], { stdio: "ignore" }).status !== 0) {
    console.error("Video : DILEWATI, ffmpeg tidak ditemukan. Pasang ffmpeg (winget install Gyan.FFmpeg) atau isi variabel FFMPEG.");
    process.exitCode = 3;
    return;
  }
  const tmp = mkdtempSync(join(tmpdir(), "video-")), daftar = [];
  try {
    v.forEach((s, i) => {
      const html = join(tmp, `${i}.html`), png = join(tmp, `${i}.png`);
      const isi = s.judul
        ? `<div class="t"><h1>${esc(s.judul)}</h1><p>${esc(s.keterangan)}</p></div>`
        : `<img src="${pathToFileURL(gambar(s.berkas).path)}"><div class="k">${esc(s.keterangan)}</div>`;
      writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{width:1600px;height:900px;background:#093c47;color:#fff;font-family:${FONT};overflow:hidden}img{display:block;width:1600px;height:816px;object-fit:contain;background:#f4f8f9}.k{height:84px;display:flex;align-items:center;justify-content:center;font-size:29px;font-weight:700;text-align:center;padding:0 40px}.t{height:900px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:18px}h1{font-size:60px}p{font-size:30px;opacity:.8}</style>${isi}`);
      // Jendela lebih tinggi dari slide, lalu dipotong ffmpeg: tinggi viewport headless berbeda antarversi Chrome.
      chrome(["--window-size=1600,1100", `--screenshot=${png}`, String(pathToFileURL(html))]);
      if (!existsSync(png)) throw new Error(`Slide ${i + 1} gagal dibuat`);
      daftar.push(`file '${png.replace(/\\/g, "/")}'`, `duration ${s.detik || (s.judul ? 2.5 : 4)}`);
    });
    daftar.push(daftar.at(-2));
    const list = join(tmp, "l.txt"), mp4 = join(out, `Video_Edukasi_${slug}.mp4`);
    writeFileSync(list, daftar.join("\n"));
    execFileSync(ff, ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", list, "-vf", "crop=1600:900:0:0,fps=10,format=yuv420p", "-c:v", "libx264", "-crf", "20", "-movflags", "+faststart", mp4]);
    console.log(`Video : ${mp4}`);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

try {
  periksaStatus();
  const halang = penghalang(), aman = !halang.length;
  const daftar = halang.map((h) => `  - ${h}`).join("\n");
  if (["guide", "video"].includes(mode) && !aman) throw new Error(`User Guide ditahan karena menu ini belum aman:\n${daftar}\nBuat laporan masalah dulu dengan mode "laporan".`);
  const buatLaporan = mode === "laporan" || (mode !== "guide" && mode !== "video" && !aman);
  out = join(resolve(outArg), `${buatLaporan ? "Laporan-Error" : "User-Guide"}-${slug.replace(/_/g, "-")}`);
  mkdirSync(out, { recursive: true });
  console.log(aman ? "Hasil : AMAN" : `Hasil : ADA MASALAH (${halang.length})\n${daftar}`);
  if (mode === "testcase" || mode === "semua") testcase();
  if (mode === "laporan" || (mode === "semua" && !aman)) laporan();
  if (mode === "guide" || (mode === "semua" && aman)) guide();
  if (mode === "video" || (mode === "semua" && aman && D.video?.length)) video();
} catch (e) {
  console.error(`GAGAL (${basename(dataPath)}): ${e.message}`);
  process.exit(1);
}
