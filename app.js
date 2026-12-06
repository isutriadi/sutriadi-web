/* ===== KONFIGURASI — edit bagian ini ===== */
const ASSET_V = "20261206031659"; // diisi otomatis oleh tools/stamp.py sebelum push
const CONFIG = {
  whatsapp: "628114550260"        // nomor WhatsApp pemesanan, format internasional tanpa +
};

/* Daftar aplikasi.
   status: "live" | "dev" | "" (kosong = lencana status disembunyikan)   |   url / repo / play / download boleh dikosongkan ("" atau dihapus) */
const APPS = [
  { name: "AKUOI", icon: "assets/apps/akuoi.png", category: "Web", status: "live",
    desc: "Akun Kotamobagu Terintegrasi.",
    tags: ["Web", "Akun Terintegrasi"], url: "", repo: "" },
  { name: "SONIK", icon: "assets/apps/sonik.png", category: "Web", status: "live",
    desc: "Aplikasi Disposisi Elektronik.",
    tags: ["Web", "Disposisi Elektronik"], url: "", repo: "" },
  { name: "SIMESPAM", icon: "assets/apps/simespam.png", category: "Web", status: "live",
    desc: "Aplikasi layanan air.",
    tags: ["Web", "Layanan Air"], url: "", repo: "" },
  { name: "Anoa VPN", icon: "assets/apps/anoa-vpn.png", category: "Android", status: "",
    desc: "Aplikasi VPN jenis L2TP dan SSTP untuk Android.",
    tags: ["Android", "VPN"], url: "", repo: "",
    download: "downloads/anoa-vpn-0.1.1.apk" },
  { name: "Jago Basisdata", icon: "assets/apps/jago-basisdata.png", category: "Android", status: "",
    desc: "Klien SQL untuk Android.",
    tags: ["Android", "SQL"], url: "", repo: "",
    play: "https://play.google.com/store/apps/details?id=com.sutriadi.dbmaestro" },
  { name: "Jago Kode", icon: "assets/apps/jago-kode.png", category: "Android", status: "",
    desc: "Editor teks dan kode untuk Android.",
    tags: ["Android", "Editor"], url: "", repo: "",
    play: "https://play.google.com/store/apps/details?id=com.sutriadi.texteditor" }
];
/* ========================================== */

const $ = (s, el = document) => el.querySelector(s);
const grid = $("#grid"), filters = $("#filters"), empty = $("#empty");
let active = "Semua";

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k === "class" ? n.className = v : n.setAttribute(k, v);
  kids.flat().forEach(k => n.append(k));
  return n;
}

function pill(icon, href, label, aria, download) {
  const attrs = { class: "pill", href, rel: "noopener", "aria-label": aria };
  if (download) attrs.download = ""; else attrs.target = "_blank";
  return el("a", attrs, el("i", { class: icon, "aria-hidden": "true" }), el("span", {}, label));
}

function card(a) {
  const links = el("div", { class: "links" });
  if (a.url) links.append(el("a", { href: a.url, target: "_blank", rel: "noopener" }, "Buka →"));
  if (a.repo) links.append(el("a", { href: a.repo, target: "_blank", rel: "noopener" }, "Kode"));
  const dl = a.download ? pill("fa-solid fa-download", a.download, "Unduh", "Unduh " + a.name + " (APK)", true) : "";
  const play = a.play ? pill("fa-brands fa-google-play", a.play, "Lihat di Google Play", "Lihat " + a.name + " di Google Play") : "";
  const live = a.status === "live";
  const badge = a.status ? el("span", { class: "status " + (live ? "live" : "dev") }, live ? "● Sudah live" : "● Dalam pengembangan") : "";
  return el("article", { class: "app" },
    el("div", { class: "ico", "aria-hidden": "true" }, /\.(png|svg|webp|jpe?g)$/i.test(a.icon || "") ? el("img", { src: a.icon + "?v=" + ASSET_V, alt: "", width: "56", height: "56", loading: "lazy" }) : (a.icon || "🧩")),
    badge,
    el("h3", {}, a.name),
    el("p", {}, a.desc),
    el("div", { class: "tags" }, a.tags.map(t => el("span", { class: "tag" }, t))),
    links,
    dl,
    play
  );
}

function render() {
  grid.replaceChildren();
  const list = APPS.filter(a => active === "Semua" || a.category === active);
  list.forEach(a => grid.append(card(a)));
  empty.hidden = list.length > 0;
  filters.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.cat === active)));
}

["Semua", ...new Set(APPS.map(a => a.category))].forEach(cat => {
  const b = el("button", { class: "chip", type: "button", "data-cat": cat, "aria-pressed": "false" }, cat);
  b.addEventListener("click", () => { active = cat; render(); });
  filters.append(b);
});
render();

$("#stat-apps").textContent = APPS.length;
$("#stat-live").textContent = APPS.filter(a => a.status === "live").length;
$("#year").textContent = new Date().getFullYear();

/* Menu mobile */
const toggle = $(".nav-toggle"), menu = $("#menu");
toggle.addEventListener("click", () => toggle.setAttribute("aria-expanded", String(menu.classList.toggle("open"))));
menu.addEventListener("click", e => { if (e.target.tagName === "A") { menu.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); } });

/* Formulir pesanan -> WhatsApp */
$("#order").addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, nama = f.nama.value.trim(), pesan = f.pesan.value.trim();
  $("#err").hidden = !!(nama && pesan);
  if (!nama || !pesan) return;
  const text = `Halo, saya ${nama}.\nJenis aplikasi: ${f.jenis.value}\n\n${pesan}`;
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
});
