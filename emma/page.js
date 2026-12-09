const byId = (id) => document.getElementById(id);
const media = document.querySelector('meta[name="emma-media-root"]')?.content ?? "media/";
const select = byId("study-case");
const player = byId("study-animation");

select.addEventListener("change", () => {
  const option = select.selectedOptions[0];
  const { subject, motion, view } = option.dataset;
  const base = media + "selected/" + option.value + "/";
  const style = option.textContent;
  const camera = view.toUpperCase();
  const portrait = byId("study-input");
  portrait.src = base + "input.webp";
  portrait.alt = `Input avatar for NeRSemble subject ${subject}`;
  byId("study-case-label").textContent = `Subject ${subject} · ${motion}`;

  player.pause();
  player.src = base + "comparison.mp4";
  player.poster = base + "comparison.webp";
  const fallback = player.querySelector("a");
  fallback.href = player.src;
  fallback.textContent = `Play the ${style} comparison`;
  player.setAttribute("aria-label", `${style} animation at view ${camera}, comparing the input avatar, GAE and EMMA`);
  byId("animation-caption").textContent = `View ${camera}`;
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
