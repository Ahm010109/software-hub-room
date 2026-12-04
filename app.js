const DATA_URL = "data/software.json";
const RELEASES_API = "https://api.github.com/repos/Ahm010109/software-hub-Release/releases?per_page=100";
const grid = document.getElementById("software-grid");
const searchInput = document.getElementById("search-input");
const filters = document.getElementById("category-filters");
const statusMessage = document.getElementById("status-message");
const dialog = document.getElementById("details-dialog");
const dialogContent = document.getElementById("dialog-content");
let softwareItems = [];
let activeCategory = "all";

document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });

async function getJson(url) {
  const response = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}
function normal(value) { return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
function platformOfAsset(asset) {
  const name = asset.name.toLowerCase();
  if (name.endsWith(".apk")) return "Android";
  if (/\.(zip|exe|msi)$/.test(name)) return "Windows";
  return "";
}
function releaseMatches(release, rule) {
  const haystack = normal([release.name, release.tag_name, release.body].join(" "));
  return (rule.keywords || []).some(keyword => haystack.includes(normal(keyword)));
}
function findPlatformReleases(item, platform) {
  const rule = item.releaseRules?.[platform];
  if (!rule) return [];
  return item.allReleases.filter(release => {
    if (release.draft) return false;
    const keywordMatch = releaseMatches(release, rule);
    const hasPlatformAsset = (release.assets || []).some(asset => platformOfAsset(asset) === platform);
    return keywordMatch && hasPlatformAsset;
  }).sort((a,b) => new Date(b.published_at || b.created_at) - new Date(a.published_at || a.created_at));
}
function assetFor(release, platform) {
  return (release.assets || []).find(asset => platformOfAsset(asset) === platform);
}
function formatDate(value) {
  if (!value) return "Date unavailable";
  return new Intl.DateTimeFormat("en", { year:"numeric", month:"short", day:"numeric" }).format(new Date(value));
}
function makeCard(item) {
  const card = document.createElement("article");
  card.className = "software-card";
  const top = document.createElement("div"); top.className = "card-top";
  const icon = document.createElement("div"); icon.className = "app-icon"; icon.textContent = item.shortName || item.name.slice(0,2).toUpperCase();
  const category = document.createElement("span"); category.className = "category-tag"; category.textContent = item.category || "Software";
  top.append(icon, category);
  const title = document.createElement("h3"); title.textContent = item.name;
  const description = document.createElement("p"); description.textContent = item.description || "More information coming soon.";
  const bottom = document.createElement("div"); bottom.className = "card-bottom";
  const platforms = document.createElement("span"); platforms.className = "platforms"; platforms.textContent = item.platforms.join(" · ");
  const actions = document.createElement("div"); actions.className = "download-actions";
  let available = 0;
  item.platforms.forEach(platform => {
    const releases = findPlatformReleases(item, platform);
    const latest = releases[0];
    if (!latest) return;
    const asset = assetFor(latest, platform);
    if (!asset) return;
    const link = document.createElement("a"); link.className = "download-link"; link.href = asset.browser_download_url;
    link.textContent = `${platform} ↗`; link.setAttribute("aria-label", `Download ${item.name} for ${platform}`);
    link.rel = "noopener"; link.target = "_blank"; actions.append(link); available++;
  });
  if (!available) { const pending = document.createElement("span"); pending.className = "download-link disabled"; pending.textContent = "Coming soon"; actions.append(pending); }
  bottom.append(platforms, actions);
  const details = document.createElement("button"); details.className = "details-link"; details.type = "button"; details.textContent = "View details & release history →";
  details.addEventListener("click", () => openDetails(item));
  card.append(top, title, description, bottom, details);
  return card;
}
function openDetails(item) {
  dialogContent.replaceChildren();
  const title = document.createElement("h2"); title.className = "dialog-title"; title.id = "dialog-title"; title.textContent = item.name;
  const desc = document.createElement("p"); desc.className = "dialog-description"; desc.textContent = item.description || "";
  dialogContent.append(title, desc);
  item.platforms.forEach(platform => {
    const section = document.createElement("section"); section.className = "dialog-platform";
    const heading = document.createElement("h4"); heading.textContent = platform; section.append(heading);
    const releases = findPlatformReleases(item, platform);
    if (!releases.length) {
      const empty = document.createElement("p"); empty.className = "release-empty"; empty.textContent = "No published release is available for this platform yet. Check back soon.";
      section.append(empty);
    } else {
      releases.forEach(release => {
        const row = document.createElement("div"); row.className = "release-row";
        const info = document.createElement("div"); const name = document.createElement("strong"); name.textContent = release.name || release.tag_name;
        const meta = document.createElement("small"); meta.textContent = `${formatDate(release.published_at)} · ${release.tag_name}`;
        info.append(name, meta);
        const asset = assetFor(release, platform);
        const link = document.createElement("a"); link.href = asset?.browser_download_url || release.html_url; link.target = "_blank"; link.rel = "noopener"; link.textContent = asset ? "Download ↗" : "View release ↗";
        row.append(info, link); section.append(row);
        if (release.body) { const notes = document.createElement("p"); notes.className = "release-empty"; notes.textContent = release.body; section.append(notes); }
      });
    }
    dialogContent.append(section);
  });
  const footer = document.createElement("p"); footer.className = "dialog-footer"; footer.textContent = "Release files are hosted securely on GitHub Releases.";
  dialogContent.append(footer);
  dialog.showModal();
}
function render() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = softwareItems.filter(item => {
    const categoryMatch = activeCategory === "all" || item.category === activeCategory;
    return categoryMatch && `${item.name} ${item.description} ${item.category} ${item.platforms.join(" ")}`.toLowerCase().includes(query);
  });
  grid.replaceChildren();
  if (!visible.length) { const empty = document.createElement("div"); empty.className = "empty-card"; empty.textContent = "No software matched your search. Try another keyword or category."; grid.append(empty); return; }
  visible.forEach(item => grid.append(makeCard(item)));
}
function renderFilters() {
  const categories = [...new Set(softwareItems.map(item => item.category).filter(Boolean))];
  filters.replaceChildren();
  ["all", ...categories].forEach(category => {
    const button = document.createElement("button"); button.className = `filter${activeCategory === category ? " active" : ""}`;
    button.dataset.category = category; button.textContent = category === "all" ? "All tools" : category;
    button.addEventListener("click", () => { activeCategory = category; renderFilters(); render(); });
    filters.append(button);
  });
}
async function init() {
  try {
    const [catalog, releases] = await Promise.all([getJson(DATA_URL), getJson(RELEASES_API)]);
    softwareItems = (catalog.software || []).filter(item => item.enabled !== false).map(item => ({ ...item, allReleases: releases }));
    document.getElementById("software-count").textContent = String(softwareItems.length).padStart(2, "0");
    renderFilters(); render();
    statusMessage.textContent = "Release versions and downloads are synced automatically from the Software Hub Releases repository.";
  } catch (error) {
    grid.innerHTML = '<div class="empty-card">The software collection could not be loaded right now. Please refresh the page.</div>';
    statusMessage.textContent = "The release service may be temporarily unavailable. Please try again later.";
    console.error(error);
  }
}
searchInput.addEventListener("input", render);
init();