const byId = (id) => document.getElementById(id);
const media = document.querySelector('meta[name="emma-media-root"]')?.content ?? "media/";
const select = byId("study-case");
const player = byId("study-animation");
const neutralImage = byId("study-neutral");
const viewSlider = byId("study-view-slider");
const previousView = byId("study-previous-view");
const nextView = byId("study-next-view");
const autoAdvance = byId("study-auto-advance");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const viewed = new Set();
let advanceTimer;
let animationVisible = false;
let playbackPending = !reducedMotion;

function showNeutral(option, viewIndex = 0) {
  const views = option.dataset.neutralViews.split(" ");
  const label = `View ${viewIndex + 1}`;
  const url = media + "selected/" + option.value + "/neutral-" + views[viewIndex] + ".webp?v=14";
  viewSlider.max = views.length - 1;
  viewSlider.value = viewIndex;
  viewSlider.disabled = views.length < 2;
  previousView.disabled = select.selectedIndex === 0 && viewIndex === 0;
  nextView.disabled = select.selectedIndex === select.options.length - 1 && viewIndex === views.length - 1;
  neutralImage.src = url;
  neutralImage.alt = `${option.textContent} at ${label}. Source avatar, DGE, GaussCtrl, GaussianAvatar-Editor and EMMA from left to right.`;
  byId("study-neutral-link").href = url;
  const status = `${label} of ${views.length}`;
  byId("study-view-status").textContent = status;
  viewSlider.setAttribute("aria-valuetext", status);
  viewed.add(viewIndex);
}

showNeutral(select.selectedOptions[0]);
byId("study-views").hidden = false;
previousView.hidden = false;
nextView.hidden = false;

function playVisibleAnimation() {
  if (!animationVisible || !playbackPending) return;
  playbackPending = false;
  player.play().catch(() => {});
}

function changeCase(autoplay = !reducedMotion, viewIndex = 0) {
  clearTimeout(advanceTimer);
  viewed.clear();
  const option = select.selectedOptions[0];
  const base = media + "selected/" + option.value + "/";
  const style = option.textContent;

  player.pause();
  player.src = base + "comparison.mp4?v=9";
  player.poster = base + "comparison.webp?v=9";
  const fallback = player.querySelector("a");
  fallback.href = player.src;
  fallback.textContent = `Play the ${style} comparison`;
  player.setAttribute("aria-label", `${style} animation comparing the source avatar, GaussianAvatar-Editor and EMMA`);
  for (const [index, button] of styleButtons.entries()) {
    button.setAttribute("aria-pressed", String(index === select.selectedIndex));
  }
  showNeutral(option, viewIndex);
  playbackPending = autoplay;
  playVisibleAnimation();
}

function advanceStyle(play = false) {
  if (!autoAdvance.checked || select.selectedIndex >= select.options.length - 1) return;
  select.selectedIndex += 1;
  changeCase(play || (!animationVisible && !reducedMotion));
}

function selectView(index) {
  clearTimeout(advanceTimer);
  if (animationVisible) player.pause();
  showNeutral(select.selectedOptions[0], index);
}

function scheduleAdvance() {
  const last = Number(viewSlider.max);
  if (autoAdvance.checked && player.paused && last > 0 && viewed.size === last + 1 && viewSlider.valueAsNumber === last) {
    clearTimeout(advanceTimer);
    advanceTimer = setTimeout(advanceStyle, 3000);
  }
}

function moveView(direction) {
  const index = viewSlider.valueAsNumber + direction;
  if (index >= 0 && index <= Number(viewSlider.max)) {
    selectView(index);
    scheduleAdvance();
    return;
  }
  const option = select.options[select.selectedIndex + direction];
  if (!option) return;
  select.value = option.value;
  const entryView = direction < 0 ? option.dataset.neutralViews.split(" ").length - 1 : 0;
  changeCase(!animationVisible && !reducedMotion, entryView);
}

previousView.addEventListener("click", () => moveView(-1));
nextView.addEventListener("click", () => moveView(1));
viewSlider.addEventListener("input", () => selectView(viewSlider.valueAsNumber));
viewSlider.addEventListener("change", scheduleAdvance);
autoAdvance.addEventListener("change", () => clearTimeout(advanceTimer));
player.addEventListener("play", () => clearTimeout(advanceTimer));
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

const animationThreshold = .35;
new IntersectionObserver(([entry]) => {
  animationVisible = entry.intersectionRatio >= animationThreshold;
  if (!animationVisible && !player.paused) {
    playbackPending = true;
    player.pause();
  }
  playVisibleAnimation();
}, { threshold: animationThreshold }).observe(player);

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
