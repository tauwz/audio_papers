/* Signal & Noise — library logic */

const CATEGORIES = {
  all: {
    label: "All papers",
    title: "The whole collection",
    desc: "Every paper in the index, newest first."
  },
  tta: {
    label: "Text-to-audio",
    title: "Prompted sound",
    desc: "Effects, ambience, and general audio from language."
  },
  music: {
    label: "Music",
    title: "Composed by machine",
    desc: "Text-, lyric-, and melody-conditioned music generation."
  },
  speech: {
    label: "Speech & voice",
    title: "Voices on demand",
    desc: "Zero-shot TTS, voice cloning, and spoken dialogue."
  },
  codec: {
    label: "Codecs & vocoders",
    title: "The substrate",
    desc: "Turning audio into tokens — and back again."
  },
  vta: {
    label: "Video-to-audio",
    title: "Sounding the image",
    desc: "Foley and effects synchronized to silent video."
  }
};

const CATEGORY_ORDER = ["tta", "music", "speech", "codec", "vta"];
const SAVED_KEY = "signal-noise-saved";
const THEME_KEY = "signal-noise-theme";
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const grid = document.getElementById("grid");
const filters = document.getElementById("filters");
const legend = document.getElementById("legend");
const searchInput = document.getElementById("search");
const clearSearch = document.getElementById("clearSearch");
const sortSelect = document.getElementById("sortSelect");
const resultCount = document.getElementById("resultCount");
const savedToggle = document.getElementById("savedToggle");
const savedCount = document.getElementById("savedCount");
const openSourceToggle = document.getElementById("openSourceToggle");
const openSourceCount = document.getElementById("openSourceCount");
const ossMusicBtn = document.getElementById("ossMusicBtn");
const ossMusicCount = document.getElementById("ossMusicCount");
const empty = document.getElementById("empty");
const emptyText = document.getElementById("emptyText");
const resetBtn = document.getElementById("resetBtn");
const randomBtn = document.getElementById("randomBtn");
const themeToggle = document.getElementById("themeToggle");
const header = document.getElementById("siteHeader");
const toast = document.getElementById("toast");
const heroWave = document.getElementById("heroWave");
const citeDialog = document.getElementById("citeDialog");
const bibtexText = document.getElementById("bibtexText");
const citeNote = document.getElementById("citeNote");
const copyBibtex = document.getElementById("copyBibtex");
const citeClose = document.getElementById("citeClose");
const citeClose2 = document.getElementById("citeClose2");

const state = {
  query: "",
  category: "all",
  sort: "newest",
  savedOnly: false,
  openSourceOnly: false
};

const SAVED = new Set(readJSON(SAVED_KEY, []));
const BY_ID = new Map(PAPERS.map((paper) => [paper.id, paper]));
const COUNTS = PAPERS.reduce((acc, paper) => {
  acc[paper.category] = (acc[paper.category] || 0) + 1;
  acc.all += 1;
  return acc;
}, { all: 0 });
const OPEN_SOURCE_COUNT = PAPERS.filter((paper) => paper.code).length;
const OPEN_SOURCE_MUSIC_COUNT = PAPERS.filter((paper) => paper.code && paper.category === "music").length;

let toastTimer = null;

/* ---------- helpers ---------- */

function readJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage can be unavailable in private modes */
  }
}

function esc(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function normalize(value) {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function prefersReduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function authorLine(authors) {
  if (authors.length <= 3) return authors.join(", ");
  return `${authors.slice(0, 3).join(", ")}, et al.`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function categoryLabel(paper) {
  return CATEGORIES[paper.category].label;
}

/* ---------- build static chrome ---------- */

function buildFilters() {
  const keys = ["all", ...CATEGORY_ORDER];
  filters.innerHTML = keys.map((key) => {
    const cat = CATEGORIES[key];
    const color = key === "all" ? "var(--accent)" : `var(--c-${key})`;
    return `
      <button class="pill" type="button" data-cat="${key}" aria-pressed="${state.category === key}" style="--c:${color}">
        <span class="dot" aria-hidden="true"></span>
        ${esc(cat.label)}
        <span class="n">${COUNTS[key]}</span>
      </button>`;
  }).join("");
}

function buildLegend() {
  legend.innerHTML = CATEGORY_ORDER.map((key, index) => {
    const cat = CATEGORIES[key];
    return `
      <button class="legend-item" type="button" data-cat="${key}">
        <span class="legend-top">
          <span class="legend-name">${String(index + 1).padStart(2, "0")} / ${esc(cat.label)}</span>
          <span class="legend-count">${COUNTS[key]} papers</span>
        </span>
        <span class="legend-title">${esc(cat.title)}</span>
        <span class="legend-desc">${esc(cat.desc)}</span>
      </button>`;
  }).join("");
}

function buildMeta() {
  const years = PAPERS.map((paper) => paper.year);
  const firstYear = Math.min(...years);
  const lastYear = Math.max(...years);

  const eyebrow = document.getElementById("spanEyebrow");
  const span = document.getElementById("statSpan");
  const monitor = document.getElementById("monitorSpan");
  const about = document.getElementById("aboutCount");

  if (eyebrow) eyebrow.textContent = `${firstYear}–${lastYear}`;
  if (span) span.textContent = `${firstYear}–${String(lastYear).slice(2)}`;
  if (monitor) monitor.textContent = `${firstYear} — ${lastYear}`;
  if (about) about.textContent = PAPERS.length;

  const description = document.querySelector('meta[name="description"]');
  if (description) {
    description.setAttribute(
      "content",
      `A curated library of ${PAPERS.length} foundational papers on AI sound generation: text-to-audio, music, speech, neural codecs, vocoders, and video-to-audio.`
    );
  }
}

function buildHeroWave() {
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < 64; i += 1) {
    const bar = document.createElement("span");
    const height = 16 + Math.pow(Math.random(), 0.72) * 84;
    bar.style.height = `${height.toFixed(1)}%`;
    bar.style.setProperty("--dur", `${(1.1 + Math.random() * 1.5).toFixed(2)}s`);
    bar.style.setProperty("--delay", `-${(Math.random() * 2.4).toFixed(2)}s`);
    bar.style.setProperty("--op", `${(0.42 + Math.random() * 0.52).toFixed(2)}`);
    fragment.appendChild(bar);
  }
  heroWave.appendChild(fragment);
}

/* ---------- filtering + rendering ---------- */

function visiblePapers() {
  const query = normalize(state.query.trim());
  const terms = query ? query.split(/\s+/) : [];

  const list = PAPERS.filter((paper) => {
    if (state.savedOnly && !SAVED.has(paper.id)) return false;
    if (state.openSourceOnly && !paper.code) return false;
    if (state.category !== "all" && paper.category !== state.category) return false;
    if (!terms.length) return true;

     const haystack = normalize([
      paper.title,
      paper.alias || "",
      paper.authors.join(" "),
      paper.blurb,
      paper.tags.join(" "),
      categoryLabel(paper),
      paper.venue || "",
      paper.doi || "",
      paper.year,
      paper.id
    ].join(" "));

    return terms.every((term) => haystack.includes(term));
  });

  return list.sort((a, b) => {
    if (state.sort === "oldest") {
      return a.date.localeCompare(b.date) || a.title.localeCompare(b.title);
    }
    if (state.sort === "title") {
      return stripArticle(a.title).localeCompare(stripArticle(b.title));
    }
    return b.date.localeCompare(a.date) || a.title.localeCompare(b.title);
  });
}

function stripArticle(title) {
  return title.replace(/^(a|an|the)\s+/i, "");
}

function cardTemplate(paper, index) {
  const isSaved = SAVED.has(paper.id);
  const aka = paper.alias
    ? `<p class="aka">aka <b>${esc(paper.alias)}</b></p>`
    : "";
  const code = paper.code
    ? `<a class="mini-btn" href="${esc(paper.code)}" target="_blank" rel="noopener noreferrer" aria-label="Code for ${esc(paper.title)}">Code</a>`
    : "";
  const doi = paper.doi
    ? `<a class="paper-link" href="https://doi.org/${esc(encodeURI(paper.doi))}" target="_blank" rel="noopener noreferrer" aria-label="Published version of ${esc(paper.title)}">DOI <span aria-hidden="true">↗</span></a>`
    : "";

  return `
    <article class="card" data-cat="${paper.category}" data-id="${paper.id}" style="--i:${Math.min(index, 14)}">
      <div class="card-top">
        <span class="cat"><span class="dot" aria-hidden="true"></span>${esc(categoryLabel(paper))}</span>
        <span class="card-year">${paper.year}</span>
      </div>
      <h3>
        <a href="https://arxiv.org/abs/${paper.id}" target="_blank" rel="noopener noreferrer">${esc(paper.title)}</a>
      </h3>
      ${aka}
      <p class="card-authors" title="${esc(paper.authors.join(", "))}">${esc(authorLine(paper.authors))}</p>
      <p class="card-blurb">${esc(paper.blurb)}</p>
      <div class="tags">${paper.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join("")}</div>
      <div class="card-foot">
        <div class="card-links">
          <a class="paper-link" href="https://arxiv.org/abs/${paper.id}" target="_blank" rel="noopener noreferrer">
            arXiv:${paper.id} <span aria-hidden="true">↗</span>
          </a>
          ${doi}
        </div>
        <div class="card-actions">
          ${code}
          <button class="mini-btn cite-btn" type="button" data-id="${paper.id}" aria-label="Cite ${esc(paper.title)}">Cite</button>
          <button class="save-btn" type="button" data-id="${paper.id}" aria-pressed="${isSaved}" aria-label="${isSaved ? "Remove from" : "Save to"} reading list" title="${isSaved ? "Saved" : "Save paper"}">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6.5 4.5h11a1 1 0 0 1 1 1v15l-6.5-4.2L5.5 20.5v-15a1 1 0 0 1 1-1Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </article>`;
}

function render() {
  const list = visiblePapers();
  const total = PAPERS.length;

  grid.innerHTML = list.map(cardTemplate).join("");
  grid.hidden = list.length === 0;

  filters.querySelectorAll(".pill").forEach((pill) => {
    pill.setAttribute("aria-pressed", String(pill.dataset.cat === state.category));
  });

  savedCount.textContent = SAVED.size;
  savedToggle.setAttribute("aria-pressed", String(state.savedOnly));

  openSourceCount.textContent = OPEN_SOURCE_COUNT;
  ossMusicCount.textContent = OPEN_SOURCE_MUSIC_COUNT;
  openSourceToggle.setAttribute("aria-pressed", String(state.openSourceOnly));
  ossMusicBtn.setAttribute(
    "aria-pressed",
    String(state.openSourceOnly && state.category === "music")
  );

  if (
    list.length === total &&
    !state.savedOnly &&
    !state.openSourceOnly &&
    !state.query.trim()
  ) {
    resultCount.textContent = `Showing all ${total} papers`;
  } else {
    resultCount.textContent = `Showing ${list.length} of ${total} papers`;
  }

  empty.hidden = list.length > 0;
  if (!list.length) {
    if (state.query.trim()) {
      emptyText.textContent = `Nothing matches “${state.query.trim()}” with the current filters.`;
    } else if (state.savedOnly) {
      emptyText.textContent = state.category === "all"
        ? "Your reading list is empty. Tap the bookmark on any paper to save it."
        : "No saved papers in this area yet.";
    } else if (state.openSourceOnly) {
      emptyText.textContent = state.category === "all"
        ? "No papers with a public code repository yet."
        : "No open-source papers in this area yet.";
    } else {
      emptyText.textContent = "There are no papers in this view yet.";
    }
  }
}

/* ---------- BibTeX ---------- */

function bibtexFor(paper) {
  const firstName = paper.authors[0] || "unknown";
  const lastName = normalize(firstName).split(/\s+/).pop().replace(/[^a-z0-9]/g, "");
  const titleWord = normalize(paper.title).split(/\s+/)[0].replace(/[^a-z0-9]/g, "");
  const key = `${lastName}${paper.year}${titleWord}`;

  return [
    `@article{${key},`,
    `  title   = {${paper.title}},`,
    `  author  = {${paper.authors.join(" and ")}},`,
    `  journal = {${paper.venue || `arXiv preprint arXiv:${paper.id}`}},`,
    ...(paper.doi ? [`  doi     = {${paper.doi}},`] : []),
    `  year    = {${paper.year}},`,
    `  url     = {https://arxiv.org/abs/${paper.id}}`,
    `}`
  ].join("\n");
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    area.remove();
    return ok;
  }
}

function openCite(paper) {
  citeNote.textContent = `arXiv:${paper.id} · ${paper.alias || paper.title}`;
  bibtexText.value = bibtexFor(paper);
  citeDialog.showModal();
  bibtexText.focus();
  bibtexText.setSelectionRange(0, 0);
  bibtexText.scrollTop = 0;
  bibtexText.scrollLeft = 0;
}

/* ---------- theme ---------- */

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute(
    "aria-label",
    theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
  );
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "dark" ? "#080a0c" : "#f5f2e9");
}

function initTheme() {
  let stored = null;
  try { stored = localStorage.getItem(THEME_KEY); } catch { /* ignore */ }
  applyTheme(stored === "dark" ? "dark" : "light");
}

/* ---------- interactions ---------- */

filters.addEventListener("click", (event) => {
  const pill = event.target.closest(".pill");
  if (!pill) return;
  state.category = pill.dataset.cat;
  render();
});

legend.addEventListener("click", (event) => {
  const item = event.target.closest(".legend-item");
  if (!item) return;
  state.category = item.dataset.cat;
  state.savedOnly = false;
  state.query = "";
  searchInput.value = "";
  clearSearch.hidden = true;
  render();
  document.getElementById("library").scrollIntoView({
    behavior: prefersReduced() ? "auto" : "smooth",
    block: "start"
  });
});

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  clearSearch.hidden = searchInput.value.length === 0;
  render();
});

clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  state.query = "";
  clearSearch.hidden = true;
  render();
  searchInput.focus();
});

sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  render();
});

savedToggle.addEventListener("click", () => {
  state.savedOnly = !state.savedOnly;
  render();
});

openSourceToggle.addEventListener("click", () => {
  state.openSourceOnly = !state.openSourceOnly;
  render();
});

ossMusicBtn.addEventListener("click", () => {
  const isActive = state.openSourceOnly && state.category === "music";
  state.openSourceOnly = !isActive;
  state.category = isActive ? "all" : "music";
  state.query = "";
  state.savedOnly = false;
  searchInput.value = "";
  clearSearch.hidden = true;
  render();
  if (!isActive) {
    document.getElementById("library").scrollIntoView({
      behavior: prefersReduced() ? "auto" : "smooth",
      block: "start"
    });
  }
});

grid.addEventListener("click", (event) => {
  const saveBtn = event.target.closest(".save-btn");
  if (saveBtn) {
    const id = saveBtn.dataset.id;
    const paper = BY_ID.get(id);
    if (!paper) return;

    if (SAVED.has(id)) {
      SAVED.delete(id);
      showToast(`Removed “${paper.alias || paper.title}” from saved`);
    } else {
      SAVED.add(id);
      showToast(`Saved “${paper.alias || paper.title}” to your reading list`);
    }
    writeJSON(SAVED_KEY, [...SAVED]);
    savedCount.textContent = SAVED.size;

    if (state.savedOnly) {
      render();
    } else {
      const isSaved = SAVED.has(id);
      saveBtn.setAttribute("aria-pressed", String(isSaved));
      saveBtn.setAttribute("aria-label", `${isSaved ? "Remove from" : "Save to"} reading list`);
      saveBtn.title = isSaved ? "Saved" : "Save paper";
    }
    return;
  }

  const citeBtn = event.target.closest(".cite-btn");
  if (citeBtn) {
    const paper = BY_ID.get(citeBtn.dataset.id);
    if (paper) openCite(paper);
  }
});

copyBibtex.addEventListener("click", async () => {
  const ok = await copyText(bibtexText.value);
  showToast(ok ? "BibTeX copied to clipboard" : "Clipboard blocked — select the text and copy manually");
  if (ok) {
    copyBibtex.textContent = "Copied ✓";
    window.setTimeout(() => { copyBibtex.textContent = "Copy to clipboard"; }, 1800);
  }
});

citeClose.addEventListener("click", () => citeDialog.close());
citeClose2.addEventListener("click", () => citeDialog.close());
citeDialog.addEventListener("click", (event) => {
  if (event.target === citeDialog) citeDialog.close();
});

resetBtn.addEventListener("click", () => {
  state.query = "";
  state.category = "all";
  state.sort = "newest";
  state.savedOnly = false;
  state.openSourceOnly = false;
  searchInput.value = "";
  sortSelect.value = "newest";
  clearSearch.hidden = true;
  render();
});

randomBtn.addEventListener("click", () => {
  state.query = "";
  state.category = "all";
  state.sort = "newest";
  state.savedOnly = false;
  state.openSourceOnly = false;
  searchInput.value = "";
  sortSelect.value = "newest";
  clearSearch.hidden = true;
  render();

  const paper = PAPERS[Math.floor(Math.random() * PAPERS.length)];
  const card = grid.querySelector(`[data-id="${paper.id}"]`);
  if (!card) return;

  const behavior = prefersReduced() ? "auto" : "smooth";
  requestAnimationFrame(() => {
    card.scrollIntoView({ behavior, block: "center" });
    card.classList.remove("flash");
    void card.offsetWidth;
    card.classList.add("flash");
    window.setTimeout(() => card.classList.remove("flash"), 1900);
  });
  showToast(`Picked: ${paper.alias || paper.title}`);
});

themeToggle.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem(THEME_KEY, next); } catch { /* ignore */ }
});

document.addEventListener("keydown", (event) => {
  const target = event.target;
  const typing = target instanceof HTMLElement && (
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT" ||
    target.isContentEditable
  );

  if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
    event.preventDefault();
    searchInput.focus();
    searchInput.select();
  }

  if (event.key === "Escape" && document.activeElement === searchInput) {
    if (searchInput.value) {
      searchInput.value = "";
      state.query = "";
      clearSearch.hidden = true;
      render();
    } else {
      searchInput.blur();
    }
  }
});

window.addEventListener("scroll", () => {
  header.classList.toggle("is-scrolled", window.scrollY > 8);
}, { passive: true });

/* ---------- boot ---------- */

initTheme();
buildFilters();
buildLegend();
buildMeta();
buildHeroWave();
savedCount.textContent = SAVED.size;
document.getElementById("statPapers").textContent = PAPERS.length;
header.classList.toggle("is-scrolled", window.scrollY > 8);
render();
