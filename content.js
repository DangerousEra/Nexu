(() => {
  if (window.top !== window.self || document.getElementById("__nexu_root")) return;

  const Shared = globalThis.NexuShared;
  let shortcuts = { ...Shared.DEFAULT_SHORTCUTS };
  let busy = false;
  let hideTimer = null;
  let animTimer = null;
  let pos = null;
  let petName = Shared.DEFAULT_PET;
  let frame = "idle";

  // ---------- UI (inside a shadow root so page styles cannot touch it) ----------
  const host = document.createElement("div");
  host.id = "__nexu_root";
  const shadow = host.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      *{box-sizing:border-box;font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace}
      #wrap{position:fixed;z-index:2147483647;width:64px;user-select:none}
      #pet{display:block;width:64px;height:64px;padding:0;border:0;background:none;cursor:grab;
        filter:drop-shadow(0 6px 10px rgba(0,0,0,.35));animation:bob 1.2s steps(2) infinite;touch-action:none}
      #pet:active{cursor:grabbing}
      #menu{position:absolute;top:100%;left:50%;transform:translateX(-50%);display:none;gap:4px;padding-top:4px;white-space:nowrap}
      #wrap:hover #menu{display:flex}
      #menu button{border:2px solid #1e3a8a;background:#0b1020;color:#e0f2fe;font-size:10px;font-weight:700;
        padding:3px 6px;cursor:pointer}
      #menu button:hover{background:#1e3a8a}
      #bubble{position:absolute;bottom:calc(100% + 10px);min-width:120px;max-width:300px;width:max-content;
        padding:9px 11px;background:#0b1020;color:#f8fafc;border:3px solid #3b82f6;
        box-shadow:4px 4px 0 rgba(0,0,0,.45);cursor:pointer}
      #bubble[hidden]{display:none}
      #bubble.right{right:0}
      #bubble.left{left:0}
      #bubble.below{bottom:auto;top:calc(100% + 34px)}
      #bubble.error{border-color:#f87171}
      #tag{display:block;font-size:9px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#67e8f9}
      #bubble.error #tag{color:#fca5a5}
      #text{margin-top:3px;font-size:14px;font-weight:700;line-height:1.35;white-space:pre-wrap;overflow-wrap:anywhere}
      @keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
    </style>
    <div id="wrap">
      <div id="bubble" hidden><span id="tag"></span><div id="text"></div></div>
      <button id="pet" aria-label="Nexu: click to solve the screen"></button>
      <div id="menu">
        <button id="fill" type="button">Fill</button>
        <button id="set" type="button">Settings</button>
      </div>
    </div>`;
  document.documentElement.appendChild(host);

  const wrap = shadow.getElementById("wrap");
  const pet = shadow.getElementById("pet");
  const bubble = shadow.getElementById("bubble");
  const tag = shadow.getElementById("tag");
  const text = shadow.getElementById("text");

  function setFrame(name) { frame = name; pet.innerHTML = Shared.svg(name, petName); }

  function idleLoop() {
    clearInterval(animTimer);
    let n = 0;
    setFrame("idle");
    animTimer = setInterval(() => {
      n++;
      setFrame(n % 9 === 8 ? "blink" : n % 13 === 12 ? "look" : "idle");
    }, 450);
  }

  function scanLoop() {
    clearInterval(animTimer);
    let n = 0;
    const frames = ["scan", "scan2", "scan3"];
    setFrame("scan");
    animTimer = setInterval(() => setFrame(frames[++n % 3]), 220);
  }

  function place() {
    const maxX = Math.max(0, window.innerWidth - 70);
    const maxY = Math.max(0, window.innerHeight - 70);
    if (!pos) pos = { x: maxX - 16, y: maxY - 28 };
    pos.x = Math.min(Math.max(0, pos.x), maxX);
    pos.y = Math.min(Math.max(0, pos.y), maxY);
    wrap.style.left = pos.x + "px";
    wrap.style.top = pos.y + "px";
    bubble.classList.toggle("left", pos.x < window.innerWidth / 2);
    bubble.classList.toggle("right", pos.x >= window.innerWidth / 2);
    bubble.classList.toggle("below", pos.y < 150);
  }

  function hideBubble() {
    clearTimeout(hideTimer);
    bubble.hidden = true;
  }

  function say(kind, label, message, keep) {
    clearInterval(animTimer);
    if (kind === "error") setFrame("error");
    else {
      let n = 0;
      setFrame("answer");
      animTimer = setInterval(() => setFrame(n++ % 2 ? "answer" : "answer2"), 350);
    }
    bubble.classList.toggle("error", kind === "error");
    tag.textContent = label;
    text.textContent = message;
    bubble.hidden = false;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { hideBubble(); idleLoop(); }, keep || 15000);
  }

  bubble.addEventListener("click", () => { hideBubble(); idleLoop(); });

  // ---------- dragging ----------
  let drag = null;
  pet.addEventListener("pointerdown", e => {
    drag = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y, moved: false };
    pet.setPointerCapture(e.pointerId);
  });
  pet.addEventListener("pointermove", e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    pos = { x: drag.px + dx, y: drag.py + dy };
    place();
  });
  pet.addEventListener("pointerup", () => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    if (moved) safe(() => chrome.storage.local.set({ petPos: pos }));
    else run("show");
  });
  window.addEventListener("resize", place);

  shadow.getElementById("fill").addEventListener("click", () => run("fill"));
  shadow.getElementById("set").addEventListener("click", () => {
    safe(() => chrome.runtime.sendMessage({ type: "OPEN_OPTIONS" }));
  });

  function safe(fn) {
    try { return fn(); } catch (e) {
      busy = false;
      say("error", "Reload needed", "Nexu was updated. Refresh this page.");
    }
  }

  function setVisible(visible) {
    host.style.display = visible ? "" : "none";
    safe(() => chrome.storage.local.set({ petVisible: visible }));
  }

  // ---------- solving ----------
  function run(mode) {
    if (busy) return;
    if (host.style.display === "none") host.style.display = "";
    busy = true;
    hideBubble();
    scanLoop();
    // Small pause so the old bubble is gone before the screenshot is taken.
    setTimeout(() => safe(() => {
      chrome.runtime.sendMessage({ type: "SOLVE_SCREEN" }, result => {
        busy = false;
        if (chrome.runtime.lastError) {
          say("error", "Error", chrome.runtime.lastError.message);
        } else if (!result || !result.ok) {
          say("error", "Error", (result && result.error) || "Unknown error");
        } else if (mode === "fill" && !/^no clear question found/i.test(result.answer)) {
          const done = fillAnswer(result.answer);
          if (done.ok) say("answer", done.label, result.answer);
          else say("error", "Not filled", result.answer + "\n\n" + done.reason);
        } else {
          say("answer", "Answer", result.answer);
        }
      });
    }), 80);
  }

  // ---------- putting the answer into the page ----------
  const OPTION_SELECTOR =
    "input[type=radio],input[type=checkbox],[role=radio],[role=checkbox],[role=option],option,label,button,li";
  const FIELD_SELECTOR =
    "input:not([type]),input[type=text],input[type=search],input[type=number],textarea," +
    "[contenteditable=''],[contenteditable='true']";

  const norm = s => String(s || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/^[\s(]*[a-h][.):]\s+/, "")
    .replace(/[.\s]+$/, "")
    .trim();

  function parseAnswer(answer) {
    const clean = String(answer || "").trim();
    const m = clean.match(/^\(?([A-Ha-h])[.):]\s*(.*)$/) || clean.match(/^([A-Ha-h])$/);
    if (m) return { letter: m[1].toUpperCase(), text: (m[2] || "").trim() };
    return { letter: "", text: clean };
  }

  function visible(el) {
    if (el.tagName === "OPTION") return true;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    return getComputedStyle(el).visibility !== "hidden";
  }

  function inView(el) {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
  }

  function optionText(el) {
    let t = "";
    if (el.tagName === "INPUT") {
      const label = (el.labels && el.labels[0]) || el.closest("label");
      t = label ? label.innerText : (el.getAttribute("aria-label") || (el.parentElement && el.parentElement.innerText) || "");
    } else {
      t = el.innerText || el.textContent || el.getAttribute("aria-label") || "";
    }
    return t.length > 300 ? "" : t;
  }

  function findOption(parsed) {
    const want = norm(parsed.text);
    let best = null;
    let bestScore = 0;
    for (const el of document.querySelectorAll(OPTION_SELECTOR)) {
      if (!visible(el) || el.disabled) continue;
      const t = norm(optionText(el));
      if (!t) continue;
      let score = 0;
      if (want && t === want) score = 100;
      else if (parsed.letter && want.length >= 3 && t.includes(want)) {
        score = 50 - Math.min(40, (t.length - want.length) / 4);
      }
      if (!score) continue;
      if (el.matches("input,[role=radio],[role=checkbox],[role=option],option")) score += 5;
      if (el.tagName !== "OPTION" && inView(el)) score += 3;
      if (score > bestScore) { best = el; bestScore = score; }
    }
    if (best || !parsed.letter) return best;

    // No text match: fall back to the option's position (A = first, B = second...).
    const index = parsed.letter.charCodeAt(0) - 65;
    const groups = new Map();
    for (const el of document.querySelectorAll("input[type=radio],[role=radio]")) {
      if (!visible(el) || !inView(el) || el.disabled) continue;
      const key = el.name || el.closest("[role=radiogroup],fieldset,form") || document.body;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(el);
    }
    for (const group of groups.values()) {
      if (group.length > index) return group[index];
    }
    return null;
  }

  function clickOption(el) {
    if (el.tagName === "OPTION") {
      const select = el.closest("select");
      if (!select) return;
      select.value = el.value;
      select.dispatchEvent(new Event("input", { bubbles: true }));
      select.dispatchEvent(new Event("change", { bubbles: true }));
      return;
    }
    el.scrollIntoView({ block: "nearest" });
    if (el.checked === true) return;
    el.click();
  }

  function isField(el) {
    return !!el && !!el.matches && el.matches(FIELD_SELECTOR) && !el.disabled && !el.readOnly;
  }

  function findField() {
    if (isField(document.activeElement)) return document.activeElement;
    for (const el of document.querySelectorAll(FIELD_SELECTOR)) {
      if (!isField(el) || !visible(el) || !inView(el)) continue;
      const current = el.isContentEditable ? el.textContent : el.value;
      if (!String(current || "").trim()) return el;
    }
    return null;
  }

  function typeInto(el, value) {
    el.focus();
    if (el.isContentEditable) {
      if (!document.execCommand("insertText", false, value)) el.textContent = value;
      return;
    }
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function fillAnswer(answer) {
    const parsed = parseAnswer(answer);
    const option = findOption(parsed);
    if (option) {
      clickOption(option);
      return { ok: true, label: "Selected" };
    }
    if (!parsed.letter) {
      const field = findField();
      if (field) {
        typeInto(field, parsed.text);
        return { ok: true, label: "Typed" };
      }
    }
    return { ok: false, reason: "Could not find where to put this. Click the answer box first, then try again." };
  }

  // ---------- shortcuts ----------
  window.addEventListener("keydown", e => {
    if (e.repeat) return;
    const pressed = Shared.combo(e);
    if (!pressed) return;
    const action = Object.keys(shortcuts).find(name => shortcuts[name] === pressed);
    if (!action) return;
    e.preventDefault();
    e.stopPropagation();
    if (action === "toggle") setVisible(host.style.display === "none");
    else run(action);
  }, true);

  safe(() => {
    chrome.storage.local.get({ shortcuts: Shared.DEFAULT_SHORTCUTS, petPos: null, petVisible: true, pet: Shared.DEFAULT_PET }, data => {
      shortcuts = { ...Shared.DEFAULT_SHORTCUTS, ...(data.shortcuts || {}) };
      pos = data.petPos;
      petName = Shared.petId(data.pet);
      setFrame(frame);
      if (data.petVisible === false) host.style.display = "none";
      place();
    });
    chrome.storage.onChanged.addListener(changes => {
      if (changes.shortcuts) {
        shortcuts = { ...Shared.DEFAULT_SHORTCUTS, ...(changes.shortcuts.newValue || {}) };
      }
      if (changes.pet) {
        petName = Shared.petId(changes.pet.newValue);
        setFrame(frame);
      }
    });
    chrome.runtime.onMessage.addListener(message => {
      if (message.type === "TOGGLE_PANEL") setVisible(host.style.display === "none");
    });
  });

  place();
  idleLoop();
})();
