// Shared by the content script, the settings page and the service worker:
// the pixel pets and the shortcut helpers.
(function (g) {
  // Colours every pet shares: pupils, eye white, blush, scan, sparkle, sweat.
  const COMMON = {"k": "#1f2937", "w": "#ffffff", "p": "#fb7185", "c": "#22d3ee", "y": "#fde047", "t": "#60a5fa", "r": "#ef4444"};

  // Each pet is a 16x16 body. o outline, b body, h highlight, s shade, p pink.
  const PETS = {
    slime: {
      name: "Slime",
      colours: {"o": "#14532d", "b": "#4ade80", "h": "#bbf7d0", "s": "#22c55e"},
      body: [
        "................",
        "................",
        ".....oooooo.....",
        "...oohhhhbboo...",
        "..ohhhbbbbbbbo..",
        ".ohhbbbbbbbbbbo.",
        ".ohbbbbbbbbbbbo.",
        "obbbbbbbbbbbbbbo",
        "obbbbbbbbbbbbbbo",
        "obbbbbbbbbbbbbbo",
        "obbbbbbbbbbbbbbo",
        "obbbbbbbbbbbbbbo",
        "osbbbbbbbbbbbbso",
        ".osssssssssssso.",
        "..oooooooooooo..",
        "................"
      ]
    },
    cat: {
      name: "Cat",
      colours: {"o": "#7c2d12", "b": "#fb923c", "h": "#fed7aa", "s": "#ea580c"},
      body: [
        "................",
        "..oo........oo..",
        ".opbo......obpo.",
        ".obbboooooobbbo.",
        ".obhhbbbbbbbbbo.",
        "obhhbbbbbbbbbbbo",
        "obhbbbbbbbbbbbbo",
        "obbbbbbbbbbbbbbo",
        "obbbbbbbbbbbbbbo",
        "obbbbbbbbbbbbbbo",
        "obbbbbbbbbbbbbbo",
        "obbbbbbbbbbbbbbo",
        ".osbbbbbbbbbbso.",
        "..osssssssssso..",
        "...oooooooooo...",
        "................"
      ]
    },
    ghost: {
      name: "Ghost",
      colours: {"o": "#3730a3", "b": "#eef2ff", "h": "#ffffff", "s": "#c7d2fe"},
      body: [
        "................",
        "....oooooooo....",
        "..oohhhhbbbboo..",
        ".ohhhbbbbbbbbbo.",
        ".ohhbbbbbbbbbbo.",
        "obhbbbbbbbbbbbbo",
        "obbbbbbbbbbbbbbo",
        "obbbbbbbbbbbbbbo",
        "obbbbbbbbbbbbbbo",
        "obbbbbbbbbbbbbbo",
        "obbbbbbbbbbbbbbo",
        "obbbbbbbbbbbbbbo",
        "obbbbbbbbbbbbbbo",
        "osbbosbbbbosbbso",
        "osbo.osbbso.osbo",
        ".oo...oooo...oo."
      ]
    }
  };
  const DEFAULT_PET = "slime";

  // Each state: [left eye 3x3, right eye 3x3, mouth 2 rows x 4, extra pixels [x, y, colour]]
  const STATES = {
    idle: [["www", "wkk", "wkk"], ["www", "wkk", "wkk"], ["bkkb", "bbbb"], []],
    blink: [["bbb", "kkk", "bbb"], ["bbb", "kkk", "bbb"], ["bkkb", "bbbb"], []],
    look: [["www", "kkw", "kkw"], ["www", "kkw", "kkw"], ["bkkb", "bbbb"], []],
    scan: [["www", "ccw", "ccw"], ["www", "ccw", "ccw"], ["bkkb", "bbbb"], [[6, 0, "c"]]],
    scan2: [["www", "wcc", "wcc"], ["www", "wcc", "wcc"], ["bkkb", "bbbb"], [[6, 0, "c"], [8, 0, "c"]]],
    scan3: [["www", "ccw", "ccw"], ["www", "ccw", "ccw"], ["bkkb", "bbbb"], [[6, 0, "c"], [8, 0, "c"], [10, 0, "c"]]],
    answer: [["bkb", "kbk", "bbb"], ["bkb", "kbk", "bbb"], ["kkkk", "bppb"], [[0, 3, "y"], [15, 2, "y"], [14, 0, "y"]]],
    answer2: [["bkb", "kbk", "bbb"], ["bkb", "kbk", "bbb"], ["kkkk", "bppb"], [[0, 1, "y"], [15, 4, "y"], [1, 0, "y"]]],
    error: [["kbb", "bkb", "kbb"], ["bbk", "bkb", "bbk"], ["bkkb", "kbbk"], [[14, 3, "t"], [14, 4, "t"]]]
  };
  const FACE_ROW = 7;

  function petId(id) { return PETS[id] ? id : DEFAULT_PET; }
  function palette(id) { return Object.assign({}, COMMON, PETS[petId(id)].colours); }

  function rows(state, id) {
    const grid = PETS[petId(id)].body.map(r => r.split(""));
    const s = STATES[state] || STATES.idle;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      grid[FACE_ROW + i][3 + j] = s[0][i][j];
      grid[FACE_ROW + i][10 + j] = s[1][i][j];
    }
    for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) grid[FACE_ROW + 3 + i][6 + j] = s[2][i][j];
    grid[FACE_ROW + 2][1] = "p";
    grid[FACE_ROW + 2][14] = "p";
    s[3].forEach(e => { grid[e[1]][e[0]] = e[2]; });
    return grid.map(r => r.join(""));
  }

  function svg(state, id) {
    const grid = rows(state, id);
    const colours = palette(id);
    let cells = "";
    grid.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const colour = colours[row[x]];
        if (colour) cells += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${colour}"/>`;
      }
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" ` +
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

  g.NexuShared = { svg, rows, palette, petId, PETS, DEFAULT_PET, STATES, DEFAULT_SHORTCUTS, combo };
})(globalThis);
