import "../css/styles.css";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import {
  CONTACT,
  DESTINATIONS,
  THEMES,
  GEMS,
  FOODS,
  LANDMARKS,
  FESTIVALS,
  CRAFTS,
  TRADITIONS,
  ADVENTURES,
  FEATURED_NATURE,
  GALLERY,
  getDestination,
  mapsUrl,
} from "./data.js";
import { PHOTO_CREDITS } from "./credits-data.js";
import { getSaved, toggleSaved, isSaved, clearSaved } from "./saved.js";
import { applyDomI18n, getLang, setLang, t, tCat, tDuration, tRegion } from "./i18n.js";
import {
  adventureCopy,
  craftCopy,
  destCopy,
  festivalCopy,
  foodCopy,
  galleryLabel,
  gemCopy,
  landmarkCopy,
  natureCopy,
  themeCopy,
  traditionCopy,
} from "./i18n-copy.js";

const page = document.body.dataset.page || "home";

const NAV = [
  ["home", "/", "nav.home"],
  ["destinations", "/destinations.html", "nav.destinations"],
  ["nature", "/nature.html", "nav.nature"],
  ["culture", "/culture.html", "nav.culture"],
  ["food", "/food.html", "nav.food"],
  ["about", "/about.html", "nav.about"],
  ["contact", "/contact.html", "nav.contact"],
];

const DEFAULT_INTERESTS = ["nature", "history", "food", "adventure"];

let chromeBound = false;
let heroTimer = 0;
let heroFadeTimer = 0;
let heroPreloaded = false;
let homeMap = null;
let fullMap = null;
let destFilter = "All";
let destBound = false;
let cultureBound = false;
let savedBound = false;
let plannerBound = false;
let plannerState = null;
let lastPlan = null;

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function photoUrl(file) {
  if (!file) return "";
  return file.startsWith("/") ? file : `/photos/${file}`;
}

function ph(tone, label, extra = "", photo = "") {
  const src = photoUrl(photo);
  const img = src ? `<img src="${src}" alt="${esc(label)}" loading="lazy" class="ph-img" />` : "";
  return `<div class="ph ph-${tone} ${src ? "has-img" : ""} ${extra}" data-label="${esc(label)}">${img}</div>`;
}

function paintStaticPhotos() {
  document.querySelectorAll(".ph[data-photo]").forEach((el) => {
    const src = photoUrl(el.dataset.photo);
    if (!src) return;
    el.classList.add("has-img");
    if (el.querySelector(".ph-img")) return;
    const img = document.createElement("img");
    img.src = src;
    img.alt = el.dataset.label || "";
    img.loading = "lazy";
    img.className = "ph-img";
    el.prepend(img);
  });
}

function heartSvg() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.35 10.62 19.1C6.48 15.38 3.75 12.9 3.75 9.78 3.75 7.22 5.72 5.3 8.22 5.3c1.48 0 2.9.7 3.78 1.8.88-1.1 2.3-1.8 3.78-1.8 2.5 0 4.47 1.92 4.47 4.48 0 3.12-2.73 5.6-6.87 9.32L12 20.35z"/></svg>`;
}

function destCard(d) {
  const saved = isSaved(d.id);
  return `
    <article class="dest-card" data-id="${d.id}" data-category="${d.category}" data-tags="${d.tags.join(",")}" data-name="${d.name.toLowerCase()}">
      <div class="dest-media">
        ${ph(d.tone, d.name, "ph-zoom", d.photo)}
        <span class="chip">${esc(tCat(d.category))}</span>
        <button class="heart-btn ${saved ? "is-saved" : ""}" type="button" data-save="${d.id}" aria-label="${esc(t("card.save", { name: d.name }))}">${heartSvg()}</button>
        <div class="meta-row"><span>${esc(tDuration(d.duration))}</span>${d.elevation ? `<span>${d.elevation}</span>` : ""}</div>
      </div>
      <div class="dest-body">
        <div class="region">${esc(tRegion(d.region))}</div>
        <h3>${d.name}</h3>
        <p>${esc(destCopy(d, "summary"))}</p>
        <a class="explore-link" href="/destination.html?id=${d.id}"><span>${esc(t("card.more").replace(" →", "").replace("→", "").trim())}</span><span class="explore-arrow" aria-hidden="true">→</span></a>
      </div>
    </article>`;
}

function foundLabel(n) {
  return n === 1 ? t("dest.found", { n }) : t("dest.foundPlural", { n });
}

function summaryLabel(days, places) {
  if (days === 1 && places === 1) return t("plan.summaryOne", { days, places });
  if (days === 1) return t("plan.summaryOneDay", { days, places });
  if (places === 1) return t("plan.summaryOnePlace", { days, places });
  return t("plan.summary", { days, places });
}

function compassSvg() {
  return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M14.8 9.2 13 13l-3.8 1.8L11 11z"/></svg>`;
}

function pinSvg() {
  return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z"/><circle cx="12" cy="10" r="2.2"/></svg>`;
}

function gemSvg() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3 4 9l8 12 8-12z"/><path d="M4 9h16"/></svg>`;
}

function themeIcon(id) {
  const icons = {
    cities: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 20V9l5-3 5 3v11M14 20V7l6-3v16M8 20v-4h2v4"/></svg>`,
    mountains: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 19 9 8l4 6 2-3 6 8H3z"/></svg>`,
    lakes: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 14c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2M4 18c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2"/><path d="M12 4c2 3 4 5 4 7a4 4 0 1 1-8 0c0-2 2-4 4-7z"/></svg>`,
    monuments: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 20h16M6 20V10l6-5 6 5v10M10 20v-6h4v6"/></svg>`,
    heritage: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>`,
    gems: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3 4 9l8 12 8-12z"/><path d="M4 9h16"/></svg>`,
  };
  return icons[id] || icons.cities;
}

function savedBadge() {
  const n = getSaved().length;
  return n ? `<span class="saved-count">${n}</span>` : "";
}

function paintSavedBadge() {
  document.querySelectorAll("[data-saved-link]").forEach((el) => {
    el.querySelector(".saved-count")?.remove();
    const n = getSaved().length;
    if (n) el.insertAdjacentHTML("beforeend", `<span class="saved-count">${n}</span>`);
  });
}

function placeLangKnob() {
  const sw = document.querySelector(".lang-switch");
  const knob = sw?.querySelector(".lang-knob");
  const active = sw?.querySelector("button.is-active");
  if (!sw || !knob || !active) return;
  const size = 28;
  knob.style.width = `${size}px`;
  knob.style.height = `${size}px`;
  const left = active.offsetLeft + (active.offsetWidth - size) / 2;
  const top = active.offsetTop + (active.offsetHeight - size) / 2;
  knob.style.transform = `translate(${left}px, ${top}px)`;
}

if (!window.__akLangKnobBound) {
  window.__akLangKnobBound = true;
  window.addEventListener("resize", placeLangKnob);
  document.fonts?.ready?.then(placeLangKnob);
}

function renderHeader() {
  const mount = document.getElementById("site-header");
  if (!mount) return;
  const links = NAV.map(
    ([id, href, key]) =>
      `<a href="${href}" class="${page === id || (page === "destination" && id === "destinations") ? "is-active" : ""}">${esc(t(key))}</a>`
  ).join("");
  const lang = getLang();
  mount.innerHTML = `
    <header class="site-header ${window.scrollY > 24 ? "is-solid" : ""}" id="header">
      <div class="header-inner">
        <a class="logo" href="/"><span class="logo-mark" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M4 24 12 10l5 8 3-4 8 10H4z" fill="currentColor"/></svg></span> AroundKosova</a>
        <nav class="nav">${links}</nav>
        <div class="header-tools">
          <a class="icon-btn saved-link" href="/saved.html" data-saved-link aria-label="${esc(t("nav.saved"))}">${heartSvg()}${savedBadge()}</a>
          <div class="lang-switch" data-lang="${lang}" role="group" aria-label="${esc(t("nav.language"))}">
            <span class="lang-knob" aria-hidden="true"></span>
            <button type="button" data-set-lang="en" class="${lang === "en" ? "is-active" : ""}" aria-pressed="${lang === "en"}">EN</button>
            <button type="button" data-set-lang="sq" class="${lang === "sq" ? "is-active" : ""}" aria-pressed="${lang === "sq"}">SQ</button>
          </div>
          <button class="icon-btn" type="button" id="search-open" aria-label="${esc(t("nav.search"))}">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          </button>
          <a class="btn btn-gold plan-btn" href="/plan.html">${compassSvg()} ${esc(t("nav.plan"))}</a>
          <button class="icon-btn menu-toggle" type="button" id="menu-toggle" aria-label="${esc(t("nav.menu"))}">☰</button>
        </div>
      </div>
    </header>
    <nav class="mobile-nav" id="mobile-nav">${links}<a class="btn btn-gold" href="/plan.html">${esc(t("nav.plan"))}</a></nav>
    <div class="search-overlay" id="search-overlay">
      <div class="search-panel">
        <div class="search-field"><input id="global-search" type="search" placeholder="${esc(t("search.placeholder"))}" /></div>
        <div class="search-results" id="search-results"></div>
      </div>
    </div>`;
  placeLangKnob();
}

function renderFooter() {
  const mount = document.getElementById("site-footer");
  if (!mount) return;
  mount.innerHTML = `
    <footer class="site-footer">
      <div class="wrap footer-grid">
        <div>
          <a class="logo" href="/"><span class="logo-mark" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M4 24 12 10l5 8 3-4 8 10H4z" fill="currentColor"/></svg></span> AroundKosova</a>
          <p class="lead" style="margin-top:14px;color:rgba(255,255,255,.72)">${esc(t("footer.lead"))}</p>
        </div>
        <div>
          <h3>${esc(t("footer.explore"))}</h3>
          <ul>
            <li><a href="/destinations.html">${esc(t("nav.destinations"))}</a></li>
            <li><a href="/nature.html">${esc(t("nav.nature"))}</a></li>
            <li><a href="/culture.html">${esc(t("nav.culture"))}</a></li>
            <li><a href="/food.html">${esc(t("nav.food"))}</a></li>
            <li><a href="/destinations.html?filter=Culture">${esc(t("footer.gems"))}</a></li>
          </ul>
        </div>
        <div>
          <h3>${esc(t("footer.plan"))}</h3>
          <ul>
            <li><a href="/#map">${esc(t("footer.map"))}</a></li>
            <li><a href="/plan.html">${esc(t("footer.planner"))}</a></li>
            <li><a href="/#gallery">${esc(t("footer.gallery"))}</a></li>
            <li><a href="/saved.html">${esc(t("nav.saved"))}</a></li>
            <li><a href="/about.html">${esc(t("nav.about"))}</a></li>
          </ul>
        </div>
        <div>
          <h3>${esc(t("footer.contact"))}</h3>
          <ul>
            <li><a href="mailto:${CONTACT.email}">${CONTACT.email}</a></li>
            <li><a href="${CONTACT.socialHref}" target="_blank" rel="noreferrer">${esc(CONTACT.socialDisplay)}</a></li>
          </ul>
        </div>
      </div>
      <div class="wrap footer-bottom">
        <span>${esc(t("footer.rights"))}</span>
        <button class="credits-link" type="button" id="credits-open">${esc(t("footer.credits"))}</button>
      </div>
    </footer>
    <div class="credits-overlay" id="credits-overlay" hidden>
      <div class="credits-dialog" role="dialog" aria-modal="true" aria-labelledby="credits-title">
        <div class="credits-head">
          <h2 id="credits-title">${esc(t("credits.title"))}</h2>
          <button class="icon-btn" type="button" id="credits-close" aria-label="${esc(t("credits.close"))}">×</button>
        </div>
        <p class="lead">${esc(t("credits.lead"))}</p>
        <ul class="credits-list">
          ${PHOTO_CREDITS.map(
            (c) => `<li>
              <strong>${esc(c.file)}</strong>
              <span>${esc(c.artist)} · ${esc(c.license)}</span>
              <span>${esc(c.title)}</span>
              <a href="${esc(c.page)}" target="_blank" rel="noreferrer">Wikimedia Commons</a>
              ${c.licenseUrl ? `<a href="${esc(c.licenseUrl)}" target="_blank" rel="noreferrer">${esc(c.license)}</a>` : ""}
            </li>`
          ).join("")}
        </ul>
      </div>
    </div>
    <button class="to-top" type="button" id="to-top" aria-label="${esc(t("footer.top"))}">↑</button>`;
}

function paintSearchResults() {
  const input = document.getElementById("global-search");
  const results = document.getElementById("search-results");
  if (!input || !results) return;
  const q = input.value.trim().toLowerCase();
  const hits = DESTINATIONS.filter((d) => !q || d.name.toLowerCase().includes(q) || d.region.toLowerCase().includes(q) || tRegion(d.region).toLowerCase().includes(q)).slice(0, 8);
  results.innerHTML = hits.map((d) => `<a href="/destination.html?id=${d.id}">${d.name} · ${esc(tRegion(d.region))}</a>`).join("") || `<p>${esc(t("search.empty"))}</p>`;
}

function onScroll() {
  document.getElementById("header")?.classList.toggle("is-solid", window.scrollY > 24);
  document.getElementById("to-top")?.classList.toggle("is-visible", window.scrollY > 400);
}

function bindChrome() {
  onScroll();
  if (!chromeBound) {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("saved-changed", paintSavedBadge);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.getElementById("credits-overlay")?.classList.remove("is-open");
        const overlay = document.getElementById("credits-overlay");
        if (overlay) overlay.hidden = true;
        document.getElementById("search-overlay")?.classList.remove("is-open");
      }
    });
    chromeBound = true;
  }

  document.getElementById("menu-toggle")?.addEventListener("click", () => {
    document.getElementById("mobile-nav")?.classList.toggle("is-open");
  });
  document.querySelectorAll("[data-set-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.setLang === getLang()) return;
      setLang(btn.dataset.setLang);
      refreshApp();
    });
  });
  document.getElementById("to-top")?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  const overlay = document.getElementById("search-overlay");
  const input = document.getElementById("global-search");
  document.getElementById("search-open")?.addEventListener("click", () => {
    overlay?.classList.add("is-open");
    input?.focus();
  });
  overlay?.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.classList.remove("is-open");
  });
  input?.addEventListener("input", paintSearchResults);
  paintSearchResults();

  const creditsOverlay = document.getElementById("credits-overlay");
  const openCredits = () => {
    if (!creditsOverlay) return;
    creditsOverlay.hidden = false;
    creditsOverlay.classList.add("is-open");
    document.getElementById("credits-close")?.focus();
  };
  const closeCredits = () => {
    if (!creditsOverlay) return;
    creditsOverlay.classList.remove("is-open");
    creditsOverlay.hidden = true;
  };
  document.getElementById("credits-open")?.addEventListener("click", openCredits);
  document.getElementById("credits-close")?.addEventListener("click", closeCredits);
  creditsOverlay?.addEventListener("click", (e) => {
    if (e.target === creditsOverlay) closeCredits();
  });
}

function bindSaves(root = document) {
  root.querySelectorAll("[data-save]").forEach((btn) => {
    if (btn.dataset.bound === "1") return;
    btn.dataset.bound = "1";
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const on = toggleSaved(btn.dataset.save);
      btn.classList.toggle("is-saved", on);
      if (btn.classList.contains("btn")) btn.textContent = on ? t("detail.saved") : t("detail.save");
    });
  });
}

function enableDrag(el) {
  if (!el || el.dataset.dragBound === "1") return;
  el.dataset.dragBound = "1";
  let down = false;
  let startX = 0;
  let startLeft = 0;
  el.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a")) return;
    down = true;
    startX = e.clientX;
    startLeft = el.scrollLeft;
    el.classList.add("is-dragging");
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener("pointermove", (e) => {
    if (!down) return;
    el.scrollLeft = startLeft - (e.clientX - startX);
  });
  const stop = () => {
    down = false;
    el.classList.remove("is-dragging");
  };
  el.addEventListener("pointerup", stop);
  el.addEventListener("pointerleave", stop);
  el.addEventListener("scroll", () => {
    const bar = document.querySelector("[data-gallery-bar] span");
    if (!bar || el.id !== "gallery-track") return;
    const max = el.scrollWidth - el.clientWidth || 1;
    bar.style.transform = `translateX(${(el.scrollLeft / max) * 250}%)`;
  });
}

function reveal() {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) en.target.classList.add("is-in");
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
}

function parallax() {
  const media = document.querySelector(".parallax-media");
  if (!media || media.dataset.parallaxBound === "1") return;
  media.dataset.parallaxBound = "1";
  window.addEventListener(
    "scroll",
    () => {
      const rect = media.parentElement.getBoundingClientRect();
      media.style.setProperty("--parallax", `${rect.top * -0.15}px`);
    },
    { passive: true }
  );
}

function renderHome() {
  const carousel = document.getElementById("dest-carousel");
  if (carousel) carousel.innerHTML = DESTINATIONS.slice(0, 10).map(destCard).join("");

  const themes = document.getElementById("theme-grid");
  if (themes) {
    themes.innerHTML = THEMES.map(
      (item) => `
      <a class="theme-card reveal is-in" href="${item.href}">
        ${ph(item.tone, themeCopy(item, "title"), "ph-zoom", item.photo)}
        <span class="theme-ico" aria-hidden="true">${themeIcon(item.id)}</span>
        <span class="theme-pin" aria-hidden="true">${pinSvg()}</span>
        <div class="overlay">
          <h3>${esc(themeCopy(item, "title"))}</h3>
          <p>${esc(themeCopy(item, "text"))}</p>
          <span class="discover">${esc(t("card.discover"))}</span>
        </div>
      </a>`
    ).join("");
  }

  const gems = document.getElementById("gem-grid");
  if (gems) {
    gems.innerHTML = GEMS.map(
      (g) => `
      <a class="gem-card reveal is-in" href="/destination.html?id=${g.id}">
        ${ph(g.tone, g.title, "ph-zoom", g.photo)}
        <div class="overlay">
          <span class="gem-pill">${gemSvg()}${esc(t("card.hiddenGems"))}</span>
          <h3>${esc(g.title)}</h3>
          <p>${esc(gemCopy(g, "text"))}</p>
        </div>
      </a>`
    ).join("");
  }

  const foods = document.getElementById("home-food");
  if (foods) {
    foods.innerHTML = FOODS.slice(0, 3)
      .map(
        (f) => `
      <article class="food-card reveal is-in">
        ${ph(f.tone, f.name, "ph-zoom", f.photo)}
        <div class="body">
          <div class="region">${esc(foodCopy(f, "kicker"))}</div>
          <h3>${f.name}</h3>
          <p>${esc(foodCopy(f, "text"))}</p>
        </div>
      </article>`
      )
      .join("");
  }

  const gallery = document.getElementById("gallery-track");
  if (gallery) gallery.innerHTML = GALLERY.map((g) => ph(g.tone, galleryLabel(g.label), "", g.photo)).join("");

  setupHero();
  setupMap();
  enableDrag(carousel);
  enableDrag(gallery);
}

const HERO_SLIDES = [
  { tone: "forest", label: "Rugova Canyon, Peja", photo: "rugova.jpg" },
  { tone: "lake", label: "Leqinat Lake, Rugova", photo: "leqinat-2.jpg" },
  { tone: "stone", label: "Old Stone Bridge, Prizren", photo: "prizren-bridge.jpg" },
  { tone: "snow", label: "Sharr Mountains National Park", photo: "sharr.jpg" },
];

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function preloadHeroImages() {
  if (heroPreloaded) return;
  heroPreloaded = true;
  HERO_SLIDES.forEach((slide) => {
    const img = new Image();
    img.decoding = "async";
    img.src = photoUrl(slide.photo);
  });
}

function freezeHeroKen(slide) {
  const img = slide?.querySelector(".ph-img");
  if (!img) return;
  const transform = getComputedStyle(img).transform;
  img.style.animation = "none";
  img.style.transform = !transform || transform === "none" ? "scale(1.04)" : transform;
}

function resetHeroKen(slide) {
  const img = slide?.querySelector(".ph-img");
  if (!img) return;
  img.style.animation = "";
  img.style.transform = "";
}

function setupHero() {
  const media = document.getElementById("hero-media");
  const bars = document.getElementById("hero-dots");
  const caption = document.getElementById("hero-caption");
  if (!media || !bars) return;
  preloadHeroImages();
  let i = Number(media.dataset.slide || 0);
  if (media.dataset.ready !== "1") {
    media.innerHTML = HERO_SLIDES.map(
      (slide, idx) => `<div class="hero-slide ${idx === i ? "is-active" : ""}">${ph(slide.tone, slide.label, "", slide.photo)}</div>`
    ).join("");
    media.querySelectorAll("img").forEach((img, idx) => {
      img.loading = "eager";
      if (idx === i) img.fetchPriority = "high";
    });
    media.dataset.ready = "1";
  }
  const paintChrome = () => {
    bars.innerHTML = HERO_SLIDES.map(
      (_, idx) => `<button type="button" class="${idx === i ? "is-active" : ""}" data-dot="${idx}" aria-label="${esc(t("home.slide", { n: idx + 1 }))}"></button>`
    ).join("");
    if (caption) caption.textContent = HERO_SLIDES[i].label;
  };
  const showSlide = (next, animate) => {
    const slides = [...media.querySelectorAll(".hero-slide")];
    const prev = slides.findIndex((el) => el.classList.contains("is-active"));
    i = next;
    media.dataset.slide = String(i);
    paintChrome();
    if (prev === i || prev < 0 || !animate || prefersReducedMotion()) {
      window.clearTimeout(heroFadeTimer);
      slides.forEach((el, idx) => {
        el.classList.toggle("is-active", idx === i);
        el.classList.remove("is-leaving");
        if (idx !== i) resetHeroKen(el);
      });
      return;
    }
    const outgoing = slides[prev];
    const incoming = slides[i];
    window.clearTimeout(heroFadeTimer);
    slides.forEach((el) => {
      if (el !== outgoing && el !== incoming) {
        el.classList.remove("is-active", "is-leaving");
        resetHeroKen(el);
      }
    });
    freezeHeroKen(outgoing);
    outgoing.classList.remove("is-active");
    outgoing.classList.add("is-leaving");
    resetHeroKen(incoming);
    incoming.classList.add("is-active");
    heroFadeTimer = window.setTimeout(() => {
      outgoing.classList.remove("is-leaving");
      resetHeroKen(outgoing);
    }, 1600);
  };
  showSlide(i, false);
  if (bars.dataset.bound !== "1") {
    bars.dataset.bound = "1";
    bars.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-dot]");
      if (!btn) return;
      const next = Number(btn.dataset.dot);
      if (next === Number(media.dataset.slide || 0)) return;
      showSlide(next, true);
    });
  }
  if (!heroTimer) {
    heroTimer = window.setInterval(() => {
      const next = (Number(media.dataset.slide || 0) + 1) % HERO_SLIDES.length;
      showSlide(next, true);
    }, 7000);
  }
}

function pinColor(category) {
  if (category === "Nature" || category === "Adventure") return "#1f7a4d";
  if (category === "History" || category === "Culture") return "#d4a017";
  return "#2f9e6b";
}

function teardropIcon(color) {
  return L.divIcon({
    className: "map-teardrop",
    html: `<span class="map-teardrop-pin" style="--pin:${color}"></span>`,
    iconSize: [28, 40],
    iconAnchor: [14, 40],
    popupAnchor: [0, -36],
  });
}

function popupHtml(d) {
  return `
    <div class="place-popup-card">
      ${ph(d.tone, d.name, "", d.photo)}
      <div class="body">
        <span class="chip">${esc(tCat(d.category))}</span>
        <h3>${esc(d.name)}</h3>
        <p>${esc(destCopy(d, "summary"))}</p>
        <div class="popup-actions">
          <a class="btn btn-green" href="/destination.html?id=${d.id}">${esc(t("map.details"))}</a>
          <a class="btn btn-outline" href="${mapsUrl(d)}" target="_blank" rel="noreferrer">${esc(t("map.directions"))}</a>
        </div>
      </div>
    </div>`;
}

function addTerrainLayer(map) {
  L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
    maxZoom: 17,
    attribution: '© <a href="https://opentopomap.org">OpenTopoMap</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
}

function fillMap(map) {
  DESTINATIONS.forEach((d) => {
    const marker = L.marker([d.lat, d.lng], { icon: teardropIcon(pinColor(d.category)), title: d.name }).addTo(map);
    marker.bindPopup(popupHtml(d), {
      className: "place-popup",
      maxWidth: 280,
      minWidth: 240,
      closeButton: true,
      autoClose: true,
      closeOnClick: true,
    });
  });
}

function createKosovoMap(el, { zoom = 8 } = {}) {
  const map = L.map(el, {
    scrollWheelZoom: false,
    zoomControl: true,
    attributionControl: true,
  }).setView([42.58, 20.9], zoom);
  addTerrainLayer(map);
  fillMap(map);
  map.on("focus", () => map.scrollWheelZoom.enable());
  map.on("mouseout", () => map.scrollWheelZoom.disable());
  return map;
}

function destroyMap(map) {
  if (!map) return null;
  map.remove();
  return null;
}

function setupMap() {
  const el = document.getElementById("kosovo-map");
  if (!el) return;
  homeMap = destroyMap(homeMap);
  el.innerHTML = "";
  homeMap = createKosovoMap(el, { zoom: 9 });
  window.setTimeout(() => homeMap?.invalidateSize(), 80);

  const expand = document.getElementById("map-expand");
  const overlay = document.getElementById("map-overlay");
  const fullEl = document.getElementById("kosovo-map-full");
  const closeBtn = document.getElementById("map-close");
  if (expand && overlay && fullEl && expand.dataset.bound !== "1") {
    expand.dataset.bound = "1";
    const closeFull = () => {
      overlay.hidden = true;
      overlay.classList.remove("is-open");
      fullMap = destroyMap(fullMap);
    };
    expand.addEventListener("click", () => {
      homeMap?.closePopup();
      overlay.hidden = false;
      overlay.classList.add("is-open");
      fullMap = destroyMap(fullMap);
      fullEl.innerHTML = "";
      fullMap = createKosovoMap(fullEl, { zoom: 9 });
      window.setTimeout(() => fullMap?.invalidateSize(), 80);
    });
    closeBtn?.addEventListener("click", closeFull);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeFull();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && overlay.classList.contains("is-open")) closeFull();
    });
  }
}

function applyDestinations() {
  const grid = document.getElementById("dest-grid");
  const count = document.getElementById("dest-count");
  const search = document.getElementById("dest-search");
  if (!grid) return;
  const q = (search?.value || "").trim().toLowerCase();
  const items = DESTINATIONS.filter((d) => {
    const catOk = destFilter === "All" || d.tags.includes(destFilter) || d.category === destFilter;
    const qOk =
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.region.toLowerCase().includes(q) ||
      tRegion(d.region).toLowerCase().includes(q) ||
      destCopy(d, "summary").toLowerCase().includes(q);
    return catOk && qOk;
  });
  grid.innerHTML = items.map(destCard).join("") || `<p class="empty">${esc(t("dest.empty"))}</p>`;
  if (count) count.textContent = foundLabel(items.length);
  document.querySelectorAll("[data-filter]").forEach((p) => p.classList.toggle("is-active", p.dataset.filter === destFilter));
  bindSaves(grid);
  reveal();
}

function renderDestinations() {
  const grid = document.getElementById("dest-grid");
  const search = document.getElementById("dest-search");
  if (!grid) return;
  if (!destBound) {
    destFilter = new URLSearchParams(location.search).get("filter") || "All";
    document.querySelectorAll("[data-filter]").forEach((p) =>
      p.addEventListener("click", () => {
        destFilter = p.dataset.filter;
        applyDestinations();
      })
    );
    search?.addEventListener("input", applyDestinations);
    destBound = true;
  }
  applyDestinations();
}

function renderDestination() {
  const root = document.getElementById("destination-root");
  if (!root) return;
  const id = new URLSearchParams(location.search).get("id");
  const d = getDestination(id) || DESTINATIONS[0];
  document.title = `${d.name} · AroundKosova`;
  root.innerHTML = `
    <section class="page-hero">
      <div class="page-hero-media">${ph(d.tone, d.name, "", d.photo)}</div>
      <div class="hero-copy">
        <span class="eyebrow">${esc(tRegion(d.region))}</span>
        <h1>${d.name}</h1>
        <p class="lead">${esc(destCopy(d, "summary"))}</p>
      </div>
    </section>
    <section class="section">
      <div class="wrap split">
        <div>
          <span class="eyebrow green">${esc(tCat(d.category))}</span>
          <h2>${d.name}</h2>
          <p class="lead">${esc(destCopy(d, "detail"))}</p>
          <p class="lead">${esc(t("detail.duration", { value: tDuration(d.duration) }))}${d.elevation ? ` · ${d.elevation}` : ""}</p>
          <div class="hero-actions">
            <button class="btn btn-green" type="button" data-save="${d.id}">${isSaved(d.id) ? t("detail.saved") : t("detail.save")}</button>
            <a class="btn btn-outline" href="${mapsUrl(d)}" target="_blank" rel="noreferrer">${esc(t("map.directions"))}</a>
            <a class="btn btn-gold" href="/plan.html">${esc(t("detail.plan"))}</a>
          </div>
        </div>
        ${ph(d.tone, d.name, "detail-photo", d.photo2 || d.photo)}
      </div>
    </section>`;
  bindSaves(root);
}

function renderNature() {
  const root = document.getElementById("nature-features");
  if (root) {
    root.innerHTML = FEATURED_NATURE.map(
      (f, i) => `
      <article class="feature-row ${i % 2 ? "reverse" : ""} reveal is-in">
        <div class="collage">
          ${ph(f.tones[0], f.title, "main", f.photos?.[0])}
          ${ph(f.tones[1], `${f.title} detail`, "", f.photos?.[1])}
          ${ph(f.tones[2], `${f.title} landscape`, "", f.photos?.[2])}
        </div>
        <div>
          <div class="num">${f.num}</div>
          <div class="region">${esc(natureCopy(f, "kicker"))}</div>
          <h2>${f.title}</h2>
          <p class="lead">${esc(natureCopy(f, "text"))}</p>
          <div class="tags">${natureCopy(f, "tags").map((tag) => `<span class="tag">${esc(tag)}</span>`).join("")}</div>
          <a class="btn btn-green" href="/destination.html?id=${f.dest}">${esc(t("nature.more"))}</a>
        </div>
      </article>`
    ).join("");
  }
  const grid = document.getElementById("adv-grid");
  if (grid) {
    grid.innerHTML = ADVENTURES.map(
      (a) => `<article class="adv-card reveal is-in"><div class="ico">▲</div><h3>${esc(adventureCopy(a, "title"))}</h3><p>${esc(adventureCopy(a, "text"))}</p></article>`
    ).join("");
  }
}

function renderCulture() {
  const trad = document.getElementById("trad-grid");
  if (trad) {
    trad.innerHTML = TRADITIONS.map(
      (item) =>
        `<article class="trad-card reveal is-in">${ph(item.tone, traditionCopy(item, "title"), "ph-zoom", item.photo)}<div class="overlay"><span class="eyebrow">${esc(traditionCopy(item, "kicker"))}</span><h3>${esc(traditionCopy(item, "title"))}</h3><p>${esc(traditionCopy(item, "text"))}</p></div></article>`
    ).join("");
  }
  const land = document.getElementById("land-grid");
  if (land) {
    land.innerHTML = LANDMARKS.map(
      (l) => `<article class="land-card reveal is-in">${ph(l.tone, l.name, "", l.photo)}<div class="body"><div class="region">${esc(l.place)}</div><h3>${l.name}</h3><p>${esc(landmarkCopy(l, "text"))}</p></div></article>`
    ).join("");
  }
  const list = document.getElementById("fest-list");
  if (list) {
    const active = Number(list.querySelector(".fest-item.is-active")?.dataset.fest || 0);
    list.innerHTML = FESTIVALS.map(
      (f, i) =>
        `<button class="fest-item ${i === active ? "is-active" : ""}" type="button" data-fest="${i}"><strong>${f.name}</strong><span>${esc(festivalCopy(f, "when"))}</span><p>${esc(festivalCopy(f, "text"))}</p></button>`
    ).join("");
    const festPhoto = document.getElementById("fest-photo");
    const paintFest = (index) => {
      const fest = FESTIVALS[index];
      if (!festPhoto || !fest) return;
      festPhoto.innerHTML = ph("dusk", fest.name, "", fest.photo);
    };
    paintFest(active);
    if (!cultureBound) {
      list.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-fest]");
        if (!btn) return;
        list.querySelectorAll(".fest-item").forEach((el) => el.classList.remove("is-active"));
        btn.classList.add("is-active");
        paintFest(Number(btn.dataset.fest));
      });
      cultureBound = true;
    }
  }
  const crafts = document.getElementById("craft-grid");
  if (crafts) {
    crafts.innerHTML = CRAFTS.map(
      (c) =>
        `<article class="food-card reveal is-in">${ph(c.tone, c.name, "", c.photo)}<div class="body"><div class="region">${esc(craftCopy(c, "place"))}</div><h3>${c.name}</h3><p>${esc(craftCopy(c, "text"))}</p></div></article>`
    ).join("");
  }
}

function renderFood() {
  const feature = document.getElementById("food-feature");
  const grid = document.getElementById("food-grid");
  const flija = FOODS[0];
  if (feature) {
    feature.innerHTML = `${ph(flija.tone, flija.name, "", flija.photo)}<div class="body"><span class="eyebrow green">${esc(foodCopy(flija, "kicker"))}</span><h2>${flija.name}</h2><p class="lead">${esc(foodCopy(flija, "text"))} ${esc(t("food.featureExtra"))}</p></div>`;
  }
  if (grid) {
    grid.innerHTML = FOODS.slice(1)
      .map((f) => `<article class="food-card reveal is-in">${ph(f.tone, f.name, "", f.photo)}<div class="body"><div class="region">${esc(foodCopy(f, "kicker"))}</div><h3>${f.name}</h3><p>${esc(foodCopy(f, "text"))}</p></div></article>`)
      .join("");
  }
}

function paintSaved() {
  const grid = document.getElementById("saved-grid");
  const count = document.getElementById("saved-count");
  if (!grid) return;
  const items = DESTINATIONS.filter((d) => isSaved(d.id));
  if (count) count.textContent = foundLabel(items.length);
  grid.innerHTML = items.length ? items.map(destCard).join("") : `<p class="empty">${esc(t("saved.empty"))}</p>`;
  bindSaves(grid);
}

function renderSaved() {
  if (!document.getElementById("saved-grid")) return;
  paintSaved();
  if (!savedBound) {
    window.addEventListener("saved-changed", paintSaved);
    document.getElementById("clear-saved")?.addEventListener("click", () => {
      clearSaved();
    });
    savedBound = true;
  }
}

function slotFor(place, slot) {
  if (!place) {
    return { free: true, title: t(`plan.${slot}`), text: t("plan.free"), tone: "forest", label: t("plan.free"), photo: "" };
  }
  const text =
    slot === "morning"
      ? destCopy(place, "summary")
      : slot === "afternoon"
        ? destCopy(place, "detail")
        : t("plan.eveningText", { name: place.name });
  return { free: false, title: place.name, text, tone: place.tone, label: place.name, photo: place.photo, region: place.region };
}

function pickSuggestions(interests, selected, days) {
  let pool = selected.length ? DESTINATIONS.filter((d) => selected.includes(d.id)) : DESTINATIONS.filter((d) => interests.some((i) => d.interests.includes(i)));
  if (!pool.length) pool = [...DESTINATIONS];
  const slots = [];
  for (let day = 1; day <= days; day += 1) {
    const morning = pool[(day - 1) % pool.length];
    const afternoon = pool[day % pool.length];
    const evening = pool[(day + 1) % pool.length];
    slots.push({
      day,
      morning: slotFor(morning, "morning"),
      afternoon: slotFor(afternoon, "afternoon"),
      evening: slotFor(evening, "evening"),
      overnight: evening.region,
    });
  }
  return slots;
}

function paintItinerary(plan, days) {
  const itinerary = document.getElementById("itinerary");
  if (!itinerary) return;
  itinerary.classList.add("is-open");
  itinerary.innerHTML = `
    <div class="toolbar itinerary-head">
      <div>
        <span class="eyebrow green">${esc(t("plan.your"))}</span>
        <h2>${esc(days === 1 ? t("plan.headingOne", { days }) : t("plan.heading", { days }))}</h2>
        <p class="lead">${esc(summaryLabel(days, plannerState?.selected.size || 0))}</p>
      </div>
      <button class="btn btn-outline" type="button" id="print-plan">${esc(t("plan.print"))}</button>
    </div>
    <div class="timeline">
      ${plan
        .map(
          (d) => `
        <article class="day-block">
          <div class="day-rail">
            <div class="day-badge">${esc(t("plan.day"))}<br>${d.day}</div>
          </div>
          <div class="day-card">
            ${["morning", "afternoon", "evening"]
              .map((slot) => {
                const s = d[slot];
                return `<div class="slot ${s.free ? "is-free" : ""}">${s.photo ? ph(s.tone, s.label, "", s.photo) : `<div class="slot-free-mark">·</div>`}<div><div class="region">${esc(t(`plan.${slot}`))}</div><h4>${esc(s.title)}</h4><p>${esc(s.text)}</p></div></div>`;
              })
              .join("")}
            <p class="overnight">${esc(t("plan.overnight", { region: tRegion(d.overnight) }))}</p>
          </div>
        </article>`
        )
        .join("")}
    </div>
    <div class="tips-dark">
      <article><strong>${esc(t("interest.nature"))}</strong><p>${esc(t("plan.tipNature"))}</p></article>
      <article><strong>${esc(t("interest.history"))}</strong><p>${esc(t("plan.tipHistory"))}</p></article>
      <article><strong>${esc(t("interest.adventure"))}</strong><p>${esc(t("plan.tipAdventure"))}</p></article>
      <article><strong>${esc(t("interest.food"))}</strong><p>${esc(t("plan.tipFood"))}</p></article>
    </div>`;
  document.getElementById("print-plan")?.addEventListener("click", () => window.print());
}

function paintPlanner() {
  if (!plannerState) return;
  const { selected, interests, days } = plannerState;
  const daysInput = document.getElementById("days-range");
  const daysValue = document.getElementById("days-value");
  const pickGrid = document.getElementById("pick-grid");
  const summary = document.getElementById("plan-summary");
  if (daysInput) daysInput.value = String(days);
  if (daysValue) daysValue.textContent = String(days);
  document.querySelectorAll("[data-days]").forEach((b) => b.classList.toggle("is-active", Number(b.dataset.days) === days));
  document.querySelectorAll("[data-interest]").forEach((btn) => btn.classList.toggle("is-on", interests.has(btn.dataset.interest)));
  if (pickGrid) {
    pickGrid.innerHTML = DESTINATIONS.map(
      (d) => `<button class="pick ${selected.has(d.id) ? "is-on" : ""}" type="button" data-pick="${d.id}">
        ${ph(d.tone, d.name, "", d.photo)}
        <span><strong>${d.name}</strong><br><small>${esc(tCat(d.category))}</small></span>
        <span class="pick-check" aria-hidden="true">✓</span>
      </button>`
    ).join("");
  }
  if (summary) summary.textContent = summaryLabel(days, selected.size);
  if (lastPlan) paintItinerary(pickSuggestions([...interests], [...selected], days), days);
}

function resetPlanner() {
  if (!plannerState) return;
  plannerState.selected.clear();
  plannerState.interests = new Set(DEFAULT_INTERESTS);
  plannerState.days = 3;
  lastPlan = null;
  const itinerary = document.getElementById("itinerary");
  if (itinerary) {
    itinerary.classList.remove("is-open");
    itinerary.innerHTML = "";
  }
  const note = document.getElementById("saved-seed-note");
  if (note) note.hidden = true;
  paintPlanner();
}

function renderPlanner() {
  const form = document.getElementById("planner-form");
  if (!form) return;
  if (!plannerState) {
    const params = new URLSearchParams(location.search);
    const fromSaved = params.get("from") === "saved";
    plannerState = {
      selected: new Set(fromSaved ? getSaved() : []),
      interests: new Set(DEFAULT_INTERESTS),
      days: 3,
      fromSaved,
    };
    const note = document.getElementById("saved-seed-note");
    if (note) note.hidden = !(fromSaved && plannerState.selected.size);
  }

  if (!plannerBound) {
    document.querySelectorAll("[data-interest]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.interest;
        if (plannerState.interests.has(key)) plannerState.interests.delete(key);
        else plannerState.interests.add(key);
        btn.classList.toggle("is-on", plannerState.interests.has(key));
      });
    });
    document.getElementById("pick-grid")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pick]");
      if (!btn) return;
      const id = btn.dataset.pick;
      if (plannerState.selected.has(id)) plannerState.selected.delete(id);
      else plannerState.selected.add(id);
      paintPlanner();
    });
    document.getElementById("days-range")?.addEventListener("input", (e) => {
      plannerState.days = Number(e.target.value);
      paintPlanner();
    });
    document.querySelectorAll("[data-days]").forEach((b) =>
      b.addEventListener("click", () => {
        plannerState.days = Number(b.dataset.days);
        paintPlanner();
      })
    );
    document.getElementById("start-over")?.addEventListener("click", resetPlanner);
    document.getElementById("generate-plan")?.addEventListener("click", () => {
      lastPlan = pickSuggestions([...plannerState.interests], [...plannerState.selected], plannerState.days);
      paintItinerary(lastPlan, plannerState.days);
      document.getElementById("itinerary")?.scrollIntoView({ behavior: "smooth" });
    });
    plannerBound = true;
  }
  paintPlanner();
}

function renderPage() {
  if (page === "home") renderHome();
  if (page === "destinations") renderDestinations();
  if (page === "destination") renderDestination();
  if (page === "nature") renderNature();
  if (page === "culture") renderCulture();
  if (page === "food") renderFood();
  if (page === "saved") renderSaved();
  if (page === "plan") renderPlanner();
}

function refreshApp() {
  applyDomI18n();
  renderHeader();
  renderFooter();
  bindChrome();
  renderPage();
  bindSaves();
  reveal();
}

applyDomI18n();
renderHeader();
renderFooter();
paintStaticPhotos();
bindChrome();
bindSaves();
reveal();
parallax();
renderPage();
bindSaves();
reveal();
