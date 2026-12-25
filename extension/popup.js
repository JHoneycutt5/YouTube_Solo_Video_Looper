const toggle = document.getElementById("toggle");

chrome.storage.local.get({ enabled: false }, ({ enabled }) => {
  toggle.checked = enabled;
});

toggle.addEventListener("change", () => {
  chrome.storage.local.set({ enabled: toggle.checked });
});
