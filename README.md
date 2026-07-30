# 🌌 Gravity Flip Runner

A fast, neon **endless runner** built with pure **HTML5 Canvas + JavaScript** — no libraries, no build step. Flip gravity to dodge the spikes, grab glowing orbs for bonus points, and chase your best score.

**▶️ Play it live:** https://laxmi222010.github.io/gravity-flip-runner/

![gameplay](https://img.shields.io/badge/HTML5-Canvas-00f0ff) ![vanilla-js](https://img.shields.io/badge/JavaScript-Vanilla-ffd23f)

---

## 🎮 How to play

| Action | Key / Input |
| --- | --- |
| Flip gravity | `Space` / `↑` / `W` / **Click / Tap** |
| Pause / Resume | `P` or `Esc` |
| Mute / Unmute | `M` |

- You are the glowing cube. Gravity pulls you to the floor **or** the ceiling.
- **Spikes** appear on the floor (cyan) and ceiling (pink). Flip to the safe side to avoid them.
- **Gold orbs** give +5 bonus points — grab them if you can reach them safely.
- The game speeds up the longer you survive. Your **best score is saved** in your browser.

## ✨ Features

- Smooth gravity-flip physics with a motion trail
- Particle effects on flip, pickup, and crash
- Neon parallax starfield background
- Procedurally spawned obstacles + collectibles that scale in difficulty
- Sound effects generated in-code with the Web Audio API (no audio files)
- Fully responsive — works on desktop and mobile (touch)
- Persistent high score via `localStorage`

## 🗂️ Project structure

```
.
├── index.html   # markup: canvas + menu / game-over / pause screens
├── style.css    # neon theme, overlays, HUD
└── game.js      # game engine: loop, physics, spawning, rendering
```

## 🚀 Run locally

Just open `index.html` in a browser. That's it.

Or, to run through a local server (recommended, avoids some browser file restrictions):

```bash
# Python 3
python3 -m http.server 8123
# then open http://localhost:8123
```

## 🌐 Deploy on GitHub Pages (free)

1. Push this project to a GitHub repository.
2. Go to the repo's **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Select branch **`main`** and folder **`/ (root)`**, then **Save**.
5. Wait ~1 minute — your game goes live at:
   `https://<your-username>.github.io/<repo-name>/`

## 🛠️ Built with

- HTML5 Canvas API
- Vanilla JavaScript (ES6)
- CSS3
- Web Audio API

---

_Made as a college project. Feel free to fork and tweak the speed, colors, or add new obstacle types!_
