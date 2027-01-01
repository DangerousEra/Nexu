// Shared by the content script and the settings page:
// the pixel pet sprite and the shortcut helpers.
(function (g) {
  const PALETTE = {
    d: "#1e3a8a", // outline
    b: "#3b82f6", // body
    w: "#ffffff", // eye white
    k: "#0b1020", // pupil / mouth
    c: "#67e8f9", // scanning eyes
    g: "#34d399", // happy
    p: "#f472b6", // tongue
    r: "#f87171", // error
    y: "#fde047"  // antenna light
  };

  // Each frame: [eye top row, eye bottom row, mouth, antenna colour]
  const FRAMES = {
    idle:   ["wk", "wk", "bkkb", "y"],
    blink:  ["bb", "kk", "bkkb", "y"],
    look:   ["kw", "kw", "bbkk", "y"],
    scan:   ["cc", "cw", "bkkb", "c"],
    scan2:  ["cw", "cc", "bkkb", "w"],
    answer: ["kk", "bb", "kppk", "g"],
    error:  ["rk", "kr", "krrk", "r"]
  };

  function rows(name) {
    const f = FRAMES[name] || FRAMES.idle;
    const eyes = r => ".db" + r + "bb" + r + "bd.";
    return [
      "....." + f[3] + f[3] + ".....",
      "..dddddddd..",
      ".dbbbbbbbbd.",
      eyes(f[0]),
      eyes(f[1]),
      ".dbbbbbbbbd.",
      ".dbb" + f[2] + "bbd.",
      ".dbbbbbbbbd.",
      "..dddddddd..",
      "..dd....dd..",
      ".ddd....ddd."
    ];
  }

  function svg(name) {
    const grid = rows(name);
    let cells = "";
    grid.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const colour = PALETTE[row[x]];
        if (colour) cells += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${colour}"/>`;
      }
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 ${grid.length}" ` +
      `shape-rendering="crispEdges" width="100%" height="100%">${cells}</svg>`;
  }

  const DEFAULT_SHORTCUTS = {
    show: "Alt+Shift+S",   // solve and show the answer in the pet's bubble
    fill: "Alt+Shift+A",   // solve and put the answer into the page
    toggle: "Alt+Shift+H"  // hide or show the pet
  };

  // Turn a keydown event into text like "Alt+Shift+S".
  // Returns "" for keys that cannot be a shortcut on their own.
  function combo(e) {
    let key = "";
    const code = e.code || "";
    if (/^Key[A-Z]$/.test(code)) key = code.slice(3);
    else if (/^Digit[0-9]$/.test(code)) key = code.slice(5);
    else if (/^F([1-9]|1[0-2])$/.test(code)) key = code;
    else if (["Space", "Enter", "Backquote", "Comma", "Period", "Slash", "Semicolon"].includes(code)) key = code;
    if (!key) return "";
    const isFunctionKey = /^F\d+$/.test(key);
    if (!isFunctionKey && !(e.ctrlKey || e.altKey || e.metaKey)) return "";
    const parts = [];
    if (e.ctrlKey) parts.push("Ctrl");
    if (e.altKey) parts.push("Alt");
    if (e.shiftKey) parts.push("Shift");
    if (e.metaKey) parts.push("Meta");
    parts.push(key);
    return parts.join("+");
  }

  g.NexuShared = { svg, rows, PALETTE, FRAMES, DEFAULT_SHORTCUTS, combo };
})(globalThis);
