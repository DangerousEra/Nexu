<p align="center">
  <img src="assets/banner.svg" alt="Nexu, a pixel pet that reads your screen" width="100%">
</p>

<p align="center">
  <img alt="Version" src="https://img.shields.io/badge/version-4.0.0-3b82f6">
  <img alt="Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-1e3a8a?logo=googlechrome&logoColor=white">
  <img alt="Gemini" src="https://img.shields.io/badge/AI-Gemini%20API-67e8f9?logo=googlegemini&logoColor=black">
  <img alt="No build step" src="https://img.shields.io/badge/build-none%20needed-34d399">
  <img alt="Stars" src="https://img.shields.io/github/stars/DangerousEra/Nexu?style=flat&color=fde047">
</p>

# Nexu

Nexu is a Chrome extension that puts a small pixel pet on every page. Ask it, and it
takes a screenshot of what you can see, sends it to Gemini with **your own API key**,
and gives you the answer. It can show the answer in a speech bubble, or put it
straight into the page for you.

## Features

| | Feature | What it does |
| --- | --- | --- |
| 👾 | **Pixel pet** | A draggable pixel character that floats on the page, blinks, scans and reacts. No panel to open. |
| 💬 | **Floating answer** | The answer appears in the pet's speech bubble. Click the bubble to dismiss it. |
| ⌨️ | **Shortcut keys** | Solve without touching the mouse. Every shortcut is listed in Settings and can be changed. |
| ✍️ | **Auto fill** | Selects the matching option for multiple choice, or types into the answer box for fill-in questions. |
| 🔑 | **Your key, your browser** | The Gemini key is stored locally and sent only to Google's Gemini API. |
| 🔁 | **Model fallback** | If the chosen Gemini model is busy, Nexu tries the next one automatically. |

## Shortcuts

| Action | Default | What happens |
| --- | --- | --- |
| Show answer | `Alt` + `Shift` + `S` | Solves the screen and shows the answer in the bubble |
| Fill answer | `Alt` + `Shift` + `A` | Solves the screen and puts the answer into the page |
| Hide or show the pet | `Alt` + `Shift` + `H` | Toggles the pet (the toolbar icon does the same) |

Change them in **Settings**: click a shortcut box and press the keys you want.

You can also use the mouse: click the pet to show the answer, or hover it for
**Fill** and **Settings**.

## Install

1. Download the latest zip from [Releases](https://github.com/DangerousEra/Nexu/releases) and unzip it,
   or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the Nexu folder.
4. Open Nexu's **Settings** (hover the pet, or use the extension's options).
5. Paste your Gemini API key and press **Save settings**.
6. Refresh any page that was already open.

Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).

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
background.js    Screenshot capture and the Gemini request
shared.js        Pixel pet sprite and shortcut helpers
content.js       The pet, the answer bubble, shortcuts and auto fill
options.html     Settings page
options.js       Settings logic
assets/          Icons and the README banner
```

## Good to know

- Nexu never submits a form. It selects or types, and you press submit.
- It reads the **visible** part of the page only, so scroll the question into view.
- Questions inside an embedded frame can be answered in the bubble, but auto fill
  works on the main page only.
- Shortcuts do not work on Chrome's own pages (`chrome://`) or the Web Store.
- Gemini can be wrong. Check the answer before you rely on it.
- Each solve uses your Gemini quota.

## Privacy

Nexu has no server. The screenshot goes from your browser to Google's Gemini API and
nowhere else. Your API key is kept in Chrome's local extension storage. Never share
your key or commit it to a repository.

## Use it fairly

Use Nexu for practice, revision and your own learning. Follow the rules of any test,
course or platform you use it on.
