/* ===== KONFIGURASI — edit bagian ini ===== */
const ASSET_V = "20261206031438"; // diisi otomatis oleh tools/stamp.py sebelum push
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
    download: "https://github.com/sutriadi/vpnfree/releases/download/anoa-vpn-0.1.1/anoa-vpn-0.1.1.apk" },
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

const ICONS = {
  play: "M5 3.2v17.6a1 1 0 0 0 1.5.86l14.2-8.8a1 1 0 0 0 0-1.72L6.5 2.34A1 1 0 0 0 5 3.2z",
  download: "M12 3a1 1 0 0 1 1 1v9.59l3.3-3.3a1 1 0 1 1 1.4 1.42l-5 5a1 1 0 0 1-1.4 0l-5-5a1 1 0 1 1 1.4-1.42l3.3 3.3V4a1 1 0 0 1 1-1zM5 19h14a1 1 0 1 1 0 2H5a1 1 0 1 1 0-2z"
};

function svgIcon(name) {
  const ns = "http://www.w3.org/2000/svg";
  const s = document.createElementNS(ns, "svg");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", "18"); s.setAttribute("height", "18"); s.setAttribute("aria-hidden", "true");
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", ICONS[name]);
  p.setAttribute("fill", "currentColor");
  s.append(p);
  return s;
}

function pill(kind, href, label, aria) {
  return el("a", { class: "pill", href, target: "_blank", rel: "noopener", "aria-label": aria }, svgIcon(kind), el("span", {}, label));
}

function card(a) {
  const links = el("div", { class: "links" });
  if (a.url) links.append(el("a", { href: a.url, target: "_blank", rel: "noopener" }, "Buka →"));
  if (a.repo) links.append(el("a", { href: a.repo, target: "_blank", rel: "noopener" }, "Kode"));
  const dl = a.download ? pill("download", a.download, "Unduh", "Unduh " + a.name + " (APK)") : "";
  const play = a.play ? pill("play", a.play, "Lihat di Google Play", "Lihat " + a.name + " di Google Play") : "";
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
