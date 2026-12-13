// YouTube Comment Helper: fills in a comment after 10 s of watching.
// It never clicks the Comment button; you post it yourself.
(() => {
  const WATCH_SECONDS = 10;
  let currentVideo = null;   // video id we are timing
  let watched = 0;           // seconds actually played for currentVideo
  let done = false;          // already pre-filled for currentVideo

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const videoId = () =>
    location.pathname === "/watch" ? new URLSearchParams(location.search).get("v") : null;

  async function waitFor(selector, timeoutMs = 15000) {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      const el = document.querySelector(selector);
      if (el) return el;
      await sleep(250);
    }
    return null;
  }

  // Next comment from a shuffled order, saved so it doesn't repeat until the list runs out.
  async function nextComment() {
    const n = YCH_COMMENTS.length;
    let { order, pos } = await chrome.storage.local.get(["order", "pos"]);
    if (!Array.isArray(order) || order.length !== n || pos == null || pos >= n) {
      order = [...Array(n).keys()];
      for (let i = n - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      pos = 0;
    }
    const text = YCH_COMMENTS[order[pos]];
    await chrome.storage.local.set({ order, pos: pos + 1 });
    return text;
  }

  async function enabled() {
    const { enabled } = await chrome.storage.local.get("enabled");
    return enabled !== false; // on by default
  }

  // Fill the box without moving the page, then give the keyboard back to the player.
  function writeInto(box, text) {
    const x = window.scrollX, y = window.scrollY;
    box.focus({ preventScroll: true });
    document.execCommand("selectAll", false, null);
    // insertText fires the input events YouTube listens for, so its Comment button turns on.
    document.execCommand("insertText", false, text);
    box.blur(); // so Space, K, F etc. control the video again
    window.scrollTo(x, y);
  }

  // Keep the page where it is while `fn` runs, even if YouTube tries to scroll.
  async function holdScroll(fn) {
    const x = window.scrollX, y = window.scrollY;
    const pin = () => window.scrollTo(x, y);
    window.addEventListener("scroll", pin);
    try {
      return await fn();
    } finally {
      pin();
      await sleep(300); // catch YouTube's delayed scrolls too
      window.removeEventListener("scroll", pin);
      pin();
    }
  }

  // YouTube only loads comments once they are on screen. Instead of scrolling,
  // lay the comment section invisibly over the window until the box is there.
  async function loadCommentBox(comments) {
    const quick = document.querySelector("ytd-comments #simplebox-placeholder");
    if (quick) return quick;
    const old = comments.getAttribute("style") || "";
    comments.style.cssText +=
      ";position:fixed!important;top:0!important;left:0!important;width:100vw!important;" +
      "opacity:0!important;pointer-events:none!important;z-index:-1!important";
    try {
      return await waitFor("ytd-comments #simplebox-placeholder", 15000);
    } finally {
      comments.setAttribute("style", old);
    }
  }

  async function prefill(forVideo) {
    const comments = await waitFor("ytd-comments#comments");
    if (!comments || videoId() !== forVideo) return;

    const box = await holdScroll(async () => {
      const placeholder = await loadCommentBox(comments);
      if (!placeholder || videoId() !== forVideo) return null;
      placeholder.click();
      return waitFor("ytd-comments #contenteditable-root[contenteditable]", 5000);
    });
    if (!box || videoId() !== forVideo) return;

    const text = await nextComment();
    await holdScroll(() => writeInto(box, text));
    showChip(box, text);
  }

  // Small floating note so you know a comment is waiting.
  function showChip(box, text) {
    document.getElementById("ych-chip")?.remove();
    const chip = document.createElement("div");
    chip.id = "ych-chip";
    chip.style.cssText =
      "position:fixed;right:16px;bottom:16px;z-index:99999;max-width:340px;padding:10px 12px;" +
      "background:#212121;color:#fff;border-radius:10px;font:13px/1.4 Roboto,Arial,sans-serif;" +
      "box-shadow:0 4px 16px rgba(0,0,0,.4)";
    const msg = document.createElement("div");
    msg.textContent = "💬 Comment ready: " + text;
    const row = document.createElement("div");
    row.style.cssText = "margin-top:8px;display:flex;gap:8px";
    const mkBtn = (label, fn) => {
      const b = document.createElement("button");
      b.textContent = label;
      b.style.cssText =
        "cursor:pointer;border:0;border-radius:14px;padding:4px 10px;background:#3ea6ff;color:#0f0f0f;font-weight:600";
      b.onclick = fn;
      row.appendChild(b);
    };
    // Posts only when you press it: clicks YouTube's own Comment button for you.
    mkBtn("Post", () => {
      const submit = document.querySelector(
        "ytd-comments ytd-commentbox #submit-button button, ytd-comments ytd-commentbox #submit-button"
      );
      if (!submit || submit.disabled || submit.getAttribute("aria-disabled") === "true") {
        msg.textContent = "⚠️ Couldn't find the Comment button. Use Go to comment instead.";
        return;
      }
      submit.click();
      msg.textContent = "✅ Posted: " + msg.textContent.replace(/^💬 Comment ready: /, "");
      row.remove();
      setTimeout(() => chip.remove(), 3000);
    });
    mkBtn("Go to comment", () => {
      box.scrollIntoView({ block: "center" });
      box.focus({ preventScroll: true });
      chip.remove();
    });
    mkBtn("Another one", async () => {
      const t = await nextComment();
      await holdScroll(() => writeInto(box, t));
      msg.textContent = "💬 Comment ready: " + t;
    });
    mkBtn("✕", () => chip.remove());
    chip.append(msg, row);
    document.body.appendChild(chip);
  }

  // Once a second: count real playback time on the current video.
  setInterval(async () => {
    const id = videoId();
    if (id !== currentVideo) {
      currentVideo = id;
      watched = 0;
      done = false;
      document.getElementById("ych-chip")?.remove();
    }
    if (!id || done) return;
    const v = document.querySelector("#movie_player video");
    if (!v || v.paused || v.ended) return;
    // Don't count ads.
    if (document.querySelector("#movie_player.ad-showing")) return;
    watched += 1;
    if (watched >= WATCH_SECONDS) {
      done = true;
      if (await enabled()) prefill(id).catch((e) => console.warn("[YCH]", e));
    }
  }, 1000);
})();
