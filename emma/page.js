const byId = (id) => document.getElementById(id);
const media = document.querySelector('meta[name="emma-media-root"]')?.content ?? "media/";
const select = byId("study-case");
const player = byId("study-animation");
const playbackRoot = new URL(".", player.src);
const neutralImage = byId("study-neutral");
const viewDots = [...document.querySelectorAll(".study-view-dot")];
const styleArrows = document.querySelectorAll(".study-style-arrow");
const autoAdvance = byId("study-auto-advance");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let advanceTimer;
let activeView = 0;
let neutralVisible = false;
let animationVisible = false;
let playbackPending = !reducedMotion;
if (reducedMotion) autoAdvance.checked = false;

function showNeutral(option, viewIndex = 0) {
  const views = option.dataset.neutralViews.split(" ");
  const label = `View ${viewIndex + 1}`;
  const url = media + "selected/" + option.value + "/neutral-" + views[viewIndex] + ".webp?v=14";
  activeView = viewIndex;
  for (const [i, dot] of viewDots.entries()) {
    dot.hidden = i >= views.length;
    dot.setAttribute("aria-pressed", String(i === activeView));
  }
  for (const arrow of styleArrows) {
    arrow.disabled = !select.options[select.selectedIndex + Number(arrow.dataset.step)];
  }
  neutralImage.src = url;
  neutralImage.alt = `${option.textContent} at ${label}. Source avatar, DGE, GaussCtrl, GaussianAvatar-Editor and EMMA from left to right.`;
  byId("study-neutral-link").href = url;
}

showNeutral(select.selectedOptions[0]);
byId("study-views").hidden = false;
for (const arrow of styleArrows) arrow.hidden = false;

function playVisibleAnimation() {
  if (!animationVisible || !playbackPending) return;
  playbackPending = false;
  player.play().catch(() => {});
}

function changeCase(autoplay = !reducedMotion) {
  clearTimeout(advanceTimer);
  const option = select.selectedOptions[0];
  const base = media + "selected/" + option.value + "/";
  const style = option.textContent;

  player.pause();
  player.src = new URL(option.value + ".mp4", playbackRoot).href;
  player.poster = base + "comparison.webp?v=9";
  const fallback = player.querySelector("a");
  fallback.href = player.src;
  fallback.textContent = `Play the ${style} comparison`;
  player.setAttribute("aria-label", `${style} animation comparing the source avatar, GaussianAvatar-Editor and EMMA`);
  for (const [index, button] of styleButtons.entries()) {
    button.setAttribute("aria-pressed", String(index === select.selectedIndex));
  }
  showNeutral(option);
  playbackPending = autoplay;
  playVisibleAnimation();
  scheduleAdvance();
}

function advanceStyle(play = false) {
  if (autoAdvance.checked) moveStyle(1, play || (!animationVisible && !reducedMotion));
}

function scheduleAdvance() {
  clearTimeout(advanceTimer);
  if (!autoAdvance.checked || !neutralVisible || animationVisible) return;
  const option = select.selectedOptions[0];
  const last = option.dataset.neutralViews.split(" ").length - 1;
  if (activeView === last && select.selectedIndex === select.options.length - 1) return;
  advanceTimer = setTimeout(() => {
    if (activeView === last) {
      advanceStyle();
    } else {
      showNeutral(option, activeView + 1);
      scheduleAdvance();
    }
  }, 3000);
}

function moveStyle(direction, autoplay) {
  const option = select.options[select.selectedIndex + direction];
  if (!option) return;
  select.value = option.value;
  changeCase(autoplay);
}

for (const arrow of styleArrows) {
  arrow.addEventListener("click", () => moveStyle(Number(arrow.dataset.step)));
}
for (const [index, dot] of viewDots.entries()) {
  dot.addEventListener("click", () => {
    showNeutral(select.selectedOptions[0], index);
    scheduleAdvance();
  });
}
autoAdvance.addEventListener("change", scheduleAdvance);
player.addEventListener("ended", () => advanceStyle(true));

const gallery = byId("style-gallery");
const styleButtons = [...select.options].map((option) => {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-pressed", String(option.selected));
  const preview = document.createElement("span");
  preview.className = "style-preview";
  const image = document.createElement("img");
  image.src = `${media}selected/${option.value}/neutral-frontal.webp`;
  image.width = 220;
  image.height = 321;
  image.alt = "";
  image.loading = "lazy";
  const [noseX, noseY] = option.dataset.nose.split(" ").map(Number);
  const offsetX = 50 - 100 * noseX / image.width;
  const offsetY = 50 - 100 * noseY / image.height;
  image.style.transform = `translate(${offsetX}%, ${offsetY}%)`;
  preview.append(image);
  button.append(preview, option.textContent);
  button.addEventListener("click", () => {
    select.value = option.value;
    changeCase();
  });
  return button;
});
gallery.append(...styleButtons);
gallery.hidden = false;
byId("style-select").hidden = true;

for (const player of document.querySelectorAll("video")) {
  player.addEventListener("play", () => {
    for (const other of document.querySelectorAll("video")) {
      if (other !== player) other.pause();
    }
  });
}

const comparisonThreshold = .35;
const comparisonObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const visible = entry.intersectionRatio >= comparisonThreshold;
    if (entry.target === player) animationVisible = visible;
    else neutralVisible = visible;
  }
  if (!animationVisible && !player.paused) {
    playbackPending = true;
    player.pause();
  }
  playVisibleAnimation();
  scheduleAdvance();
}, { threshold: comparisonThreshold });
comparisonObserver.observe(neutralImage);
comparisonObserver.observe(player);

if (!reducedMotion) {
  byId("paper-video").play().catch(() => {});
}

const copy = document.getElementById("copy-bib");
if (navigator.clipboard?.writeText) {
  const bib = document.getElementById("bib");
  const status = document.getElementById("copy-status");
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(bib.textContent + "\n");
      copy.textContent = "Copied";
      status.textContent = "BibTeX copied to the clipboard.";
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(bib);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = "BibTeX selected. Use your keyboard to copy it.";
    }
  });
}
