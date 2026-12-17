// Pemeriksa dan pencatat status finishing halaman per menu (skill quilvian-finishing).
//
//   node status-finishing.mjs sinkron                      perbarui register dari menu dan kode (status yang sudah ditandai tetap)
//   node status-finishing.mjs ringkas [--grup "Nama"]      jumlah per status dan halaman berikutnya
//   node status-finishing.mjs sebaran [--grup "Nama"]      jumlah halaman per jenis temuan, dengan contoh alamatnya
//   node status-finishing.mjs periksa <alamat>             temuan satu halaman beserta berkas:baris
//   node status-finishing.mjs tandai <alamat> <tabel|detail> <selesai|dikerjakan|belum|khusus|tidak-ada> ["catatan"]
//
// Pilihan: --modul human-resource  --menu "Sumber Daya Manusia"  --fe <root frontend>  --register <berkas .md>
// Dijalankan dari root workspace atau root frontend. Hanya membaca kode; yang ditulis hanya berkas register.
// Alamat boleh tanpa garis miring depan (Git Bash mengubah "/hr/..." menjadi alamat Windows).

import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const argv = process.argv.slice(2);
const opsi = {};
const posisi = [];
for (let i = 0; i < argv.length; i += 1) {
  if (argv[i].startsWith("--")) { opsi[argv[i].slice(2)] = argv[i + 1]; i += 1; } else posisi.push(argv[i]);
}
const [perintah = "ringkas", ...sisa] = posisi;

const NAMA_MENU = { "human-resource": "Sumber Daya Manusia" };
const modul = opsi.modul || "human-resource";
const namaMenu = opsi.menu || NAMA_MENU[modul];
if (!namaMenu) gagal(`Nama menu untuk modul "${modul}" belum dikenal. Tambahkan --menu "Nama Menu" sesuai tulisan di menu kiri.`);

const MENU = "src/utils/menu-sidebar/menu-items.jsx";
const FE = [opsi.fe, process.cwd(), path.join(process.cwd(), "QuilvianSystemFrontendDev")].filter(Boolean).map((p) => path.resolve(p)).find((p) => existsSync(path.join(p, MENU)));
if (!FE) gagal("Root frontend tidak ditemukan. Jalankan dari workspace Qulvian atau beri --fe <folder QuilvianSystemFrontendDev>.");
const REGISTER = path.resolve(opsi.register || path.join(FE, "..", "NewQuilvianSystemBackend", "docs", "module-blueprints", modul, "docs", "STATUS_FINISHING_HALAMAN.md"));
const SRC = path.join(FE, "src");
const HARI_INI = new Date().toLocaleDateString("sv-SE");

const STATUS = {
  selesai: "✅ Selesai",
  dikerjakan: "🔧 Dikerjakan",
  belum: "⬜ Belum",
  khusus: "💠 Desain khusus",
  "tidak-ada": "➖ Tidak ada",
};
/** Menu yang halaman detailnya berada di alamat lain: alamat menu → alamat induk halaman detail. */
const INDUK_DETAIL = {
  "/hrd/approvals/inbox": "/hrd/approvals",
  "/corporate/hrd/services/catalog": "/corporate/hrd/services/catalog/templates",
};
const SESUAI_KODE = "🔍 Sesuai kode";

function gagal(pesan) { console.error(pesan); process.exit(1); }
const baca = (f) => readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const jalan = (d) => (existsSync(d) ? readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? jalan(p) : [p]; }) : []);
const rel = (f) => path.relative(FE, f).replace(/\\/g, "/");
const tanpaKomentar = (t) => t.replace(/\/\*[\s\S]*?\*\//g, (x) => x.replace(/[^\n]/g, " ")).replace(/(^|[\s{};,(])\/\/[^\n]*/g, (x, a) => a + " ".repeat(x.length - a.length));
const bersihkanAlamat = (x = "") => { const a = x.replace(/\\/g, "/").replace(/^[A-Za-z]:\/.*?\/Git(?=\/)/, "").replace(/^https?:\/\/[^/]+/, ""); return a.startsWith("/") ? a : `/${a}`; };

// ---------------------------------------------------------------- menu
function bacaMenu() {
  const baris = baca(path.join(FE, MENU)).split("\n");
  const kandidat = baris.map((l, i) => [l, i]).filter(([l]) => l.includes(`label: "${namaMenu}"`)).sort((a, b) => a[0].search(/\S/) - b[0].search(/\S/));
  if (!kandidat.length) gagal(`Menu "${namaMenu}" tidak ada di ${MENU}.`);
  const awal = kandidat[0][1];
  const batas = baris[awal].search(/\S/);
  const tumpuk = [];
  const butir = new Map();
  for (let i = awal; i < baris.length; i += 1) {
    const l = baris[i];
    if (!l.trim()) continue;
    const indent = l.search(/\S/);
    if (i > awal && indent < batas) break;
    if (/^\s*\/\//.test(l)) continue;
    const label = l.match(/label: "([^"]+)"/);
    const judulSeksi = /type: "label"/.test(l) || /type: "label"/.test(baris[i - 1] || "");
    if (label && !judulSeksi) {
      while (tumpuk.length && tumpuk.at(-1).indent >= indent) tumpuk.pop();
      tumpuk.push({ indent, label: label[1].trim() });
    }
    const alamat = l.match(/pathname: "([^"]+)"/);
    if (!alamat || butir.has(alamat[1])) continue;
    const jejak = tumpuk.map((x) => x.label);
    butir.set(alamat[1], { alamat: alamat[1], menu: jejak.at(-1), grup: jejak[1] || jejak[0], sub: jejak.slice(2, -1).join(" › ") });
  }
  return [...butir.values()];
}

// ---------------------------------------------------------------- rute dan berkas
const RUTE = jalan(path.join(SRC, "app")).filter((f) => /[\\/]page\.jsx?$/.test(f)).map((f) => ({ f, ruas: path.relative(path.join(SRC, "app"), path.dirname(f)).split(path.sep).filter((x) => x && !/^\(.*\)$/.test(x)) }));
function cariRute(alamat) {
  const ruas = alamat.split("?")[0].split("/").filter(Boolean);
  return RUTE.filter((r) => r.ruas.length === ruas.length && r.ruas.every((x, i) => x === ruas[i] || /^\[.+\]$/.test(x)))
    .sort((a, b) => b.ruas.filter((x) => !x.startsWith("[")).length - a.ruas.filter((x) => !x.startsWith("[")).length)[0]?.f;
}
function cariRuteDetail(alamat) {
  const bersih = alamat.split("?")[0];
  const ruas = (INDUK_DETAIL[bersih] || bersih).split("/").filter(Boolean);
  return RUTE.find((r) => r.ruas.length === ruas.length + 1 && /^\[.+\]$/.test(r.ruas.at(-1)) && r.ruas.slice(0, -1).every((x, i) => x === ruas[i] || /^\[.+\]$/.test(x)))?.f;
}
const AKHIRAN = ["", ".jsx", ".js", "/index.jsx", "/index.js"];
function resolusi(spec, dari) {
  const dasar = spec.startsWith("@/") ? path.join(SRC, spec.slice(2)) : spec.startsWith(".") ? path.resolve(path.dirname(dari), spec) : null;
  return dasar && AKHIRAN.map((a) => dasar + a).find((c) => existsSync(c) && statSync(c).isFile());
}
const DILEWATI = /base-features|features[\\/](pagination|navbars|left-sidebar)|features[\\/]hr[\\/]shared|[\\/](modals?|dialogs?)[\\/]|(modal|dialog)\.jsx$/i;
const DIIKUTI = /[\\/](components[\\/](view|features)|app)[\\/]/;
function kumpulkan(mulai, kedalaman = 4) {
  const hasil = new Map();
  const antre = [[mulai, 0]];
  while (antre.length) {
    const [f, d] = antre.shift();
    if (hasil.has(f)) continue;
    const t = tanpaKomentar(baca(f));
    hasil.set(f, t);
    if (d >= kedalaman) continue;
    for (const m of t.matchAll(/(?:from|import)\s*\(?\s*"([^"]+)"/g)) {
      const r = resolusi(m[1], f);
      if (r && DIIKUTI.test(r) && !DILEWATI.test(r)) antre.push([r, d + 1]);
    }
  }
  return hasil;
}
/** Ikuti halaman yang hanya mengalihkan alamat, paling banyak dua kali. */
function bukaHalaman(alamat) {
  let f = cariRute(alamat);
  for (let i = 0; f && i < 2; i += 1) { const alih = tanpaKomentar(baca(f)).match(/\bredirect\(\s*["`]([^"`$]+)/)?.[1]; if (!alih) break; f = cariRute(alih) || f; }
  return f;
}

// ---------------------------------------------------------------- pembaca JSX sederhana
const nomorBaris = (t, i) => t.slice(0, i).split("\n").length;
/** Nama lokal komponen dasar menurut berkas asalnya, mis. `SummaryCards` dari summary-grid. */
const namaLokal = (t, berkas) => t.match(new RegExp(`import\\s+([A-Za-z_$][\\w$]*)[^;]*?from\\s+"[^"]*/${berkas}"`))?.[1];
/** Isi tag pembuka `<Nama ...>` lengkap dengan propertinya. */
function tagPembuka(t, nama) {
  const hasil = [];
  if (!nama) return hasil;
  for (const m of t.matchAll(new RegExp(`<${nama}(?=[\\s/>])`, "g"))) {
    let kurung = 0; let kutip = ""; let i = m.index + m[0].length;
    for (; i < t.length; i += 1) {
      const c = t[i];
      if (kutip) { if (c === kutip && t[i - 1] !== "\\") kutip = ""; continue; }
      if (c === '"' || c === "'" || c === "`") kutip = c;
      else if (c === "{") kurung += 1;
      else if (c === "}") kurung -= 1;
      else if (c === ">" && kurung === 0) break;
    }
    const tutupSendiri = t[i - 1] === "/";
    const akhir = tutupSendiri ? i : t.indexOf(`</${nama}>`, i);
    hasil.push({ baris: nomorBaris(t, m.index), prop: t.slice(m.index, i), isi: tutupSendiri || akhir < 0 ? "" : t.slice(i + 1, akhir) });
  }
  return hasil;
}
/** Isi `{...}` sebuah properti. */
function nilaiProp(tag, prop) {
  const m = tag.prop.match(new RegExp(`\\s${prop}=\\{`));
  if (!m) return "";
  let d = 0;
  for (let i = m.index + m[0].length - 1; i < tag.prop.length; i += 1) { if (tag.prop[i] === "{") d += 1; else if (tag.prop[i] === "}") { d -= 1; if (!d) return tag.prop.slice(m.index + m[0].length, i); } }
  return "";
}
/** Tombol Kembali dan sakelar tampilan (aria-pressed) boleh tetap di judul halaman; tombol kerja tidak. */
function adaTombolKerja(aksi) {
  const t = aksi.replace(/<(button|BaseButton)\b(?:(?!<\/\1>)[\s\S])*?aria-pressed[\s\S]*?<\/\1>/g, "").replace(/<(button|BaseButton|Link)\b[\s\S]*?<\/\1>/g, (x) => (/>\s*(<[^>]*\/>\s*)*(←\s*)?Kembali[^<{]*<\/\w+>$/.test(x) ? "" : x));
  return /<(button|BaseButton|Link)\b/.test(t) || !/</.test(aksi);
}
const punya = (tag, prop) => new RegExp(`(^|\\s)${prop}(=|\\s|$)`).test(tag.prop);

// ---------------------------------------------------------------- aturan
function periksaTabel(alamat, menu = "") {
  const halaman = bukaHalaman(alamat);
  if (!halaman) return { jenis: "rute-tidak-ada", temuan: [] };
  // Dasbor berisi kartu dan grafik; contoh halaman tabel tidak berlaku untuknya.
  if (/^(dashboard|dasbor)\b/i.test(menu)) return { jenis: "bukan-tabel", temuan: [], halaman };
  const berkas = [...kumpulkan(halaman)].map(([f, t]) => {
    const n = (b) => tagPembuka(t, namaLokal(t, b));
    return { f, t, hero: n("hero"), ringkas: n("summary-grid"), saring: n("data-filter"), tabel: n("data-table") };
  });
  const semua = (k) => berkas.flatMap((b) => b[k].map((x) => ({ ...x, f: b.f, t: b.t })));
  const tabel = semua("tabel");
  const kerangkaDetail = berkas.some((b) => /<(BaseDetailView|HrDetailPage|BaseEditorView|BaseGroupedEditorView)[\s>]/.test(b.t));
  if (!tabel.length || kerangkaDetail) return { jenis: "bukan-tabel", temuan: [], halaman };

  const temuan = [];
  const tambah = (bobot, kode, pesan, b) => temuan.push({ bobot, kode, pesan, di: b ? `${rel(b.f)}:${b.baris}` : rel(halaman) });
  const hero = semua("hero"); const saring = semua("saring"); const ringkas = semua("ringkas");
  const detail = cariRuteDetail(alamat);
  const utama = tabel.find((x) => punya(x, "PaginationComponent")) || tabel[0];

  if (!hero.length) tambah("utama", "T1", "Judul halaman (Hero) belum ada");
  for (const h of hero.filter((x) => punya(x, "actions") && adaTombolKerja(nilaiProp(x, "actions")))) tambah("utama", "T2", "Tombol masih di judul halaman; pindahkan ke kanan judul tabel (actions pada DataFilter)", h);
  if (!ringkas.length) tambah("utama", "T3", "Kartu ringkasan (SummaryGrid) belum ada");
  if (!saring.length) tambah("utama", "T4", "Judul tabel dan penyaring (DataFilter) belum ada");
  for (const s of saring.slice(0, 1)) {
    if (!punya(s, "title")) tambah("ringan", "T4", "Judul tabel (title) belum diisi pada DataFilter", s);
    if (!punya(s, "onSearchChange")) tambah("utama", "T5", "Kotak pencarian belum ada di penyaring", s);
    if (/searchPlacement="(start|end)"/.test(s.prop)) tambah("ringan", "T5", "Pencarian harus tepat sebelum jumlah baris (searchPlacement before-last)", s);
    if (!punya(s, "onReset")) tambah("ringan", "T5", "Tombol atur ulang (onReset) belum ada", s);
    // Penyaring yang dibangun dari konfigurasi (`fields.map(renderFilter)`) diperiksa di seluruh berkasnya.
    if (!/baris|page-?size/i.test(/\.map\(/.test(s.isi) ? s.t : s.isi)) tambah("ringan", "T6", "Pilihan jumlah baris belum ada di ujung penyaring", s);
  }
  if (!tabel.some((x) => punya(x, "PaginationComponent"))) tambah("utama", "T7", "Tabel utama belum memakai pembagi halaman standar (PaginationComponent)", utama);
  if (detail) {
    if (!tabel.some((x) => punya(x, "onRowDoubleClick"))) tambah("utama", "T8", tabel.some((x) => punya(x, "onRowClick")) ? "Detail dibuka dengan satu klik; standar: klik dua kali pada baris" : "Baris belum membuka halaman detail saat diklik dua kali", utama);
    else if (!tabel.some((x) => punya(x, "getRowTitle"))) tambah("ringan", "T8", "Petunjuk 'Klik dua kali untuk membuka detail' (getRowTitle) belum ada", utama);
  }
  if (!berkas.some((b) => /rowNumber/.test(b.t))) tambah("ringan", "T9", "Kolom No belum ada", utama);
  if (!punya(utama, "emptyTitle")) tambah("ringan", "T10", "Kalimat data kosong (emptyTitle) belum ditulis", utama);
  for (const b of berkas) {
    for (const m of b.t.matchAll(/<table[\s>]/g)) tambah("utama", "T11", "Tabel dibuat sendiri; pakai DataTable", { f: b.f, baris: nomorBaris(b.t, m.index) });
    const gaya = [...b.t.matchAll(/style=\{\{/g)];
    if (gaya.length) tambah("ringan", "T12", `${gaya.length} gaya ditulis langsung di berkas (style={{…}})`, { f: b.f, baris: nomorBaris(b.t, gaya[0].index) });
    if (detail) { const m = b.t.match(/<BaseButton[^>]*>\s*(Detail|Lihat|Lihat Detail|Buka|Buka Detail|Rincian)\s*<\/BaseButton>/); if (m && /header: "Aksi"/.test(b.t)) tambah("ringan", "T13", `Tombol "${m[1]}" di kolom Aksi tidak perlu bila baris sudah membuka detail`, { f: b.f, baris: nomorBaris(b.t, m.index) }); }
  }
  return { jenis: "tabel", temuan, halaman };
}

function periksaDetail(alamat) {
  const halaman = cariRuteDetail(alamat);
  if (!halaman) return { jenis: "tidak-ada", temuan: [] };
  const berkas = [...kumpulkan(halaman, 3)].map(([f, t]) => ({ f, t }));
  const temuan = [];
  const tambah = (bobot, kode, pesan, b, i) => temuan.push({ bobot, kode, pesan, di: b ? `${rel(b.f)}:${nomorBaris(b.t, i)}` : rel(halaman) });
  if (!berkas.some((b) => /<(BaseDetailView|HrDetailPage)[\s>]/.test(b.t))) tambah("utama", "D1", "Belum memakai kerangka detail (HrDetailPage atau BaseDetailView)");
  for (const b of berkas) {
    const panel = b.t.search(/<HrPanel[\s>]/);
    if (panel >= 0) tambah("utama", "D2", "Kartu lama HrPanel masih dipakai; ganti HrDetailSection", b, panel);
    const tabel = b.t.search(/<table[\s>]/);
    if (tabel >= 0) tambah("ringan", "D3", "Tabel dibuat sendiri; pakai DataTable di dalam HrDetailSection", b, tabel);
    const gaya = [...b.t.matchAll(/style=\{\{/g)];
    if (gaya.length) tambah("ringan", "D4", `${gaya.length} gaya ditulis langsung di berkas (style={{…}})`, b, gaya[0].index);
  }
  return { jenis: "detail", temuan, halaman };
}

// ---------------------------------------------------------------- register
const SEL = { menu: 1, alamat: 2, tabel: 3, detail: 4, audit: 5, diperbarui: 6, catatan: 7 };
function bacaRegister() {
  const status = new Map(); let riwayat = [];
  if (!existsSync(REGISTER)) return { status, riwayat };
  const t = baca(REGISTER);
  for (const l of t.split("\n")) {
    const c = l.split("|").map((x) => x.trim());
    const alamat = c[SEL.alamat]?.match(/^`(\/[^`]+)`$/)?.[1];
    if (alamat && c.length >= 9) status.set(alamat, { tabel: c[SEL.tabel], detail: c[SEL.detail], diperbarui: c[SEL.diperbarui], catatan: c[SEL.catatan] });
  }
  riwayat = t.split("\n## Riwayat\n")[1]?.split("\n").filter((l) => l.startsWith("- ")) || [];
  return { status, riwayat };
}
const hitung = (x, b) => x.temuan.filter((y) => y.bobot === b).length;
const ditandai = (s) => [STATUS.selesai, STATUS.dikerjakan, STATUS.khusus].includes(s);
/** Status yang sudah ditandai orang tidak pernah ditimpa; sisanya mengikuti hasil pemeriksaan kode. */
function statusBaru(lama, hasil, catatan = "") {
  if (ditandai(lama) || (lama === STATUS["tidak-ada"] && catatan)) return lama;
  if (["bukan-tabel", "tidak-ada", "rute-tidak-ada"].includes(hasil.jenis)) return STATUS["tidak-ada"];
  return hitung(hasil, "utama") === 0 ? SESUAI_KODE : STATUS.belum;
}
function teksAudit(huruf, hasil, status) {
  if (hasil.jenis === "rute-tidak-ada") return `${huruf}: halaman tidak ditemukan`;
  if (!["tabel", "detail"].includes(hasil.jenis) || [STATUS["tidak-ada"], STATUS.khusus].includes(status)) return "";
  const u = hitung(hasil, "utama"); const r = hitung(hasil, "ringan");
  const isi = u || r ? [u && `${u} utama`, r && `${r} ringan`].filter(Boolean).join(", ") : "bersih";
  return `${status === STATUS.selesai && u ? "⚠️ " : ""}${huruf}: ${isi}`;
}
function susun() {
  const { status, riwayat } = bacaRegister();
  const baris = bacaMenu().map((m) => {
    const lama = status.get(m.alamat) || {};
    const T = periksaTabel(m.alamat, m.menu); const D = periksaDetail(m.alamat);
    const tabel = statusBaru(lama.tabel, T, lama.catatan); const detail = statusBaru(lama.detail, D, lama.catatan);
    return { ...m, T, D, tabel, detail, diperbarui: lama.diperbarui || "", catatan: lama.catatan || "", audit: [teksAudit("Tabel", T, tabel), teksAudit("Detail", D, detail)].filter(Boolean).join(" · ") || "-" };
  });
  return { baris, riwayat };
}
const jumlah = (baris, kolom) => Object.fromEntries([STATUS.selesai, STATUS.dikerjakan, SESUAI_KODE, STATUS.belum].map((s) => [s, baris.filter((b) => b[kolom] === s).length]));
function tulis({ baris, riwayat }) {
  const grup = [...new Set(baris.map((b) => b.grup))];
  const rekap = (nama, b) => { const t = jumlah(b, "tabel"); const d = jumlah(b, "detail"); const isi = (x) => `${x[STATUS.selesai]} / ${x[STATUS.dikerjakan]} / ${x[SESUAI_KODE]} / ${x[STATUS.belum]}`; return `| ${nama} | ${isi(t)} | ${isi(d)} |`; };
  const o = [
    `# Status Finishing Halaman — ${namaMenu}`, "",
    `Catatan resmi halaman mana yang sudah dirapikan mengikuti contoh Unit Layanan (tabel) dan Detail Departemen (detail). Diperbarui oleh skill \`quilvian-finishing\`; jangan diubah dengan tangan kecuali kolom Catatan.`, "",
    `Terakhir disinkronkan: ${HARI_INI}`, "",
    "| Status | Arti |", "| --- | --- |",
    `| ${STATUS.selesai} | Sudah dirapikan dan lulus uji di browser |`,
    `| ${STATUS.dikerjakan} | Sedang dikerjakan |`,
    `| ${SESUAI_KODE} | Kodenya sudah mengikuti contoh, belum diperiksa di browser |`,
    `| ${STATUS.belum} | Belum mengikuti contoh |`,
    `| ${STATUS.khusus} | Memakai desain sendiri yang sudah disetujui; contoh tidak berlaku |`,
    `| ${STATUS["tidak-ada"]} | Halaman ini bukan tabel, atau tidak punya halaman detail |`, "",
    "Hasil audit: temuan *utama* harus diselesaikan, temuan *ringan* sebaiknya sekalian. Tanda ⚠️ berarti halaman yang sudah selesai kembali menyimpang dari contoh.", "",
    "## Ringkasan", "",
    "Angka berurutan: selesai / dikerjakan / sesuai kode / belum.", "",
    "| Menu | Halaman tabel | Halaman detail |", "| --- | --- | --- |", ...grup.map((g) => rekap(g, baris.filter((b) => b.grup === g))), rekap("**Semua**", baris), "",
    "## Daftar halaman",
  ];
  for (const g of grup) {
    o.push("", `### ${g}`, "", "| Menu | Alamat | Tabel | Detail | Hasil audit | Diperbarui | Catatan |", "| --- | --- | --- | --- | --- | --- | --- |");
    for (const b of baris.filter((x) => x.grup === g)) o.push(`| ${b.sub ? `${b.sub} › ` : ""}${b.menu} | \`${b.alamat}\` | ${b.tabel} | ${b.detail} | ${b.audit} | ${b.diperbarui} | ${b.catatan} |`);
  }
  o.push("", "## Riwayat", "", ...riwayat, "");
  writeFileSync(REGISTER, o.join("\n"));
}

// ---------------------------------------------------------------- perintah
function cetakTemuan(judul, hasil) {
  console.log(`\n${judul}: ${{ tabel: "halaman tabel", detail: "halaman detail", "bukan-tabel": "bukan halaman tabel", "tidak-ada": "tidak punya halaman detail", "rute-tidak-ada": "HALAMAN TIDAK DITEMUKAN" }[hasil.jenis]}${hasil.halaman ? ` — ${rel(hasil.halaman)}` : ""}`);
  for (const x of hasil.temuan) console.log(`  [${x.bobot}] ${x.kode} ${x.pesan}\n           ${x.di}`);
  if (["tabel", "detail"].includes(hasil.jenis) && !hasil.temuan.length) console.log("  Sesuai contoh.");
}
const perintahnya = {
  sinkron() {
    const d = susun(); tulis(d);
    console.log(`Register diperbarui: ${REGISTER}\n${d.baris.length} halaman menu.`);
    ringkas(d.baris);
  },
  ringkas() { if (!existsSync(REGISTER)) gagal("Register belum ada. Jalankan: sinkron"); ringkas(susun().baris); },
  sebaran() {
    const per = new Map();
    for (const b of susun().baris.filter((x) => !opsi.grup || x.grup.toLowerCase().includes(opsi.grup.toLowerCase()))) {
      const kunci = new Map([...b.T.temuan, ...b.D.temuan].map((x) => [`${x.kode} [${x.bobot}] ${x.pesan.replace(/^\d+ /, "")}`, 1]));
      if (b.T.jenis !== "tabel") kunci.set(`Bukan halaman tabel (${b.T.jenis})`, 1);
      for (const k of kunci.keys()) per.set(k, [...(per.get(k) || []), b.alamat]);
    }
    for (const [k, v] of [...per].sort((a, b) => b[1].length - a[1].length)) console.log(`${String(v.length).padStart(4)}  ${k}\n      ${v.slice(0, 4).join("  ")}`);
  },
  periksa() { const a = bersihkanAlamat(sisa[0]); if (!sisa[0]) gagal("Sebutkan alamat halaman, mis. hr/exit-clearance"); const s = bacaRegister().status.get(a); console.log(`${a}${s ? `\nStatus tercatat: tabel ${s.tabel} · detail ${s.detail}${s.diperbarui ? ` (${s.diperbarui})` : ""}${s.catatan ? `\nCatatan: ${s.catatan}` : ""}` : "\nBelum tercatat di register."}`); cetakTemuan("Tabel", periksaTabel(a)); cetakTemuan("Detail", periksaDetail(a)); },
  tandai() {
    const [x, bagian, kunci, ...k] = sisa; const a = bersihkanAlamat(x); const catatan = k.join(" ").replace(/\|/g, "/").replace(/\s+/g, " ").trim();
    if (!["tabel", "detail"].includes(bagian) || !STATUS[kunci]) gagal("Pakai: tandai <alamat> <tabel|detail> <selesai|dikerjakan|belum|khusus|tidak-ada> [\"catatan\"]");
    if (["khusus", "tidak-ada"].includes(kunci) && !catatan) gagal(`Status "${kunci}" wajib disertai catatan alasannya.`);
    const d = susun(); const b = d.baris.find((y) => y.alamat === a);
    if (!b) gagal(`Alamat ${a} tidak ada di menu ${namaMenu}.`);
    const hasil = bagian === "tabel" ? b.T : b.D;
    if (kunci === "selesai" && hitung(hasil, "utama")) { cetakTemuan(bagian, hasil); gagal(`\nBelum bisa ditandai selesai: masih ada ${hitung(hasil, "utama")} temuan utama. Selesaikan dulu, atau pakai "dikerjakan" dengan catatan.`); }
    b[bagian] = kunci === "belum" ? STATUS.belum : STATUS[kunci]; b.diperbarui = HARI_INI; if (catatan) b.catatan = catatan;
    b.audit = [teksAudit("Tabel", b.T, b.tabel), teksAudit("Detail", b.D, b.detail)].filter(Boolean).join(" · ") || "-";
    d.riwayat.unshift(`- ${HARI_INI} — ${b.menu} (\`${a}\`), ${bagian}: ${b[bagian]}${catatan ? `. ${catatan}` : ""}`);
    tulis(d); console.log(`${b.menu} — ${bagian}: ${b[bagian]}`);
  },
};
function ringkas(baris) {
  const pilih = opsi.grup ? baris.filter((b) => b.grup.toLowerCase().includes(opsi.grup.toLowerCase())) : baris;
  if (!pilih.length) gagal(`Grup "${opsi.grup}" tidak ada.`);
  for (const kolom of ["tabel", "detail"]) console.log(`Halaman ${kolom}: ${Object.entries(jumlah(pilih, kolom)).map(([k, v]) => `${v} ${k}`).join(" · ")}`);
  const menyimpang = pilih.filter((b) => b.audit.includes("⚠️"));
  if (menyimpang.length) console.log(`\nSelesai tetapi menyimpang lagi:\n${menyimpang.map((b) => `  ${b.menu} — ${b.alamat} (${b.audit})`).join("\n")}`);
  const kerja = pilih.filter((b) => b.tabel === STATUS.dikerjakan || b.detail === STATUS.dikerjakan);
  if (kerja.length) console.log(`\nSedang dikerjakan:\n${kerja.map((b) => `  ${b.grup} › ${b.menu} — ${b.alamat}${b.catatan ? ` (${b.catatan})` : ""}`).join("\n")}`);
  const berikut = pilih.filter((b) => b.tabel === STATUS.belum || b.detail === STATUS.belum).slice(0, 8);
  if (berikut.length) console.log(`\nBerikutnya menurut urutan menu:\n${berikut.map((b) => `  ${b.grup} › ${b.menu} — ${b.alamat} (${b.audit})`).join("\n")}`);
}
if (!perintahnya[perintah]) gagal(`Perintah "${perintah}" tidak dikenal. Pilihan: ${Object.keys(perintahnya).join(", ")}.`);
perintahnya[perintah]();
