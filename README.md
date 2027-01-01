<p align="center">
  <img src="assets/banner.svg" alt="Nexu, a pixel pet that reads your screen" width="100%">
</p>

<p align="center">
  <a href="https://github.com/DangerousEra/Nexu/releases"><img alt="Version" src="https://img.shields.io/badge/version-4.2.0-3b82f6?style=flat-square"></a>
  <img alt="Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-1e3a8a?style=flat-square&logo=googlechrome&logoColor=white">
  <img alt="Gemini API" src="https://img.shields.io/badge/AI-Gemini%20API-67e8f9?style=flat-square&logo=googlegemini&logoColor=black">
  <img alt="No build step" src="https://img.shields.io/badge/build-none-34d399?style=flat-square">
  <a href="https://github.com/DangerousEra/Nexu/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/DangerousEra/Nexu?style=flat-square&color=fde047"></a>
  <a href="https://github.com/DangerousEra/Nexu/commits/main"><img alt="Last commit" src="https://img.shields.io/github/last-commit/DangerousEra/Nexu?style=flat-square&color=93c5fd"></a>
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#meet-the-pet">The pet</a> ·
  <a href="#install">Install</a> ·
  <a href="#shortcuts">Shortcuts</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#privacy">Privacy</a>
</p>

---

<img src="assets/pet.svg" alt="Nexu, the animated pixel pet" width="120" align="right">

**Nexu** is a Chrome extension that puts a small animated pixel pet on every page.
Ask it, and it takes a screenshot of what you can see, sends it to Gemini with
**your own API key**, and gives you the answer. The answer either floats in the pet's
speech bubble or goes straight into the page.

No server, no account, no build step. Load the folder and go.

## Features

| Feature | What it does |
| --- | --- |
| **Pixel pet** | A draggable pixel character that floats on the page, blinks, looks around, scans and reacts. There is no panel to open. |
| **Choose your pet** | Three characters to pick from in Settings: Slime, Cat or Ghost. The pet and the toolbar icon switch straight away. |
| **Floating answer** | The answer appears in the pet's speech bubble. Click the bubble to dismiss it. |
| **Shortcut keys** | Solve without touching the mouse. Every shortcut is listed in Settings and can be changed. |
| **Auto fill** | Selects the matching option for multiple choice, or types into the answer box for fill-in questions. |
| **Your key, your browser** | The Gemini key is stored locally and sent only to Google's Gemini API. |
| **Model fallback** | If the chosen Gemini model is busy, Nexu tries the next one automatically. |

## Meet the pet

Nexu comes with three pets, **Slime**, **Cat** and **Ghost**. Pick yours in
**Settings**, and it changes on every open tab and in the toolbar straight away.

Every pet is drawn in code, pixel by pixel, from a small 16 x 16 sprite in
`shared.js`. The same sprite draws the pet on the page, the one in Settings and the
toolbar icon, so the extension ships no image files at all.

<p align="center">
  <img src="assets/pet-states.svg" alt="The three Nexu pets in each state: idle, looking, scanning, answer and error" width="760">
</p>

| State | When you see it |
| --- | --- |
| **Idle / Looking** | Waiting. It blinks and glances around on its own. |
| **Scanning** | Reading the screen and waiting for Gemini. Its eyes turn cyan and thinking dots appear. |
| **Answer** | It has an answer and is showing it, with a smile and sparkles. |
| **Error** | Something went wrong, for example a missing API key. It shows an "oops" face. |

## Install

1. Download the latest zip from [Releases](https://github.com/DangerousEra/Nexu/releases) and unzip it,
   or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the Nexu folder.
4. Open Nexu's **Settings** (hover the pet, or use the extension's options).
5. Pick your pet, paste your Gemini API key and press **Save settings**.
6. Refresh any page that was already open.

Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).

## Shortcuts

| Action | Default | What happens |
| --- | --- | --- |
| Show answer | <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>S</kbd> | Solves the screen and shows the answer in the bubble |
| Fill answer | <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>A</kbd> | Solves the screen and puts the answer into the page |
| Hide or show the pet | <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd> | Toggles the pet (the toolbar icon does the same) |

Change them in **Settings**: click a shortcut box and press the keys you want.

You can also use the mouse: click the pet to show the answer, or hover it for
**Fill** and **Settings**.

## How it works

```mermaid
flowchart LR
    A[Shortcut or click] --> B[Screenshot of the visible tab]
    B --> C[Gemini API with your key]
    C --> D{Mode}
    D -->|Show| E[Answer in the pet's bubble]
    D -->|Fill| F[Option selected or text typed]
```

Auto fill looks for the option whose text matches the answer. If it cannot match the
text, it falls back to the option's position (A is the first, B the second). For
fill-in questions it types into the box you have clicked, or the first empty box on
screen.

## Project layout

```
manifest.json    Extension manifest (Manifest V3)
background.js    Screenshot capture, the Gemini request and the toolbar icon
shared.js        The three pixel pets and shortcut helpers
content.js       The pet, the answer bubble, shortcuts and auto fill
options.html     Settings page (pet picker, API key, shortcuts)
options.js       Settings logic
assets/          README artwork only (banner, animated pet, pet states)
```

<details>
<summary><b>Good to know</b></summary>

- Nexu never submits a form. It selects or types, and you press submit.
- It reads the **visible** part of the page only, so scroll the question into view.
- Questions inside an embedded frame can be answered in the bubble, but auto fill
  works on the main page only.
- Shortcuts do not work on Chrome's own pages (`chrome://`) or the Web Store.
- On the `chrome://extensions` page Chrome shows its default tile for Nexu, because
  the icon is drawn at runtime. The toolbar shows the pixel pet.
- Gemini can be wrong. Check the answer before you rely on it.
- Each solve uses your Gemini quota.

</details>

## Privacy

Nexu has no server. The screenshot goes from your browser to Google's Gemini API and
nowhere else. Your API key is kept in Chrome's local extension storage. Never share
your key or commit it to a repository.

## Use it fairly

Use Nexu for practice, revision and your own learning. Follow the rules of any test,
course or platform you use it on.

---

<p align="center">
  <img src="assets/pet.svg" alt="" width="48"><br>
  <sub>Built by <a href="https://github.com/DangerousEra">DangerousEra</a></sub>
</p>
