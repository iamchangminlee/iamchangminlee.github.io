const byId = (id) => document.getElementById(id);
const media = document.querySelector('meta[name="emma-media-root"]')?.content ?? "media/";
const select = byId("study-case");
const player = byId("study-animation");
const neutralImage = byId("study-neutral");
const neutralViews = byId("study-views");
const neutralButtons = [...neutralViews.querySelectorAll("button")];

function showNeutral(option, button) {
  const label = button.textContent;
  const url = media + "selected/" + option.value + "/neutral-" + button.dataset.view + ".webp?v=9";
  const hasGaussCtrl = !Object.hasOwn(option.dataset, "threeMethods");
  byId("neutral-labels").classList.toggle("neutral", hasGaussCtrl);
  byId("neutral-gaussctrl").hidden = !hasGaussCtrl;
  neutralImage.src = url;
  neutralImage.width = hasGaussCtrl ? 2200 : 1650;
  const methods = hasGaussCtrl ? "DGE, GaussCtrl, GAE and EMMA" : "DGE, GAE and EMMA";
  neutralImage.alt = `${option.textContent} at ${label}. ${methods} from left to right.`;
  byId("study-neutral-link").href = url;
  byId("neutral-caption").textContent = `Neutral state · ${label} · DGE rendered with the subject-specific camera calibration`;
  for (const viewButton of neutralButtons) {
    viewButton.setAttribute("aria-pressed", String(viewButton === button));
  }
}

function changeNeutralCase(option) {
  const views = option.dataset.neutralViews.split(" ");
  for (const [index, button] of neutralButtons.entries()) {
    const view = views[index];
    button.hidden = !view;
    button.dataset.view = view ?? "";
  }
  neutralViews.hidden = views.length < 2;
  showNeutral(option, neutralButtons[0]);
}

for (const button of neutralButtons) {
  button.addEventListener("click", () => showNeutral(select.selectedOptions[0], button));
}
changeNeutralCase(select.selectedOptions[0]);

select.addEventListener("change", () => {
  const option = select.selectedOptions[0];
  const { subject, motion } = option.dataset;
  const base = media + "selected/" + option.value + "/";
  const style = option.textContent;
  const portrait = byId("study-input");
  portrait.src = base + "input.webp";
  portrait.alt = `Input avatar for NeRSemble subject ${subject}`;
  byId("study-case-label").textContent = `Subject ${subject} · ${motion}`;

  player.pause();
  player.src = base + "comparison.mp4?v=9";
  player.poster = base + "comparison.webp?v=9";
  const fallback = player.querySelector("a");
  fallback.href = player.src;
  fallback.textContent = `Play the ${style} comparison`;
  player.setAttribute("aria-label", `${style} animation comparing the input avatar, GAE and EMMA`);
  changeNeutralCase(option);
});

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
