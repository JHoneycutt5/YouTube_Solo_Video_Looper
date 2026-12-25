// Loops single YouTube videos while the popup switch is on.
// Leaves ads and real playlists alone.

let enabled = false;

function shouldLoop(video) {
  if (!enabled) return false;
  const player = video.closest("#movie_player");
  if (!player) return false; // ignore hover previews and other videos
  if (player.classList.contains("ad-showing")) return false; // never loop an ad
  if (location.pathname !== "/watch") return false;

  // Lists starting with "RD" are YouTube's auto-generated Mixes. You often land
  // in one by clicking a single song, so those still loop.
  const list = new URLSearchParams(location.search).get("list");
  return !list || list.startsWith("RD");
}

function apply(video) {
  if (!(video instanceof HTMLVideoElement)) return;

  if (shouldLoop(video)) {
    video.loop = true;
    video.dataset.autoLoop = "on";
  } else if (video.dataset.autoLoop) {
    // Only undo looping that this extension turned on.
    video.loop = false;
    delete video.dataset.autoLoop;
  }
}

function update(event) {
  apply(event.target);
}

// Apply a switch change to the current video right away.
function setEnabled(value) {
  enabled = value;
  apply(document.querySelector("#movie_player video"));
}

chrome.storage.local.get({ enabled: false }, (saved) => setEnabled(saved.enabled));
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.enabled) setEnabled(changes.enabled.newValue);
});

// YouTube swaps videos without reloading the page and reuses the same player,
// so re-check on media events. They don't bubble, hence the capture flag.
for (const type of ["loadstart", "durationchange", "play", "timeupdate"]) {
  document.addEventListener(type, update, true);
}
