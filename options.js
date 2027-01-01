const Shared = globalThis.NexuShared;
const key = document.getElementById("apiKey");
const model = document.getElementById("model");
const saved = document.getElementById("saved");
const keyInputs = [...document.querySelectorAll(".keys input")];

const brandPet = document.getElementById("pet");
const petBox = document.getElementById("pets");
let chosenPet = Shared.DEFAULT_PET;

// The pet is saved the moment it is picked, so the page, the toolbar icon
// and every open tab switch at once.
function showPets() {
  brandPet.innerHTML = Shared.svg("idle", chosenPet);
  petBox.textContent = "";
  Object.keys(Shared.PETS).forEach(id => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = id === chosenPet ? "on" : "";
    button.innerHTML = `<span class="art">${Shared.svg(id === chosenPet ? "answer" : "idle", id)}</span>`;
    button.appendChild(document.createTextNode(Shared.PETS[id].name));
    button.onclick = () => {
      chosenPet = id;
      chrome.storage.local.set({ pet: id });
      showPets();
    };
    petBox.appendChild(button);
  });
}
showPets();

function showShortcuts(shortcuts) {
  keyInputs.forEach(input => { input.value = shortcuts[input.dataset.action] || ""; });
}

function note(message, bad) {
  saved.textContent = message;
  saved.classList.toggle("bad", !!bad);
  if (!bad) setTimeout(() => { saved.textContent = ""; }, 1800);
}

chrome.storage.local.get(
  { apiKey: "", model: "gemini-3.6-flash", shortcuts: Shared.DEFAULT_SHORTCUTS, pet: Shared.DEFAULT_PET },
  data => {
    chosenPet = Shared.petId(data.pet);
    showPets();
    key.value = data.apiKey;
    model.value = data.model;
    showShortcuts({ ...Shared.DEFAULT_SHORTCUTS, ...(data.shortcuts || {}) });
  }
);

keyInputs.forEach(input => {
  input.addEventListener("focus", () => input.classList.add("recording"));
  input.addEventListener("blur", () => input.classList.remove("recording"));
  input.addEventListener("keydown", e => {
    if (e.key === "Tab") return;
    e.preventDefault();
    if (e.key === "Escape") { input.blur(); return; }
    const pressed = Shared.combo(e);
    if (!pressed) return;
    input.value = pressed;
    input.blur();
  });
});

document.getElementById("reset").onclick = () => {
  showShortcuts(Shared.DEFAULT_SHORTCUTS);
  note("Defaults restored. Press Save to keep them.");
};

document.getElementById("save").onclick = async () => {
  const shortcuts = {};
  keyInputs.forEach(input => { shortcuts[input.dataset.action] = input.value; });

  const values = Object.values(shortcuts);
  if (values.some(v => !v) || new Set(values).size !== values.length) {
    note("Each action needs its own shortcut.", true);
    return;
  }

  await chrome.storage.local.set({
    apiKey: key.value.trim(),
    model: model.value.trim() || "gemini-3.6-flash",
    shortcuts
  });
  note("Saved");
};
