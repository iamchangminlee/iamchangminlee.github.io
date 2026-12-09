const byId = (id) => document.getElementById(id);
const media = document.querySelector('meta[name="emma-media-root"]')?.content ?? "media/";
const select = byId("study-case");
const player = byId("study-animation");
const animationViews = byId("animation-views");
const animationButtons = [...animationViews.querySelectorAll("button")];
const neutralViews = byId("study-views");
const neutralButtons = [...neutralViews.querySelectorAll("button")];
let animationSet = "video";
let neutralView = "n01";

function current() {
  const option = select.selectedOptions[0];
  return { ...option.dataset, style: option.textContent, base: media + "selected/" + option.value + "/" };
}

function showAnimation() {
  const item = current();
  const atStudyView = animationSet === "study";
  const view = atStudyView ? item.studyView : item.videoView;
  const gae = item.studyView === view;
  const clip = item.base + animationSet;
  const title = view.toUpperCase();

  player.pause();
  player.poster = clip + ".webp";
  player.src = clip + ".mp4";
  player.width = gae ? 1650 : 1100;
  const fallback = player.querySelector("a");
  fallback.href = player.src;
  fallback.textContent = `Play the ${item.style} comparison`;
  const methods = gae ? "source motion, GAE and EMMA" : "source motion and EMMA";
  player.setAttribute("aria-label", `${item.style} animation at view ${title}, comparing ${methods}`);
  byId("animation-gae").hidden = !gae;
  byId("animation-comparison-labels").classList.toggle("two", !gae);
  byId("animation-caption").textContent = `${atStudyView ? "User study" : "Video"} view ${title} · ${gae ? "Source motion, GaussianAvatar-Editor (GAE), and EMMA." : "Source motion and EMMA."}`;
  animationViews.hidden = !item.studyView || item.videoView === item.studyView;
  for (const button of animationButtons) {
    const isStudy = button.dataset.set === "study";
    const camera = isStudy ? item.studyView : item.videoView;
    button.textContent = `${isStudy ? "Study view" : "Video view"} ${camera.toUpperCase()}`;
    button.setAttribute("aria-pressed", String(button.dataset.set === animationSet));
  }
}

function showNeutral() {
  const item = current();
  const available = item.neutralViews.split(" ");
  const hasBaselines = available.length > 1;
  const title = neutralView.toUpperCase();
  const url = item.base + "neutral-" + neutralView + ".webp";
  const img = byId("study-neutral");
  img.src = url;
  img.width = hasBaselines ? 2200 : 1100;
  img.alt = `${item.style}, view ${title}. ${hasBaselines ? "DGE, GaussCtrl, GAE and EMMA" : "Source avatar and EMMA"} from left to right.`;
  byId("study-neutral-link").href = url;
  byId("neutral-methods").hidden = !hasBaselines;
  byId("neutral-source").hidden = hasBaselines;
  byId("neutral-caption").textContent = `View ${title} · ${hasBaselines ? "User study comparison." : "Source avatar and EMMA."}`;
  neutralViews.hidden = !hasBaselines;
  for (const [index, button] of neutralButtons.entries()) {
    const camera = available[index];
    button.hidden = !camera;
    button.dataset.view = camera ?? "";
    button.textContent = camera?.toUpperCase() ?? "";
    button.setAttribute("aria-pressed", String(camera === neutralView));
  }
}

function changeCase() {
  const item = current();
  const available = item.neutralViews.split(" ");
  const portrait = byId("study-input");
  portrait.src = item.base + "input.webp";
  portrait.alt = `Input avatar for NeRSemble subject ${item.subject}`;
  byId("study-case-label").textContent = `Subject ${item.subject} · Variant ${item.variant} · ${item.motion}`;
  neutralView = available.includes(item.videoView) ? item.videoView : available[0];
  animationSet = "video";
  showAnimation();
  showNeutral();
}

for (const button of animationButtons) {
  button.addEventListener("click", () => {
    animationSet = button.dataset.set;
    showAnimation();
  });
}
for (const button of neutralButtons) {
  button.addEventListener("click", () => {
    neutralView = button.dataset.view;
    showNeutral();
  });
}
select.addEventListener("change", changeCase);
changeCase();

for (const player of document.querySelectorAll("video")) {
  player.addEventListener("play", () => {
    for (const other of document.querySelectorAll("video")) {
      if (other !== player) other.pause();
    }
  });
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
