/* ===== KONFIGURASI — edit bagian ini ===== */
const ASSET_V = "20261228220000"; // diisi otomatis oleh tools/stamp.py sebelum push
const CONFIG = {
  whatsapp: "628114550260"        // nomor WhatsApp pemesanan, format internasional tanpa +
};

/* Daftar aplikasi. Teks (deskripsi, tag) ada di lang/id.json dan lang/en.json dengan kunci "app.<key>.desc" dan "app.<key>.tags".
   category: "web" | "android" | "os"   |   status: "live" | "dev" | "" (kosong = lencana status disembunyikan)
   url / repo / play / download boleh dikosongkan ("" atau dihapus) */
const APPS = [
  { key: "akuoi", name: "AKUOI", icon: "assets/apps/akuoi.png", category: "web", status: "live", url: "", repo: "" },
  { key: "sonik", name: "SONIK", icon: "assets/apps/sonik.png", category: "web", status: "live", url: "", repo: "" },
  { key: "simespam", name: "SIMESPAM", icon: "assets/apps/simespam.png", category: "web", status: "live", url: "", repo: "" },
  { key: "anoa-vpn", name: "Anoa VPN", icon: "assets/apps/anoa-vpn.png", category: "android", status: "", url: "", repo: "",
    download: "downloads/anoa-vpn-0.1.1.apk" },
  { key: "jago-basisdata", name: "Jago Basisdata", icon: "assets/apps/jago-basisdata.png", category: "android", status: "", url: "", repo: "",
    play: "https://play.google.com/store/apps/details?id=com.sutriadi.dbmaestro" },
  { key: "jago-kode", name: "Jago Kode", icon: "assets/apps/jago-kode.png", category: "android", status: "", url: "", repo: "",
    play: "https://play.google.com/store/apps/details?id=com.sutriadi.texteditor" },
  { key: "ruztpi-os", name: "Ruztpi OS", icon: "https://ruztpios.sutriadi.com/ikon/ruztpi-desktop.png", category: "os", status: "",
    url: "https://ruztpios.sutriadi.com/", repo: "" }
];
/* Tool kecil (tidak dihitung sebagai aplikasi). Teks: "tool.<key>.name" dan "tool.<key>.desc" di lang/*.json */
const TOOLS = [
  { key: "androkey", icon: "fa-solid fa-key", url: "https://androkey.sutriadi.com/" },
  { key: "mp4cutter", icon: "fa-solid fa-scissors", url: "https://mp4cutter.sutriadi.com/" },
  { key: "random-password", icon: "fa-solid fa-key", url: "https://random.sutriadi.com/" }
];
/* ========================================== */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const grid = $("#grid"), filters = $("#filters"), empty = $("#empty");
let active = "all";

/* ===== Bahasa (i18n): teks ada di lang/<kode>.json ===== */
const LANGS = ["id", "en"];
const FALLBACK = { // dipakai hanya bila file JSON gagal dimuat
  "cat.all": "Semua", "cat.web": "Web", "cat.android": "Android", "cat.os": "Sistem Operasi",
  "btn.open": "Buka", "btn.code": "Kode", "btn.openTool": "Buka tool", "btn.download": "Unduh", "btn.play": "Lihat di Google Play",
  "order.waText": "Halo, saya {name}.\nJenis aplikasi: {type}\n\n{message}"
};
let dict = {}, lang = "id";

function t(key, vars) {
  const s = dict[key] ?? FALLBACK[key] ?? "";
  return typeof s === "string" && vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
}

function detectLang() {
  const q = new URLSearchParams(location.search).get("lang");
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem("lang"); if (LANGS.includes(s)) return s; } catch (e) {}
  return (navigator.language || "id").slice(0, 2) === "id" ? "id" : "en";
}

async function loadDict(l) {
  try {
    const r = await fetch(`lang/${l}.json?v=${ASSET_V}`);
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } catch (e) {
    console.warn("Gagal memuat bahasa", l, e);
    return {};
  }
}

function applyStatic() {
  document.documentElement.lang = lang;
  if (dict["meta.title"]) document.title = dict["meta.title"];
  $$("[data-i18n]").forEach(n => { if (dict[n.dataset.i18n] != null) n.textContent = dict[n.dataset.i18n]; });
  $$("[data-i18n-attr]").forEach(n => n.dataset.i18nAttr.split(";").forEach(pair => {
    const [attr, key] = pair.split(":");
    if (dict[key] != null) n.setAttribute(attr, dict[key]);
  }));
  $$(".lang button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
}

async function setLang(l, remember = true) {
  lang = l;
  dict = await loadDict(l);
  applyStatic();
  buildFilters();
  render();
  renderTools();
  document.documentElement.classList.remove("i18n-wait");
  if (remember) {
    try { localStorage.setItem("lang", l); } catch (e) {}
    const u = new URL(location.href); u.searchParams.set("lang", l);
    history.replaceState(null, "", u);
  }
}

/* ===== Daftar aplikasi ===== */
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

function iconNode(a) {
  if (!/\.(png|svg|webp|jpe?g)$/i.test(a.icon || "")) return a.icon || "🧩";
  const img = el("img", { src: /^https?:/.test(a.icon) ? a.icon : a.icon + "?v=" + ASSET_V, alt: "", width: "56", height: "56", loading: "lazy" });
  img.addEventListener("error", () => img.replaceWith("🧩"));
  return img;
}

function card(a) {
  const links = el("div", { class: "links" });
  if (a.repo) links.append(el("a", { href: a.repo, target: "_blank", rel: "noopener" }, t("btn.code")));
  const open = a.url ? pill("fa-solid fa-globe", a.url, t("btn.open"), t("aria.open", { name: a.name })) : "";
  const dl = a.download ? pill("fa-solid fa-download", a.download, t("btn.download"), t("aria.download", { name: a.name }), true) : "";
  const play = a.play ? pill("fa-brands fa-google-play", a.play, t("btn.play"), t("aria.play", { name: a.name })) : "";
  const live = a.status === "live";
  const badge = a.status ? el("span", { class: "status " + (live ? "live" : "dev") }, t(live ? "status.live" : "status.dev")) : "";
  const tags = dict[`app.${a.key}.tags`] || [];
  return el("article", { class: "app" },
    el("div", { class: "ico", "aria-hidden": "true" }, iconNode(a)),
    badge,
    el("h3", {}, a.name),
    el("p", {}, t(`app.${a.key}.desc`)),
    el("div", { class: "tags" }, tags.map(x => el("span", { class: "tag" }, x))),
    links,
    open,
    dl,
    play
  );
}

function render() {
  grid.replaceChildren();
  const list = APPS.filter(a => active === "all" || a.category === active);
  list.forEach(a => grid.append(card(a)));
  empty.hidden = list.length > 0;
  $$(".chip", filters).forEach(c => c.setAttribute("aria-pressed", String(c.dataset.cat === active)));
}

function renderTools() {
  const box = $("#tool-list");
  box.replaceChildren();
  TOOLS.forEach(x => {
    const name = t(`tool.${x.key}.name`);
    box.append(el("article", { class: "tool" },
      el("div", { class: "tool-ico", "aria-hidden": "true" }, el("i", { class: x.icon })),
      el("div", { class: "tool-txt" }, el("h3", {}, name), el("p", {}, t(`tool.${x.key}.desc`))),
      el("a", { class: "tool-go", href: x.url, target: "_blank", rel: "noopener", "aria-label": t("aria.openTool", { name }) },
        el("span", {}, t("btn.openTool")), el("i", { class: "fa-solid fa-arrow-up-right-from-square", "aria-hidden": "true" }))
    ));
  });
}

function buildFilters() {
  filters.replaceChildren();
  ["all", ...new Set(APPS.map(a => a.category))].forEach(cat => {
    const b = el("button", { class: "chip", type: "button", "data-cat": cat, "aria-pressed": "false" }, t("cat." + cat));
    b.addEventListener("click", () => { active = cat; render(); });
    filters.append(b);
  });
}

$("#stat-apps").textContent = APPS.length;
$("#stat-live").textContent = APPS.filter(a => a.status === "live").length;
$("#year").textContent = new Date().getFullYear();

/* Pilihan bahasa */
$$(".lang button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));
setLang(detectLang(), false);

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
  const text = t("order.waText", { name: nama, type: f.jenis.selectedOptions[0].textContent, message: pesan });
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
});
