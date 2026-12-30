import "../css/styles.css";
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

const page = document.body.dataset.page || "home";

const NAV = [
  ["home", "/", "Home"],
  ["destinations", "/destinations.html", "Destinations"],
  ["nature", "/nature.html", "Nature & Adventure"],
  ["culture", "/culture.html", "Culture"],
  ["food", "/food.html", "Food"],
  ["about", "/about.html", "About"],
  ["contact", "/contact.html", "Contact"],
];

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
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20s-7-4.4-9.2-8.2C1 8.8 2.6 5.5 6 5.5c1.8 0 3.2 1 4 2.2.8-1.2 2.2-2.2 4-2.2 3.4 0 5 3.3 3.2 6.3C19 15.6 12 20 12 20z"/></svg>`;
}

function destCard(d) {
  const saved = isSaved(d.id);
  return `
    <article class="dest-card" data-id="${d.id}" data-category="${d.category}" data-tags="${d.tags.join(",")}" data-name="${d.name.toLowerCase()}">
      <div class="dest-media">
        ${ph(d.tone, d.name, "ph-zoom", d.photo)}
        <span class="chip">${d.category}</span>
        <button class="heart-btn ${saved ? "is-saved" : ""}" type="button" data-save="${d.id}" aria-label="Save ${d.name}">${heartSvg()}</button>
        <div class="meta-row"><span>${d.duration}</span>${d.elevation ? `<span>${d.elevation}</span>` : ""}</div>
        <div class="hover-overlay"><a class="btn btn-gold" href="/destination.html?id=${d.id}">Explore</a></div>
      </div>
      <div class="dest-body">
        <div class="region">${d.region}</div>
        <h3>${d.name}</h3>
        <p>${d.summary}</p>
        <a class="explore-link" href="/destination.html?id=${d.id}">Explore More →</a>
      </div>
    </article>`;
}

function renderHeader() {
  const mount = document.getElementById("site-header");
  if (!mount) return;
  const links = NAV.map(
    ([id, href, label]) =>
      `<a href="${href}" class="${page === id || (page === "destination" && id === "destinations") ? "is-active" : ""}">${label}</a>`
  ).join("");
  mount.innerHTML = `
    <header class="site-header" id="header">
      <div class="header-inner">
        <a class="logo" href="/"><span class="logo-mark">AK</span> AroundKosova</a>
        <nav class="nav">${links}</nav>
        <div class="header-tools">
          <button class="lang-btn" type="button" id="lang-toggle" aria-label="Language">EN</button>
          <a class="icon-btn" href="/saved.html" aria-label="Saved places">${heartSvg()}</a>
          <button class="icon-btn" type="button" id="search-open" aria-label="Search">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          </button>
          <a class="btn btn-gold" href="/plan.html">Plan a Trip</a>
          <button class="icon-btn menu-toggle" type="button" id="menu-toggle" aria-label="Menu">☰</button>
        </div>
      </div>
      <div class="lang-note" id="lang-note">Language toggle placeholder. Full translation is not included yet.</div>
    </header>
    <nav class="mobile-nav" id="mobile-nav">${links}<a class="btn btn-gold" href="/plan.html">Plan a Trip</a></nav>
    <div class="search-overlay" id="search-overlay">
      <div class="search-panel">
        <div class="search-field"><input id="global-search" type="search" placeholder="Search destinations..." /></div>
        <div class="search-results" id="search-results"></div>
      </div>
    </div>`;
}

function renderFooter() {
  const mount = document.getElementById("site-footer");
  if (!mount) return;
  mount.innerHTML = `
    <footer class="site-footer">
      <div class="wrap footer-grid">
        <div>
          <a class="logo" href="/"><span class="logo-mark">AK</span> AroundKosova</a>
          <p class="lead" style="margin-top:14px;color:rgba(255,255,255,.72)">Placeholder copy: a guide to Kosovo’s landscapes, traditions, and slow travel days in the heart of the Balkans.</p>
        </div>
        <div>
          <h3>Explore</h3>
          <ul>
            <li><a href="/destinations.html">Destinations</a></li>
            <li><a href="/nature.html">Nature & Adventure</a></li>
            <li><a href="/culture.html">Culture</a></li>
            <li><a href="/food.html">Food</a></li>
            <li><a href="/destinations.html?filter=Culture">Hidden Gems</a></li>
          </ul>
        </div>
        <div>
          <h3>Plan</h3>
          <ul>
            <li><a href="/#map">Map</a></li>
            <li><a href="/plan.html">Trip Planner</a></li>
            <li><a href="/#gallery">Gallery</a></li>
            <li><a href="/saved.html">Saved places</a></li>
            <li><a href="/about.html">About</a></li>
          </ul>
        </div>
        <div>
          <h3>Contact</h3>
          <ul>
            <li><a href="mailto:${CONTACT.email}">${CONTACT.email}</a></li>
            <li><a href="${CONTACT.socialHref}" target="_blank" rel="noreferrer">${CONTACT.socialLabel}</a></li>
          </ul>
        </div>
      </div>
      <div class="wrap footer-bottom">
        <span>© 2026 AroundKosova. All rights reserved.</span>
        <button class="credits-link" type="button" id="credits-open">Photo credits</button>
      </div>
    </footer>
    <div class="credits-overlay" id="credits-overlay" hidden>
      <div class="credits-dialog" role="dialog" aria-modal="true" aria-labelledby="credits-title">
        <div class="credits-head">
          <h2 id="credits-title">Photo credits</h2>
          <button class="icon-btn" type="button" id="credits-close" aria-label="Close photo credits">×</button>
        </div>
        <p class="lead">Photographs are stored locally and come from Wikimedia Commons under the licenses listed below.</p>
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
    <button class="to-top" type="button" id="to-top" aria-label="Back to top">↑</button>`;
}

function bindChrome() {
  const header = document.getElementById("header");
  const onScroll = () => {
    if (header) header.classList.toggle("is-solid", window.scrollY > 24);
    document.getElementById("to-top")?.classList.toggle("is-visible", window.scrollY > 400);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  document.getElementById("menu-toggle")?.addEventListener("click", () => {
    document.getElementById("mobile-nav")?.classList.toggle("is-open");
  });
  document.getElementById("lang-toggle")?.addEventListener("click", () => {
    document.getElementById("lang-note")?.classList.toggle("is-open");
  });
  document.getElementById("to-top")?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  const overlay = document.getElementById("search-overlay");
  const input = document.getElementById("global-search");
  const results = document.getElementById("search-results");
  document.getElementById("search-open")?.addEventListener("click", () => {
    overlay?.classList.add("is-open");
    input?.focus();
  });
  overlay?.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.classList.remove("is-open");
  });
  input?.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    const hits = DESTINATIONS.filter((d) => !q || d.name.toLowerCase().includes(q) || d.region.toLowerCase().includes(q)).slice(0, 8);
    results.innerHTML = hits.map((d) => `<a href="/destination.html?id=${d.id}">${d.name} · ${d.region}</a>`).join("") || "<p>No matches.</p>";
  });
  input?.dispatchEvent(new Event("input"));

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
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCredits();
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
    });
  });
}

function enableDrag(el) {
  if (!el) return;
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
  if (!media) return;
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
      (t) => `
      <a class="theme-card reveal" href="${t.href}">
        ${ph(t.tone, t.title, "ph-zoom", t.photo)}
        <div class="overlay">
          <h3>${t.title}</h3>
          <p>${t.text}</p>
          <span class="discover">Discover →</span>
          <span class="hover-cta btn btn-gold" style="margin-top:10px;width:max-content">Discover</span>
        </div>
      </a>`
    ).join("");
  }

  const gems = document.getElementById("gem-grid");
  if (gems) {
    gems.innerHTML = GEMS.map(
      (g) => `
      <a class="gem-card reveal" href="/destination.html?id=${g.id}">
        ${ph(g.tone, g.title, "ph-zoom", g.photo)}
        <div class="overlay">
          <span class="chip" style="position:static;width:max-content;margin-bottom:8px">Hidden Gem</span>
          <h3>${g.title}</h3>
          <p>${g.text}</p>
          <span class="hover-cta btn btn-gold" style="width:max-content">Explore</span>
        </div>
      </a>`
    ).join("");
  }

  const foods = document.getElementById("home-food");
  if (foods) {
    foods.innerHTML = FOODS.slice(0, 3)
      .map(
        (f) => `
      <article class="food-card reveal">
        ${ph(f.tone, f.name, "ph-zoom", f.photo)}
        <div class="body">
          <div class="region">${f.kicker}</div>
          <h3>${f.name}</h3>
          <p>${f.text}</p>
        </div>
      </article>`
      )
      .join("");
  }

  const gallery = document.getElementById("gallery-track");
  if (gallery) gallery.innerHTML = GALLERY.map((g) => ph(g.tone, g.label, "", g.photo)).join("");

  setupHero();
  setupMap();
  enableDrag(carousel);
  enableDrag(gallery);
}

function setupHero() {
  const slides = [
    { tone: "forest", label: "Rugova Canyon", photo: "rugova.jpg" },
    { tone: "lake", label: "Leqinat Lake", photo: "leqinat-2.jpg" },
    { tone: "snow", label: "Sharr Mountains", photo: "sharr.jpg" },
  ];
  const media = document.getElementById("hero-media");
  const dots = document.getElementById("hero-dots");
  if (!media || !dots) return;
  let i = 0;
  const paint = () => {
    media.innerHTML = ph(slides[i].tone, slides[i].label, "", slides[i].photo);
    dots.innerHTML = slides.map((_, idx) => `<button type="button" class="${idx === i ? "is-active" : ""}" data-dot="${idx}" aria-label="Slide ${idx + 1}"></button>`).join("");
  };
  paint();
  dots.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-dot]");
    if (!btn) return;
    i = Number(btn.dataset.dot);
    paint();
  });
  setInterval(() => {
    i = (i + 1) % slides.length;
    paint();
  }, 7000);
}

function setupMap() {
  const svg = document.getElementById("kosovo-map");
  const popup = document.getElementById("map-popup");
  if (!svg || !popup) return;
  const pins = DESTINATIONS.slice(0, 12);
  const pinSpots = {
    rugova: [270, 155],
    peja: [300, 195],
    gjeravica: [250, 230],
    decani: [285, 250],
    gjakova: [275, 310],
    mirusha: [340, 275],
    prizren: [320, 360],
    prevalla: [370, 385],
    brezovica: [430, 370],
    gadime: [430, 290],
    prishtina: [455, 225],
    "novo-brdo": [510, 250],
  };
  const project = (id, lat, lng) => {
    if (pinSpots[id]) return pinSpots[id];
    const x = ((lng - 20.0) / 1.55) * 280 + 220;
    const y = ((43.05 - lat) / 1.05) * 240 + 140;
    return [x, y];
  };
  svg.innerHTML = `
    <rect width="720" height="520" fill="#d5e4c4"/>
    <path d="M210 70 C280 40, 390 50, 470 90 C560 130, 610 190, 590 270 C575 340, 520 400, 430 440 C340 478, 250 460, 190 400 C130 340, 110 250, 140 170 C160 110, 180 90, 210 70 Z" fill="#b7cf9a" stroke="#7ea36a" stroke-width="3"/>
    <text x="360" y="500" text-anchor="middle" fill="#5d7a4c" font-size="16" font-family="Inter, sans-serif">Kosovo · map placeholder</text>
    ${pins
      .map((d) => {
        const [x, y] = project(d.id, d.lat, d.lng);
        const color = d.category === "Nature" || d.category === "Adventure" ? "#1f6b4a" : "#c9a45c";
        return `<g class="map-pin" data-id="${d.id}" transform="translate(${x} ${y})">
          <circle r="9" fill="${color}" stroke="white" stroke-width="2"/>
        </g>`;
      })
      .join("")}`;

  const open = (id, x, y) => {
    const d = getDestination(id);
    if (!d) return;
    popup.classList.add("is-open");
    const shell = svg.closest(".map-shell");
    const maxLeft = Math.max(16, (shell?.clientWidth || 720) - 336);
    const maxTop = Math.max(16, (shell?.clientHeight || 520) - 280);
    popup.style.left = `${Math.min(Math.max(x - 40, 16), maxLeft)}px`;
    popup.style.top = `${Math.min(Math.max(y - 40, 16), maxTop)}px`;
    popup.innerHTML = `
      ${ph(d.tone, d.name, "", d.photo)}
      <div class="body">
        <div class="region">${d.category}</div>
        <h3>${d.name}</h3>
        <p>${d.summary}</p>
        <div class="popup-actions">
          <a class="btn btn-green" href="/destination.html?id=${d.id}">View details →</a>
          <a class="btn btn-outline" href="${mapsUrl(d)}" target="_blank" rel="noreferrer">Directions</a>
        </div>
      </div>`;
  };

  svg.querySelectorAll(".map-pin").forEach((pin) => {
    pin.addEventListener("click", (e) => {
      const rect = svg.getBoundingClientRect();
      open(pin.dataset.id, e.clientX - rect.left, e.clientY - rect.top);
    });
  });
}

function renderDestinations() {
  const grid = document.getElementById("dest-grid");
  const count = document.getElementById("dest-count");
  const search = document.getElementById("dest-search");
  if (!grid) return;
  const params = new URLSearchParams(location.search);
  let filter = params.get("filter") || "All";
  const pills = document.querySelectorAll("[data-filter]");
  const apply = () => {
    const q = (search?.value || "").trim().toLowerCase();
    const items = DESTINATIONS.filter((d) => {
      const catOk = filter === "All" || d.tags.includes(filter) || d.category === filter;
      const qOk = !q || d.name.toLowerCase().includes(q) || d.region.toLowerCase().includes(q) || d.summary.toLowerCase().includes(q);
      return catOk && qOk;
    });
    grid.innerHTML = items.map(destCard).join("") || `<p class="empty">No places match that search.</p>`;
    if (count) count.textContent = `${items.length} place${items.length === 1 ? "" : "s"} found`;
    pills.forEach((p) => p.classList.toggle("is-active", p.dataset.filter === filter));
    bindSaves(grid);
    reveal();
  };
  pills.forEach((p) =>
    p.addEventListener("click", () => {
      filter = p.dataset.filter;
      apply();
    })
  );
  search?.addEventListener("input", apply);
  apply();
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
        <span class="eyebrow">${d.region}</span>
        <h1>${d.name}</h1>
        <p class="lead">${d.summary}</p>
      </div>
    </section>
    <section class="section">
      <div class="wrap split">
        <div>
          <span class="eyebrow green">${d.category}</span>
          <h2>${d.name}</h2>
          <p class="lead">${d.detail}</p>
          <p class="lead">Duration: ${d.duration}${d.elevation ? ` · ${d.elevation}` : ""}</p>
          <div class="hero-actions">
            <button class="btn btn-green" type="button" data-save="${d.id}">${isSaved(d.id) ? "Saved" : "Save place"}</button>
            <a class="btn btn-outline" href="${mapsUrl(d)}" target="_blank" rel="noreferrer">Directions</a>
            <a class="btn btn-gold" href="/plan.html">Plan a trip</a>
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
      <article class="feature-row ${i % 2 ? "reverse" : ""} reveal">
        <div class="collage">
          ${ph(f.tones[0], f.title, "main", f.photos?.[0])}
          ${ph(f.tones[1], `${f.title} detail`, "", f.photos?.[1])}
          ${ph(f.tones[2], `${f.title} landscape`, "", f.photos?.[2])}
        </div>
        <div>
          <div class="num">${f.num}</div>
          <div class="region">${f.kicker}</div>
          <h2>${f.title}</h2>
          <p class="lead">${f.text}</p>
          <div class="tags">${f.tags.map((t) => `<span class="tag">${t}</span>`).join("")}</div>
          <a class="btn btn-green" href="/destination.html?id=${f.dest}">Explore More →</a>
        </div>
      </article>`
    ).join("");
  }
  const grid = document.getElementById("adv-grid");
  if (grid) {
    grid.innerHTML = ADVENTURES.map(
      (a) => `<article class="adv-card reveal"><div class="ico">▲</div><h3>${a.title}</h3><p>${a.text}</p></article>`
    ).join("");
  }
}

function renderCulture() {
  const trad = document.getElementById("trad-grid");
  if (trad) {
    trad.innerHTML = TRADITIONS.map(
      (t) => `<article class="trad-card reveal">${ph(t.tone, t.title, "ph-zoom", t.photo)}<div class="overlay"><span class="eyebrow">${t.kicker}</span><h3>${t.title}</h3><p>${t.text}</p></div></article>`
    ).join("");
  }
  const land = document.getElementById("land-grid");
  if (land) {
    land.innerHTML = LANDMARKS.map(
      (l) => `<article class="land-card reveal">${ph(l.tone, l.name, "", l.photo)}<div class="body"><div class="region">${l.place}</div><h3>${l.name}</h3><p>${l.text}</p></div></article>`
    ).join("");
  }
  const list = document.getElementById("fest-list");
  if (list) {
    list.innerHTML = FESTIVALS.map(
      (f, i) => `<button class="fest-item ${i === 0 ? "is-active" : ""}" type="button" data-fest="${i}"><strong>${f.name}</strong><span>${f.when}</span><p>${f.text}</p></button>`
    ).join("");
    const festPhoto = document.getElementById("fest-photo");
    const paintFest = (index) => {
      const fest = FESTIVALS[index];
      if (!festPhoto || !fest) return;
      festPhoto.innerHTML = ph("dusk", fest.name, "", fest.photo);
    };
    paintFest(0);
    list.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-fest]");
      if (!btn) return;
      list.querySelectorAll(".fest-item").forEach((el) => el.classList.remove("is-active"));
      btn.classList.add("is-active");
      paintFest(Number(btn.dataset.fest));
    });
  }
  const crafts = document.getElementById("craft-grid");
  if (crafts) {
    crafts.innerHTML = CRAFTS.map(
      (c) => `<article class="food-card reveal">${ph(c.tone, c.name, "", c.photo)}<div class="body"><div class="region">${c.place}</div><h3>${c.name}</h3><p>${c.text}</p></div></article>`
    ).join("");
  }
}

function renderFood() {
  const feature = document.getElementById("food-feature");
  const grid = document.getElementById("food-grid");
  const flija = FOODS[0];
  if (feature) {
    feature.innerHTML = `${ph(flija.tone, flija.name, "", flija.photo)}<div class="body"><span class="eyebrow green">${flija.kicker}</span><h2>${flija.name}</h2><p class="lead">${flija.text} Placeholder copy continues: families still gather to bake it for celebrations.</p></div>`;
  }
  if (grid) {
    grid.innerHTML = FOODS.slice(1)
      .map((f) => `<article class="food-card reveal">${ph(f.tone, f.name, "", f.photo)}<div class="body"><div class="region">${f.kicker}</div><h3>${f.name}</h3><p>${f.text}</p></div></article>`)
      .join("");
  }
}

function renderSaved() {
  const grid = document.getElementById("saved-grid");
  const count = document.getElementById("saved-count");
  if (!grid) return;
  const paint = () => {
    const items = DESTINATIONS.filter((d) => isSaved(d.id));
    if (count) count.textContent = `${items.length} place${items.length === 1 ? "" : "s"} found`;
    grid.innerHTML = items.length
      ? items.map(destCard).join("")
      : `<p class="empty">No saved places yet. Tap a heart on any destination card.</p>`;
    bindSaves(grid);
  };
  paint();
  window.addEventListener("saved-changed", paint);
  document.getElementById("clear-saved")?.addEventListener("click", () => {
    clearSaved();
  });
}

function pickSuggestions(interests, selected, days) {
  let pool = selected.length ? DESTINATIONS.filter((d) => selected.includes(d.id)) : DESTINATIONS.filter((d) => interests.some((i) => d.interests.includes(i)));
  if (!pool.length) pool = [...DESTINATIONS];
  const slots = [];
  for (let day = 1; day <= days; day += 1) {
    const a = pool[(day - 1) % pool.length];
    const b = pool[day % pool.length];
    const c = pool[(day + 1) % pool.length];
    slots.push({
      day,
      morning: { title: a.name, text: `Morning: ${a.summary}`, tone: a.tone, label: a.name, photo: a.photo },
      afternoon: { title: b.name, text: `Afternoon: ${b.detail}`, tone: b.tone, label: b.name, photo: b.photo },
      evening: { title: c.name, text: `Evening: dinner and a slow walk around ${c.name}.`, tone: c.tone, label: c.name, photo: c.photo },
    });
  }
  return slots;
}

function renderPlanner() {
  const form = document.getElementById("planner-form");
  if (!form) return;
  const params = new URLSearchParams(location.search);
  const fromSaved = params.get("from") === "saved";
  const selected = new Set(fromSaved ? getSaved() : []);
  const interests = new Set(["nature", "history", "food", "adventure"]);
  let days = 3;

  const daysInput = document.getElementById("days-range");
  const daysValue = document.getElementById("days-value");
  const pickGrid = document.getElementById("pick-grid");
  const summary = document.getElementById("plan-summary");
  const itinerary = document.getElementById("itinerary");

  pickGrid.innerHTML = DESTINATIONS.map(
    (d) => `<button class="pick ${selected.has(d.id) ? "is-on" : ""}" type="button" data-pick="${d.id}">${ph(d.tone, d.name, "", d.photo)}<span><strong>${d.name}</strong><br><small>${d.category}</small></span></button>`
  ).join("");

  const refresh = () => {
    days = Number(daysInput.value);
    daysValue.textContent = String(days);
    document.querySelectorAll("[data-days]").forEach((b) => b.classList.toggle("is-active", Number(b.dataset.days) === days));
    summary.textContent = `${days} days • ${selected.size} places`;
  };

  document.querySelectorAll("[data-interest]").forEach((btn) => {
    btn.classList.toggle("is-on", interests.has(btn.dataset.interest));
    btn.addEventListener("click", () => {
      const key = btn.dataset.interest;
      if (interests.has(key)) interests.delete(key);
      else interests.add(key);
      btn.classList.toggle("is-on", interests.has(key));
    });
  });

  pickGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pick]");
    if (!btn) return;
    const id = btn.dataset.pick;
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    btn.classList.toggle("is-on", selected.has(id));
    refresh();
  });

  daysInput.addEventListener("input", refresh);
  document.querySelectorAll("[data-days]").forEach((b) =>
    b.addEventListener("click", () => {
      daysInput.value = b.dataset.days;
      refresh();
    })
  );

  document.getElementById("start-over")?.addEventListener("click", () => {
    selected.clear();
    pickGrid.querySelectorAll(".pick").forEach((p) => p.classList.remove("is-on"));
    itinerary.classList.remove("is-open");
    refresh();
  });

  document.getElementById("generate-plan")?.addEventListener("click", () => {
    const plan = pickSuggestions([...interests], [...selected], days);
    itinerary.classList.add("is-open");
    itinerary.innerHTML = `
      <div class="toolbar" style="margin:28px 0 18px">
        <div>
          <span class="eyebrow green">Your itinerary</span>
          <h2>${days} days around Kosovo</h2>
        </div>
        <button class="btn btn-outline" type="button" onclick="window.print()">Print itinerary</button>
      </div>
      ${plan
        .map(
          (d) => `
        <article class="day-block">
          <div class="day-badge">Day<br>${d.day}</div>
          <div class="day-card">
            ${["morning", "afternoon", "evening"]
              .map((slot) => {
                const s = d[slot];
                return `<div class="slot">${ph(s.tone, s.label, "", s.photo)}<div><div class="region">${slot}</div><h4>${s.title}</h4><p>${s.text}</p></div></div>`;
              })
              .join("")}
          </div>
        </article>`
        )
        .join("")}
      <div class="tips-dark">
        <article><strong>Nature</strong><p>Pack layers and sturdy shoes.</p></article>
        <article><strong>History</strong><p>Many monuments have modest dress codes.</p></article>
        <article><strong>Adventure</strong><p>Book via ferrata or ski gear with a local guide.</p></article>
        <article><strong>Food</strong><p>Ask for the dish of the day.</p></article>
      </div>`;
    itinerary.scrollIntoView({ behavior: "smooth" });
  });

  if (fromSaved && selected.size) {
    const note = document.getElementById("saved-seed-note");
    if (note) note.hidden = false;
  }
  refresh();
}

renderHeader();
renderFooter();
paintStaticPhotos();
bindChrome();
bindSaves();
reveal();
parallax();

if (page === "home") renderHome();
if (page === "destinations") renderDestinations();
if (page === "destination") renderDestination();
if (page === "nature") renderNature();
if (page === "culture") renderCulture();
if (page === "food") renderFood();
if (page === "saved") renderSaved();
if (page === "plan") renderPlanner();

bindSaves();
reveal();
