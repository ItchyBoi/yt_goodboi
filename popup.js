const box = document.getElementById("on");
chrome.storage.local.get("enabled").then(({ enabled }) => (box.checked = enabled !== false));
box.addEventListener("change", () => chrome.storage.local.set({ enabled: box.checked }));
